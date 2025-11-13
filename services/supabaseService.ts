import { supabase, Profile, ImageGeneration } from '../lib/supabase';

// Auth functions
export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const getSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

// Profile functions
export const getUserProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }

  return data;
};

export const updateUserProfile = async (userId: string, updates: Partial<Profile>) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const checkUserCredits = async (userId: string): Promise<number> => {
  const { data, error } = await supabase
    .rpc('has_sufficient_credits', {
      user_id: userId,
      required_credits: 1
    });

  if (error) {
    console.error('Error checking credits:', error);
    return 0;
  }

  return data;
};

export const decrementUserCredits = async (userId: string, amount: number = 1) => {
  const { data, error } = await supabase
    .rpc('decrement_user_credits', {
      user_id: userId,
      amount
    });

  if (error) throw error;
  return data;
};

// Image generation functions
export const saveImageGeneration = async (generation: Omit<ImageGeneration, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('image_generations')
    .insert(generation)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getUserGenerations = async (userId: string, limit: number = 50): Promise<ImageGeneration[]> => {
  const { data, error } = await supabase
    .from('image_generations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching generations:', error);
    return [];
  }

  return data || [];
};

export const getGenerationById = async (id: string): Promise<ImageGeneration | null> => {
  const { data, error } = await supabase
    .from('image_generations')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching generation:', error);
    return null;
  }

  return data;
};

export const deleteGeneration = async (id: string) => {
  const { error } = await supabase
    .from('image_generations')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const getUserStats = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_stats')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }

  return data;
};

// Storage functions for images
export const uploadImage = async (file: File, userId: string): Promise<string> => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from('images')
    .upload(fileName, file);

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('images')
    .getPublicUrl(fileName);

  return publicUrl;
};

export const deleteImage = async (url: string) => {
  // Extract path from URL
  const path = url.split('/images/')[1];

  const { error } = await supabase.storage
    .from('images')
    .remove([path]);

  if (error) throw error;
};
