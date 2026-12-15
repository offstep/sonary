import { supabase } from './supabase';

export async function loadPersonalData() {
  const { data: userData, error: authError } = await supabase.auth.getUser();
  if (authError || !userData.user) return { favorites: [] as string[], history: [] as string[] };
  const userId = userData.user.id;
  const [favoritesResult, historyResult] = await Promise.all([
    supabase.from('user_favorites').select('track_id').eq('user_id', userId).order('created_at', { ascending: false }).limit(500),
    supabase.from('listening_history').select('track_id').eq('user_id', userId).order('played_at', { ascending: false }).limit(100),
  ]);
  if (favoritesResult.error) throw favoritesResult.error;
  if (historyResult.error) throw historyResult.error;
  return {
    favorites: (favoritesResult.data ?? []).map(row => row.track_id),
    history: [...new Set((historyResult.data ?? []).map(row => row.track_id))],
  };
}
export async function persistFavorite(trackId: string, favorite: boolean) {
  const { data, error: authError } = await supabase.auth.getUser();
  if (authError || !data.user) throw authError ?? new Error('Connectez-vous pour synchroniser vos favoris.');
  if (favorite) {
    const { error } = await supabase.from('user_favorites').upsert(
      { user_id: data.user.id, track_id: trackId },
      { onConflict: 'user_id,track_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  } else {
    const { error } = await supabase.from('user_favorites').delete().eq('user_id', data.user.id).eq('track_id', trackId);
    if (error) throw error;
  }
}
