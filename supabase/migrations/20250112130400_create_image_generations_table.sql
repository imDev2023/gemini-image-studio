-- Create enum type for generation_type
CREATE TYPE generation_type AS ENUM ('icon_generation', 'image_edit');

-- Create image_generations table
CREATE TABLE image_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    generation_type generation_type NOT NULL,
    prompt TEXT,
    input_image_url TEXT NOT NULL,
    output_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE image_generations ENABLE ROW LEVEL SECURITY;

-- Create policies for image_generations table
-- Policy: Users can view their own image generations
CREATE POLICY "Users can view their own image generations"
    ON image_generations FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own image generations
CREATE POLICY "Users can insert their own image generations"
    ON image_generations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own image generations
CREATE POLICY "Users can update their own image generations"
    ON image_generations FOR UPDATE
    USING (auth.uid() = user_id);

-- Policy: Users can delete their own image generations
CREATE POLICY "Users can delete their own image generations"
    ON image_generations FOR DELETE
    USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX image_generations_user_id_idx ON image_generations(user_id);
CREATE INDEX image_generations_created_at_idx ON image_generations(created_at DESC);
CREATE INDEX image_generations_generation_type_idx ON image_generations(generation_type);

-- Create composite index for common queries (user_id + created_at)
CREATE INDEX image_generations_user_created_idx ON image_generations(user_id, created_at DESC);
