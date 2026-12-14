import { supabase } from '../lib/supabase';

export type SonaryProfile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_path: string | null;
  bio: string | null;
  country_code: string | null;
  created_at: string;
  updated_at: string;
};

export async function getMyProfile() {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Not authenticated');

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userData.user.id)
    .single();

  if (error) throw error;
  return data as SonaryProfile;
}

export async function updateMyProfile(
  updates: Pick<SonaryProfile, 'username' | 'display_name' | 'avatar_path' | 'bio' | 'country_code'>,
) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Not authenticated');

  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userData.user.id)
    .select()
    .single();

  if (error) throw error;
  return data as SonaryProfile;
}
