# Supabase Setup Guide

This guide will help you set up and run Supabase locally for the Gemini Image Studio project.

## Prerequisites

- Docker Desktop installed and running
- Node.js installed (v18 or higher)
- Supabase CLI installed (done via Homebrew)

## Quick Start

### 1. Start Docker Desktop

Before starting Supabase, make sure Docker Desktop is running:
- Open Docker Desktop from your Applications folder
- Wait for Docker to fully start (the whale icon in the menu bar will stop animating)

### 2. Start Local Supabase

```bash
cd "/Volumes/Farhan/Work Folder/Dev/AI experiments/Full MVP/saas-Image-Test/gemini-image-studio"
supabase start
```

This command will:
- Start PostgreSQL database
- Start Supabase Auth server
- Start Supabase Studio (web UI)
- Apply all migrations from `/supabase/migrations/`

### 3. Copy Credentials

After running `supabase start`, you'll see output like this:

```
API URL: http://127.0.0.1:54321
GraphQL URL: http://127.0.0.1:54321/graphql/v1
S3 Storage URL: http://127.0.0.1:54321/storage/v1/s3
DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio URL: http://127.0.0.1:54323
Inbucket URL: http://127.0.0.1:54324
JWT secret: super-secret-jwt-token-with-at-least-32-characters-long
anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
S3 Access Key: 625729a08b95bf1b7ff351a663f3a23c
S3 Secret Key: 850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907
S3 Region: local
```

### 4. Update Environment Variables

Copy the `anon key` and `service_role key` from the output and paste them into `.env.local`:

```bash
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<paste_anon_key_here>
VITE_SUPABASE_SERVICE_ROLE_KEY=<paste_service_role_key_here>
```

### 5. Access Supabase Studio

Open your browser and navigate to: **http://127.0.0.1:54323**

This is the Supabase Studio web interface where you can:
- View and manage database tables
- Run SQL queries
- Manage authentication users
- View API logs

### 6. Access Test Email Inbox (Inbucket)

For testing magic link emails locally, open: **http://127.0.0.1:54324**

This is a local email inbox where all emails sent by Supabase will appear. Perfect for testing magic link authentication!

## Database Schema

The project includes three main migrations:

### 1. Profiles Table (`20250112130300_create_profiles_table.sql`)
Stores user profile information:
- Account tier (free/paid)
- Account status (active/cancelling/cancelled)
- Credits remaining
- Email and timestamps

### 2. Image Generations Table (`20250112130400_create_image_generations_table.sql`)
Stores all image generation history:
- Generation type (icon_generation/image_edit)
- Input and output images
- Prompts used
- Timestamps

### 3. Helper Functions (`20250112130500_create_helper_functions.sql`)
Utility functions for:
- Decrementing user credits
- Checking credit availability
- Getting user statistics

## Testing Authentication

### Testing Magic Links

1. Sign up with any email (e.g., `test@example.com`)
2. Check the Inbucket inbox at http://127.0.0.1:54324
3. Click the magic link in the email
4. You'll be redirected back to the app and signed in

### Testing Password Auth

Use the regular sign up/sign in forms with email and password.

## Common Commands

### Stop Supabase
```bash
supabase stop
```

### Reset Database (WARNING: Deletes all data)
```bash
supabase db reset
```

### View Logs
```bash
supabase status
```

### Create a New Migration
```bash
supabase migration new <migration_name>
```

### Push Local Changes to Production
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Troubleshooting

### Docker Not Running
**Error**: `Cannot connect to the Docker daemon`

**Solution**: Start Docker Desktop and wait for it to fully initialize.

### Port Already in Use
**Error**: `Port 54321 is already in use`

**Solution**:
1. Stop Supabase: `supabase stop`
2. Check for conflicting processes: `lsof -i :54321`
3. Kill the process or change the port in `supabase/config.toml`

### Migrations Not Applied
**Error**: Tables don't exist

**Solution**:
```bash
supabase db reset
```

### Can't Connect to Database
**Error**: Connection refused

**Solution**:
1. Check if Supabase is running: `supabase status`
2. Restart Supabase: `supabase stop && supabase start`

## Production Deployment

### 1. Create Supabase Project

Visit https://supabase.com and create a new project.

### 2. Link Local to Production

```bash
supabase link --project-ref <your-project-ref>
```

### 3. Push Migrations

```bash
supabase db push
```

### 4. Update Environment Variables

Update your production `.env` file with:
- Your production Supabase URL
- Your production anon key
- Your production service role key
- Your production redirect URL for magic links

## Features

### Authentication
- ✅ Email/Password signup and signin
- ✅ Magic link authentication
- ✅ Automatic profile creation on signup
- ✅ Session management

### Credits System
- ✅ Free tier: 10 credits
- ✅ Paid tier: Unlimited
- ✅ Automatic credit deduction on generation
- ✅ Credit checking before generation

### Image Generations
- ✅ Save generation history
- ✅ Store input and output images
- ✅ Track generation types
- ✅ User-specific data access (RLS)

### Security
- ✅ Row Level Security (RLS) on all tables
- ✅ Users can only access their own data
- ✅ Automatic triggers for profile creation
- ✅ Secure API keys

## Next Steps

1. ✅ Start Docker Desktop
2. ✅ Run `supabase start`
3. ✅ Copy credentials to `.env.local`
4. ✅ Access Supabase Studio at http://127.0.0.1:54323
5. ✅ Test magic link auth with Inbucket at http://127.0.0.1:54324
6. ✅ Start creating images!

For more information, visit the [Supabase Documentation](https://supabase.com/docs).
