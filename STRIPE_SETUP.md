# Stripe Payment Setup Guide

## Overview
Your app now has a two-tier credit system:
- **Free Tier**: 50 image generations (automatically granted on signup)
- **Paid Tier**: 500 image generations for $19.99 (one-time payment)

## Setup Instructions

### 1. Create Stripe Product

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Products** → **Add product**
3. Fill in the product details:
   - **Name**: 500 Image Generation Credits
   - **Description**: Generate 500 images with AI-powered tools
   - **Pricing**: One-time payment of $19.99 USD
   - **Price ID**: Copy this after creating (starts with `price_`)

### 2. Get Your Stripe API Keys

1. Go to [Stripe API Keys](https://dashboard.stripe.com/test/apikeys)
2. Copy the following keys:
   - **Publishable key** (starts with `pk_test_`)
   - **Secret key** (starts with `sk_test_`)

### 3. Update Environment Variables

Update your `.env.local` file with the actual values:

```bash
# Stripe Configuration
STRIPE_WEBHOOK_SECRET=whsec_a8936350c0b7ce61b1d7db27dbbb6f24532c5f11dfe56febac848285df4f614d
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_SECRET_KEY_HERE
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_ACTUAL_PUBLISHABLE_KEY_HERE
VITE_STRIPE_PRICE_ID_500=price_YOUR_ACTUAL_PRICE_ID_HERE
```

### 4. Running the Application

You need to run **three** services simultaneously:

#### Terminal 1: Vite Dev Server (Frontend)
```bash
npm run dev
```
Runs on: http://localhost:3001

#### Terminal 2: API Server (Backend)
```bash
npm run server
```
Runs on: http://localhost:3002

#### Terminal 3: Stripe Webhook Listener
```bash
stripe listen --forward-to http://localhost:3002/api/webhooks/stripe
```
Copy the webhook signing secret and update `STRIPE_WEBHOOK_SECRET` in `.env.local`

### 5. Testing the Payment Flow

1. Visit http://localhost:3001
2. Sign in with magic link
3. Upload an image and generate (uses your free credits)
4. When you run out of credits, a pricing modal will appear
5. Click "Purchase Now" to go to Stripe Checkout
6. Use test card: `4242 4242 4242 4242`, any future expiry, any CVC
7. Complete the payment
8. You'll be redirected back with 500 new credits!

## How It Works

### Credit System
- All new users start with 50 free credits
- Each image generation costs 1 credit
- Users can purchase 500 additional credits for $19.99
- Credits never expire

### Payment Flow
1. User clicks "Purchase Now" in the pricing modal
2. API creates a Stripe Checkout Session with user metadata
3. User is redirected to Stripe's hosted checkout page
4. After successful payment, Stripe sends a webhook to your API
5. Webhook handler adds 500 credits to the user's account
6. Purchase is recorded in the `purchases` table

### Database Tables
- **profiles**: Stores user credits and account tier
- **purchases**: Tracks all credit purchases
- **image_generations**: Records each generation for analytics

## Troubleshooting

### Webhook not working
- Make sure all three services are running
- Check that the webhook signing secret is correct
- View webhook logs: `stripe listen --print-json`

### Payment not adding credits
- Check the API server logs (Terminal 2)
- Verify webhook signature in Stripe Dashboard
- Ensure `STRIPE_WEBHOOK_SECRET` matches the listener output

### Credits not displaying
- Run `supabase db reset --yes` to apply latest migrations
- Sign out and sign in again to create a fresh profile
- Check browser console for errors

## Production Deployment

When deploying to production:

1. **Use live Stripe keys** (not test keys)
2. **Configure webhook endpoint** in Stripe Dashboard:
   - URL: `https://your-domain.com/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `payment_intent.payment_failed`
3. **Update environment variables** with production values
4. **Set CORS origins** in `server.js` to match your production domain
5. **Enable RLS policies** in Supabase for security

## Support

For issues with:
- Stripe: https://stripe.com/docs
- Supabase: https://supabase.com/docs
- This app: Check logs in all three terminals
