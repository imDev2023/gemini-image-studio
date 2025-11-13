import express from 'express';
import Stripe from 'stripe';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const app = express();
const PORT = 3002;

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20.acacia',
});

// Initialize Supabase Admin Client
const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY
);

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));

// Webhook endpoint (must be before express.json() to get raw body)
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        console.log('Checkout session completed:', session.id);

        // Get the user_id from metadata
        const userId = session.metadata.user_id;
        const credits = parseInt(session.metadata.credits);

        if (!userId || !credits) {
          console.error('Missing user_id or credits in metadata');
          return res.status(400).send('Missing metadata');
        }

        // Get current profile to add credits
        const { data: currentProfile, error: fetchError } = await supabaseAdmin
          .from('profiles')
          .select('credits_remaining')
          .eq('id', userId)
          .single();

        if (fetchError) {
          console.error('Error fetching profile:', fetchError);
          throw fetchError;
        }

        // Add credits to user account and set to paid tier
        const { data: profile, error: profileError } = await supabaseAdmin
          .from('profiles')
          .update({
            credits_remaining: currentProfile.credits_remaining + credits,
            account_tier: 'paid'
          })
          .eq('id', userId)
          .select()
          .single();

        if (profileError) {
          console.error('Error updating profile:', profileError);
          throw profileError;
        }

        // Record the purchase
        const { error: purchaseError } = await supabaseAdmin
          .from('purchases')
          .insert({
            user_id: userId,
            stripe_checkout_session_id: session.id,
            stripe_payment_intent_id: session.subscription,
            amount_cents: session.amount_total,
            credits_purchased: credits,
            status: 'completed',
          });

        if (purchaseError) {
          console.error('Error recording purchase:', purchaseError);
          throw purchaseError;
        }

        console.log(`Successfully added ${credits} credits to user ${userId} for subscription ${session.subscription}`);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        console.log('Invoice payment succeeded:', invoice.id);

        // Only process if this is a subscription invoice (not initial payment)
        if (!invoice.subscription) {
          console.log('Skipping non-subscription invoice');
          break;
        }

        // Skip if this is the first invoice (already handled by checkout.session.completed)
        if (invoice.billing_reason === 'subscription_create') {
          console.log('Skipping initial subscription invoice');
          break;
        }

        // Get subscription to find user
        const checkoutSession = await stripe.checkout.sessions.list({
          subscription: invoice.subscription,
          limit: 1,
        });

        if (checkoutSession.data.length > 0) {
          const userId = checkoutSession.data[0].metadata.user_id;
          const credits = parseInt(checkoutSession.data[0].metadata.credits);

          if (userId && credits) {
            // Get current profile
            const { data: currentProfile } = await supabaseAdmin
              .from('profiles')
              .select('credits_remaining')
              .eq('id', userId)
              .single();

            if (currentProfile) {
              // Add monthly credits renewal
              await supabaseAdmin
                .from('profiles')
                .update({
                  credits_remaining: currentProfile.credits_remaining + credits,
                })
                .eq('id', userId);

              // Record the renewal
              await supabaseAdmin
                .from('purchases')
                .insert({
                  user_id: userId,
                  stripe_payment_intent_id: invoice.payment_intent,
                  amount_cents: invoice.amount_paid,
                  credits_purchased: credits,
                  status: 'completed',
                });

              console.log(`Monthly renewal: Added ${credits} credits to user ${userId}`);
            }
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        console.log('Subscription cancelled:', subscription.id);

        // Find user by subscription
        const checkoutSession = await stripe.checkout.sessions.list({
          subscription: subscription.id,
          limit: 1,
        });

        if (checkoutSession.data.length > 0) {
          const userId = checkoutSession.data[0].metadata.user_id;

          if (userId) {
            // Downgrade to free tier
            await supabaseAdmin
              .from('profiles')
              .update({
                account_tier: 'free',
              })
              .eq('id', userId);

            console.log(`Subscription cancelled for user ${userId}`);
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        console.log('Payment failed:', paymentIntent.id);

        // Update purchase status to failed
        await supabaseAdmin
          .from('purchases')
          .update({ status: 'failed' })
          .eq('stripe_payment_intent_id', paymentIntent.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).send('Webhook processing failed');
  }
});

// JSON body parser for other routes
app.use(express.json());

// Create checkout session
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { userId, credits, priceId } = req.body;

    if (!userId || !credits || !priceId) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    // Create Checkout Session for subscription
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `http://localhost:3000?success=true`,
      cancel_url: `http://localhost:3000?canceled=true`,
      metadata: {
        user_id: userId,
        credits: credits.toString(),
      },
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
