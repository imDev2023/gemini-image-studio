import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseAnonKey) {
  console.warn('Supabase anon key is not set. Please add VITE_SUPABASE_ANON_KEY to your .env.local file');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Database types
export interface Profile {
  id: string;
  email: string;
  account_tier: 'free' | 'paid';
  account_status: 'active' | 'cancelling' | 'cancelled';
  credits_remaining: number;
  created_at: string;
  updated_at: string;
}

export interface ImageGeneration {
  id: string;
  user_id: string;
  generation_type: 'icon_generation' | 'image_edit';
  prompt: string | null;
  input_image_url: string;
  output_images: string[];
  created_at: string;
}
