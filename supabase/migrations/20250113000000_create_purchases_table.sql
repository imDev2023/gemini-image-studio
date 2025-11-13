-- Create purchases table to track credit purchases
CREATE TABLE purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    stripe_payment_intent_id TEXT UNIQUE,
    stripe_checkout_session_id TEXT UNIQUE,
    amount_cents INTEGER NOT NULL,
    credits_purchased INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, completed, failed, refunded
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Create policies for purchases table
-- Policy: Users can view their own purchases
CREATE POLICY "Users can view their own purchases"
    ON purchases FOR SELECT
    USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX purchases_user_id_idx ON purchases(user_id);
CREATE INDEX purchases_stripe_payment_intent_id_idx ON purchases(stripe_payment_intent_id);
CREATE INDEX purchases_stripe_checkout_session_id_idx ON purchases(stripe_checkout_session_id);
CREATE INDEX purchases_status_idx ON purchases(status);

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_purchases_updated_at
    BEFORE UPDATE ON purchases
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to add credits to user account
CREATE OR REPLACE FUNCTION add_credits_to_user(
    p_user_id UUID,
    p_credits INTEGER
)
RETURNS INTEGER AS $$
DECLARE
    v_new_credits INTEGER;
BEGIN
    UPDATE profiles
    SET credits_remaining = credits_remaining + p_credits
    WHERE id = p_user_id
    RETURNING credits_remaining INTO v_new_credits;

    RETURN v_new_credits;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
