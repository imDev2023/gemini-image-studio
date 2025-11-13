-- Example SQL Queries for Gemini Image Studio
-- These examples show how to interact with the database

-- ============================================
-- USER PROFILE QUERIES
-- ============================================

-- Get current user's profile
SELECT * FROM profiles WHERE id = auth.uid();

-- Update user's account tier (admin operation)
UPDATE profiles
SET account_tier = 'paid',
    credits_remaining = 100
WHERE id = auth.uid();

-- Check user's credits
SELECT credits_remaining FROM profiles WHERE id = auth.uid();

-- ============================================
-- IMAGE GENERATION QUERIES
-- ============================================

-- Create a new icon generation record
INSERT INTO image_generations (
    user_id,
    generation_type,
    prompt,
    input_image_url,
    output_images
) VALUES (
    auth.uid(),
    'icon_generation',
    'Modern tech logo',
    'https://example.com/input.jpg',
    '["https://example.com/output1.jpg", "https://example.com/output2.jpg"]'::jsonb
);

-- Create a new image edit record
INSERT INTO image_generations (
    user_id,
    generation_type,
    prompt,
    input_image_url,
    output_images
) VALUES (
    auth.uid(),
    'image_edit',
    'Add a blue filter',
    'https://example.com/input.jpg',
    '["https://example.com/edited.jpg"]'::jsonb
);

-- Get all generations for current user
SELECT * FROM image_generations
WHERE user_id = auth.uid()
ORDER BY created_at DESC;

-- Get recent icon generations
SELECT * FROM image_generations
WHERE user_id = auth.uid()
  AND generation_type = 'icon_generation'
ORDER BY created_at DESC
LIMIT 10;

-- Count user's generations by type
SELECT
    generation_type,
    COUNT(*) as count
FROM image_generations
WHERE user_id = auth.uid()
GROUP BY generation_type;

-- ============================================
-- CREDIT MANAGEMENT
-- ============================================

-- Check if user has enough credits before generation
SELECT has_sufficient_credits(auth.uid(), 1) as has_credits;

-- Decrement credits after successful generation
SELECT decrement_user_credits(auth.uid(), 1) as remaining_credits;

-- Manual credit adjustment (admin operation)
UPDATE profiles
SET credits_remaining = credits_remaining + 50
WHERE id = auth.uid();

-- ============================================
-- USER STATISTICS
-- ============================================

-- Get comprehensive user stats
SELECT * FROM user_stats WHERE id = auth.uid();

-- Get total generation count
SELECT get_user_generation_count(auth.uid()) as total_count;

-- Get icon generation count
SELECT get_user_generation_count(auth.uid(), 'icon_generation') as icon_count;

-- Get image edit count
SELECT get_user_generation_count(auth.uid(), 'image_edit') as edit_count;

-- ============================================
-- ADVANCED QUERIES
-- ============================================

-- Get user's generation history with details
SELECT
    generation_type,
    prompt,
    created_at,
    jsonb_array_length(output_images) as output_count
FROM image_generations
WHERE user_id = auth.uid()
ORDER BY created_at DESC;

-- Find users with low credits (admin query)
SELECT
    id,
    email,
    credits_remaining,
    account_tier
FROM profiles
WHERE credits_remaining < 5
  AND account_tier = 'free'
ORDER BY credits_remaining ASC;

-- Get daily generation statistics (admin query)
SELECT
    DATE(created_at) as date,
    generation_type,
    COUNT(*) as count
FROM image_generations
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at), generation_type
ORDER BY date DESC;

-- ============================================
-- CLEANUP QUERIES
-- ============================================

-- Delete old generations (user operation)
DELETE FROM image_generations
WHERE user_id = auth.uid()
  AND created_at < NOW() - INTERVAL '90 days';

-- Delete a specific generation
DELETE FROM image_generations
WHERE id = '<generation-id>'
  AND user_id = auth.uid();
