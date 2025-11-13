# Production Deployment Guide

This guide will help you deploy the Gemini Image Studio app to production.

## Pre-Deployment Checklist

### 1. Environment Variables

#### Frontend Environment Variables (.env.production)
```bash
GEMINI_API_KEY=your_production_gemini_api_key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_MAGIC_LINK_REDIRECT_URL=https://yourdomain.com
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_key
VITE_STRIPE_PRICE_ID_500=price_live_your_price_id
```

#### Backend Environment Variables (for API server)
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
STRIPE_SECRET_KEY=sk_live_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

### 2. Google Cloud Setup

1. **Enable Billing**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Navigate to Billing
   - Add a payment method

2. **Enable Imagen API**:
   - Go to APIs & Services → Library
   - Search for "Imagen API"
   - Click "Enable"

3. **Get API Key**:
   - Go to [AI Studio](https://aistudio.google.com/app/apikey)
   - Create a new API key for production

### 3. Supabase Setup

1. **Create Production Project**:
   - Go to [Supabase Dashboard](https://supabase.com/dashboard)
   - Create a new project

2. **Run Migrations**:
   ```bash
   # Link to your production project
   supabase link --project-ref your-project-ref

   # Push migrations
   supabase db push
   ```

3. **Configure Auth**:
   - Go to Authentication → URL Configuration
   - Set Site URL to your production domain
   - Add your domain to Redirect URLs

4. **Get API Keys**:
   - Go to Settings → API
   - Copy the `anon` key and `service_role` key

### 4. Stripe Setup

1. **Switch to Live Mode**:
   - Go to [Stripe Dashboard](https://dashboard.stripe.com/)
   - Toggle to "Live mode" (top right)

2. **Create Products & Prices**:
   - Go to Products
   - Create "Pro Plan" product
   - Add price: $19.99/month recurring
   - Copy the Price ID

3. **Set Up Webhook**:
   - Go to Developers → Webhooks
   - Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
   - Select events:
     - `checkout.session.completed`
     - `invoice.payment_succeeded`
     - `customer.subscription.deleted`
     - `payment_intent.payment_failed`
   - Copy the signing secret

4. **Get API Keys**:
   - Go to Developers → API keys
   - Copy Publishable key and Secret key (LIVE mode)

## Deployment Options

### Option 1: Vercel (Recommended for Frontend)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Configure Build Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Set Environment Variables**:
   - Go to Project Settings → Environment Variables
   - Add all `VITE_*` variables

4. **Deploy**:
   ```bash
   vercel --prod
   ```

### Option 2: Netlify

1. **Create `netlify.toml`**:
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

2. **Deploy via Netlify CLI**:
   ```bash
   npm i -g netlify-cli
   netlify deploy --prod
   ```

### Backend API Server Deployment

#### Option 1: Railway

1. **Install Railway CLI**:
   ```bash
   npm i -g @railway/cli
   ```

2. **Create `railway.toml`**:
   ```toml
   [build]
     builder = "NIXPACKS"

   [deploy]
     startCommand = "node server.js"
     restartPolicyType = "ON_FAILURE"
   ```

3. **Deploy**:
   ```bash
   railway up
   ```

#### Option 2: Render

1. **Create `render.yaml`**:
   ```yaml
   services:
     - type: web
       name: gemini-image-studio-api
       env: node
       buildCommand: npm install
       startCommand: node server.js
       envVars:
         - key: NODE_ENV
           value: production
   ```

2. **Deploy via Render Dashboard**:
   - Connect your GitHub repo
   - Render will auto-deploy

## Post-Deployment

### 1. Update Supabase Redirect URLs
   - Go to Supabase Dashboard → Authentication → URL Configuration
   - Add your production domain to allowed redirect URLs

### 2. Update Stripe Webhook URL
   - Update webhook endpoint to production API URL
   - Test webhook with Stripe CLI:
     ```bash
     stripe trigger checkout.session.completed
     ```

### 3. Test Critical Flows
   - [ ] User signup
   - [ ] Email verification
   - [ ] Image generation
   - [ ] Stripe checkout
   - [ ] Subscription webhooks
   - [ ] Credit deduction
   - [ ] Sign out

### 4. Monitor & Logging

Set up monitoring for:
   - Stripe webhook errors
   - Supabase errors
   - Gemini API errors
   - Frontend errors (use Sentry)

## Security Checklist

- [ ] All API keys are in environment variables (never hardcoded)
- [ ] `.env.local` and `.env.production` are in `.gitignore`
- [ ] Supabase Row Level Security (RLS) is enabled
- [ ] Stripe webhooks are verified with signing secret
- [ ] CORS is configured correctly for production domain
- [ ] Rate limiting is enabled (if using API routes)
- [ ] HTTPS is enabled on production domain
- [ ] CSP headers are configured

## Monitoring URLs

- **Frontend**: https://yourdomain.com
- **API Server**: https://api.yourdomain.com
- **Supabase**: https://your-project.supabase.co
- **Stripe Dashboard**: https://dashboard.stripe.com
- **Google Cloud**: https://console.cloud.google.com

## Troubleshooting

### Stripe Webhooks Failing
- Check webhook signing secret is correct
- Verify API server is accessible publicly
- Check server logs for errors

### Image Generation Failing
- Verify Google Cloud billing is enabled
- Check Imagen API is enabled
- Verify API key has proper permissions

### Auth Issues
- Check Supabase redirect URLs include your domain
- Verify email templates are configured
- Check RLS policies allow user access

## Cost Estimation

**Monthly Costs (assuming 1000 users, 50,000 images/month)**:

- **Google Cloud (Imagen API)**: ~$50-100 (pay per image)
- **Supabase**: Free tier or $25/month (Pro)
- **Vercel/Netlify**: Free tier or $20/month
- **Render/Railway**: $7-25/month for API server
- **Stripe**: 2.9% + 30¢ per transaction

**Total**: ~$100-200/month

## Support

For issues, check:
- Supabase docs: https://supabase.com/docs
- Stripe docs: https://stripe.com/docs
- Gemini API docs: https://ai.google.dev/gemini-api/docs
