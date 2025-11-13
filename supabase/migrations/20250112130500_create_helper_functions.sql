-- Function to decrement user credits
CREATE OR REPLACE FUNCTION decrement_user_credits(
    p_user_id UUID,
    p_amount INTEGER DEFAULT 1
)
RETURNS INTEGER AS $$
DECLARE
    v_new_credits INTEGER;
BEGIN
    UPDATE profiles
    SET credits_remaining = credits_remaining - p_amount
    WHERE id = p_user_id
    RETURNING credits_remaining INTO v_new_credits;

    RETURN v_new_credits;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has enough credits
CREATE OR REPLACE FUNCTION has_sufficient_credits(
    p_user_id UUID,
    p_required_credits INTEGER DEFAULT 1
)
RETURNS BOOLEAN AS $$
DECLARE
    v_credits INTEGER;
BEGIN
    SELECT credits_remaining INTO v_credits
    FROM profiles
    WHERE id = p_user_id;

    RETURN v_credits >= p_required_credits;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's generation history count
CREATE OR REPLACE FUNCTION get_user_generation_count(
    p_user_id UUID,
    p_generation_type generation_type DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    IF p_generation_type IS NULL THEN
        SELECT COUNT(*) INTO v_count
        FROM image_generations
        WHERE user_id = p_user_id;
    ELSE
        SELECT COUNT(*) INTO v_count
        FROM image_generations
        WHERE user_id = p_user_id AND generation_type = p_generation_type;
    END IF;

    RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- View for user statistics
CREATE OR REPLACE VIEW user_stats AS
SELECT
    p.id,
    p.email,
    p.account_tier,
    p.account_status,
    p.credits_remaining,
    COUNT(ig.id) as total_generations,
    COUNT(CASE WHEN ig.generation_type = 'icon_generation' THEN 1 END) as icon_generations,
    COUNT(CASE WHEN ig.generation_type = 'image_edit' THEN 1 END) as image_edits,
    MAX(ig.created_at) as last_generation_at,
    p.created_at as account_created_at
FROM profiles p
LEFT JOIN image_generations ig ON p.id = ig.user_id
GROUP BY p.id, p.email, p.account_tier, p.account_status, p.credits_remaining, p.created_at;

-- Grant access to the view (users can only see their own stats)
-- The security_invoker option means the view will use the caller's permissions
-- and respect the RLS policies on the underlying tables
ALTER VIEW user_stats SET (security_invoker = on);
