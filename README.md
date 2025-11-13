# Gemini Image Studio

A modern SaaS application for AI-powered image generation and editing using Google's Gemini AI. Built with React, TypeScript, Supabase, and Stripe.

## Features

- **🎨 Icon Generation**: Upload any image and generate 2 unique icon variations in different styles
- **✏️ AI Image Editing**: Transform images with text prompts using advanced AI
- **💳 Subscription System**: Free tier (50 credits) and Pro tier ($19.99/month, 500 credits)
- **🔐 Authentication**: Email/password and magic link sign-in via Supabase
- **💰 Stripe Integration**: Secure payment processing with subscription management
- **📊 Credit System**: Track and manage user credits with automatic renewal
- **🎯 Production Ready**: Environment validation, error handling, and deployment guides

## Quick Start

See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive setup and deployment instructions.

### Prerequisites

- Node.js 18+
- Supabase CLI
- Stripe CLI
- Google Cloud account with billing enabled

### Installation

```bash
npm install
cp .env.example .env.local
# Fill in your API keys in .env.local
supabase start
npm run dev
```

Visit **http://localhost:3000**

## Documentation

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment guide
- **[.env.example](./.env.example)** - Environment variables template

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS v4
- Supabase (Auth + Database)
- Google Gemini AI (Imagen 4.0)
- Stripe (Subscriptions)
- Express.js (API Server)

## License

MIT
