import { supabase } from '../lib/supabase';

async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

export async function getMyPlaylists() {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('playlists')
    .select('id,title,description,cover_path,is_public,is_smart,created_at,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createPlaylist(title: string, description = '') {
  const userId = await requireUserId();
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error('A playlist title is required.');

  const { data, error } = await supabase
    .from('playlists')
    .insert({ user_id: userId, title: cleanTitle, description })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function addTrackToPlaylist(playlistId: string, trackId: string) {
  const { data: playlist, error: playlistError } = await supabase
    .from('playlists')
    .select('id')
    .eq('id', playlistId)
    .single();
  if (playlistError) throw playlistError;

  const { error } = await supabase
    .from('playlist_tracks')
    .upsert({ playlist_id: playlist.id, track_id: trackId }, {
      onConflict: 'playlist_id,track_id',
      ignoreDuplicates: true,
    });
  if (error) throw error;
}

export async function removeTrackFromPlaylist(playlistId: string, trackId: string) {
  const { error } = await supabase
    .from('playlist_tracks')
    .delete()
    .eq('playlist_id', playlistId)
    .eq('track_id', trackId);
  if (error) throw error;
}

export async function setFavorite(trackId: string, favorite: boolean) {
  const userId = await requireUserId();
  if (favorite) {
    const { error } = await supabase
      .from('user_favorites')
      .upsert({ user_id: userId, track_id: trackId }, {
        onConflict: 'user_id,track_id',
        ignoreDuplicates: true,
      });
    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from('user_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('track_id', trackId);
  if (error) throw error;
}

export async function getMyFavorites() {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('user_favorites')
    .select('track_id,created_at,tracks(id,title,artist_id,album_id,duration_ms,artwork_url)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}
