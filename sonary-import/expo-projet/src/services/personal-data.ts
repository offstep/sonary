import { supabase } from './supabase';

async function getUserId(): Promise<string | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return data.user.id;
}

async function getOrCreateDefaultPlaylist(userId: string): Promise<string> {
  const { data: existing, error: readError } = await supabase
    .from('playlists').select('id').eq('user_id', userId).eq('title', 'Ma playlist')
    .order('created_at', { ascending: true }).limit(1).maybeSingle();
  if (readError) throw readError;
  if (existing) return existing.id;
  const { data, error } = await supabase.from('playlists')
    .insert({ user_id: userId, title: 'Ma playlist', description: 'Ma sélection personnelle SONARY' })
    .select('id').single();
  if (error) throw error;
  return data.id;
}

export async function loadPersonalData() {
  const userId = await getUserId();
  if (!userId) return { favorites: [] as string[], history: [] as string[], playlist: [] as string[] };
  const [favoritesResult, historyResult, playlistResult] = await Promise.all([
    supabase.from('user_favorites').select('track_id').eq('user_id', userId)
      .order('created_at', { ascending: false }).limit(500),
    supabase.from('listening_history').select('track_id').eq('user_id', userId)
      .order('played_at', { ascending: false }).limit(100),
    supabase.from('playlists').select('id').eq('user_id', userId).eq('title', 'Ma playlist')
      .order('created_at', { ascending: true }).limit(1).maybeSingle(),
  ]);
  if (favoritesResult.error) throw favoritesResult.error;
  if (historyResult.error) throw historyResult.error;
  if (playlistResult.error) throw playlistResult.error;
  let playlist: string[] = [];
  if (playlistResult.data) {
    const { data, error } = await supabase.from('playlist_tracks').select('track_id')
      .eq('playlist_id', playlistResult.data.id).order('position', { ascending: true });
    if (error) throw error;
    playlist = (data ?? []).map(row => row.track_id);
  }
  return {
    favorites: (favoritesResult.data ?? []).map(row => row.track_id),
    history: [...new Set((historyResult.data ?? []).map(row => row.track_id).filter(Boolean) as string[])],
    playlist,
  };
}

export async function persistFavorite(trackId: string, favorite: boolean) {
  const userId = await getUserId();
  if (!userId) throw new Error('Connectez-vous pour synchroniser vos favoris.');
  if (favorite) {
    const { error } = await supabase.from('user_favorites').upsert(
      { user_id: userId, track_id: trackId },
      { onConflict: 'user_id,track_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  } else {
    const { error } = await supabase.from('user_favorites').delete()
      .eq('user_id', userId).eq('track_id', trackId);
    if (error) throw error;
  }
}

export async function persistPlaylistTrack(trackId: string, included: boolean) {
  const userId = await getUserId();
  if (!userId) throw new Error('Connectez-vous pour synchroniser votre playlist.');
  const playlistId = await getOrCreateDefaultPlaylist(userId);
  if (included) {
    const { data: last, error: readError } = await supabase.from('playlist_tracks')
      .select('position').eq('playlist_id', playlistId)
      .order('position', { ascending: false }).limit(1).maybeSingle();
    if (readError) throw readError;
    const { error } = await supabase.from('playlist_tracks').upsert(
      { playlist_id: playlistId, track_id: trackId, position: (last?.position ?? -1) + 1 },
      { onConflict: 'playlist_id,track_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  } else {
    const { error } = await supabase.from('playlist_tracks').delete()
      .eq('playlist_id', playlistId).eq('track_id', trackId);
    if (error) throw error;
  }
}
