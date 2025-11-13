# Database Migrations

This directory contains SQL migration files for the Gemini Image Studio Supabase database schema.

## Migration Files

### 1. `20250112130300_create_profiles_table.sql`
Creates the user profiles table with:
- User profile data extending auth.users
- Account tier (free/paid) and status tracking
- Credits system (default 10 credits for free tier)
- Automatic profile creation trigger on user signup
- RLS policies for user data privacy
- Automatic updated_at timestamp management

### 2. `20250112130400_create_image_generations_table.sql`
Creates the image generations history table with:
- Storage for all generated/edited images
- Links to user profiles
- Support for both icon generation and image editing
- JSONB array for multiple output images
- RLS policies for user data privacy
- Performance indexes for common queries

### 3. `20250112130500_create_helper_functions.sql`
Creates utility functions and views:
- `decrement_user_credits()`: Safely decrement user credits
- `has_sufficient_credits()`: Check if user has enough credits
- `get_user_generation_count()`: Get user's generation statistics
- `user_stats` view: Comprehensive user statistics

## How to Apply Migrations

### Local Development

1. Start Supabase locally:
```bash
npx supabase start
```

2. Apply migrations:
```bash
npx supabase db reset
```

### Production

1. Link your project:
```bash
npx supabase link --project-ref <your-project-ref>
```

2. Push migrations to production:
```bash
npx supabase db push
```

## Schema Overview

### Tables

#### `profiles`
- `id` (UUID, PK) - References auth.users
- `email` (TEXT) - User email
- `account_tier` (ENUM) - 'free' or 'paid'
- `account_status` (ENUM) - 'active', 'cancelling', or 'cancelled'
- `credits_remaining` (INTEGER) - Default 10 for free users
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `image_generations`
- `id` (UUID, PK) - Auto-generated
- `user_id` (UUID, FK) - References profiles(id)
- `generation_type` (ENUM) - 'icon_generation' or 'image_edit'
- `prompt` (TEXT) - Optional user prompt
- `input_image_url` (TEXT) - Original image URL
- `output_images` (JSONB) - Array of generated image URLs
- `created_at` (TIMESTAMP)

### Row Level Security (RLS)

All tables have RLS enabled with policies ensuring users can only:
- View their own data
- Insert their own data
- Update their own data
- Delete their own data

### Automatic Features

1. **Profile Auto-Creation**: When a user signs up through Supabase Auth, a profile is automatically created with default values
2. **Timestamp Management**: The `updated_at` field is automatically updated on profile changes
3. **Cascade Deletion**: Deleting a user from auth.users automatically deletes their profile and all image generations

## Database Functions

### `decrement_user_credits(user_id, amount)`
Decrements a user's credits and returns the new balance.
```sql
SELECT decrement_user_credits(auth.uid(), 1);
```

### `has_sufficient_credits(user_id, required_credits)`
Returns true if the user has enough credits.
```sql
SELECT has_sufficient_credits(auth.uid(), 1);
```

### `get_user_generation_count(user_id, generation_type)`
Returns the count of generations for a user, optionally filtered by type.
```sql
SELECT get_user_generation_count(auth.uid(), 'icon_generation');
```

## Querying User Stats

Use the `user_stats` view for comprehensive user information:
```sql
SELECT * FROM user_stats WHERE id = auth.uid();
```

This returns:
- User profile information
- Total generation count
- Icon generation count
- Image edit count
- Last generation timestamp
- Account creation date
