import { supabase } from '../lib/supabase';

async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

function safeLimit(limit: number, fallback = 50) {
  return Math.min(Math.max(Number.isFinite(limit) ? Math.floor(limit) : fallback, 1), 100);
}

export async function getMyPlaylists() {
  const userId = await requireUserId();
  const { data, error } = await supabase.from('playlists')
    .select('id,title,description,cover_path,is_public,is_smart,created_at,updated_at')
    .eq('user_id', userId).order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getPublicPlaylists(limit = 30) {
  await requireUserId();
  const { data, error } = await supabase.from('playlists')
    .select('id,title,description,cover_path,is_public,is_smart,created_at,updated_at')
    .eq('is_public', true).order('updated_at', { ascending: false })
    .limit(safeLimit(limit, 30));
  if (error) throw error;
  return data ?? [];
}

export async function createPlaylist(title: string, description = '') {
  const userId = await requireUserId();
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error('A playlist title is required.');
  const { data, error } = await supabase.from('playlists')
    .insert({ user_id: userId, title: cleanTitle, description: description.trim() || null })
    .select().single();
  if (error) throw error;
  return data;
}

export async function updatePlaylist(
  playlistId: string,
  updates: Partial<{ title: string; description: string | null; coverPath: string | null; isPublic: boolean }>,
) {
  const userId = await requireUserId();
  const patch: Record<string, unknown> = {};
  if (updates.title !== undefined) {
    const title = updates.title.trim();
    if (!title) throw new Error('A playlist title is required.');
    patch.title = title;
  }
  if (updates.description !== undefined) patch.description = updates.description?.trim() || null;
  if (updates.coverPath !== undefined) patch.cover_path = updates.coverPath;
  if (updates.isPublic !== undefined) patch.is_public = updates.isPublic;
  const { data, error } = await supabase.from('playlists').update(patch)
    .eq('id', playlistId).eq('user_id', userId).select().single();
  if (error) throw error;
  return data;
}

export async function deletePlaylist(playlistId: string) {
  const userId = await requireUserId();
  const { error } = await supabase.from('playlists').delete()
    .eq('id', playlistId).eq('user_id', userId);
  if (error) throw error;
}

export async function getPlaylistTracks(playlistId: string) {
  await requireUserId();
  const { data, error } = await supabase.from('playlist_tracks')
    .select('position,added_at,tracks(id,title,artist_id,album_id,duration_ms,artwork_url,provider)')
    .eq('playlist_id', playlistId).order('position', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addTrackToPlaylist(playlistId: string, trackId: string) {
  const userId = await requireUserId();
  const { data: playlist, error: playlistError } = await supabase.from('playlists')
    .select('id').eq('id', playlistId).eq('user_id', userId).single();
  if (playlistError) throw playlistError;
  const { data: existing, error: listError } = await supabase.from('playlist_tracks')
    .select('position').eq('playlist_id', playlist.id)
    .order('position', { ascending: false }).limit(1);
  if (listError) throw listError;
  const nextPosition = (existing?.[0]?.position ?? -1) + 1;
  const { error } = await supabase.from('playlist_tracks')
    .upsert({ playlist_id: playlist.id, track_id: trackId, position: nextPosition }, {
      onConflict: 'playlist_id,track_id', ignoreDuplicates: true,
    });
  if (error) throw error;
}

export async function removeTrackFromPlaylist(playlistId: string, trackId: string) {
  const userId = await requireUserId();
  const { data: playlist, error: playlistError } = await supabase.from('playlists')
    .select('id').eq('id', playlistId).eq('user_id', userId).single();
  if (playlistError) throw playlistError;
  const { error } = await supabase.from('playlist_tracks').delete()
    .eq('playlist_id', playlist.id).eq('track_id', trackId);
  if (error) throw error;
}

export async function reorderPlaylistTracks(playlistId: string, orderedTrackIds: string[]) {
  const userId = await requireUserId();
  const { data: playlist, error: playlistError } = await supabase.from('playlists')
    .select('id').eq('id', playlistId).eq('user_id', userId).single();
  if (playlistError) throw playlistError;
  const { error } = await supabase.from('playlist_tracks').upsert(
    orderedTrackIds.map((trackId, position) => ({ playlist_id: playlist.id, track_id: trackId, position })),
    { onConflict: 'playlist_id,track_id' },
  );
  if (error) throw error;
}

export async function setFavorite(trackId: string, favorite: boolean) {
  const userId = await requireUserId();
  if (favorite) {
    const { error } = await supabase.from('user_favorites')
      .upsert({ user_id: userId, track_id: trackId }, {
        onConflict: 'user_id,track_id', ignoreDuplicates: true,
      });
    if (error) throw error;
    return;
  }
  const { error } = await supabase.from('user_favorites').delete()
    .eq('user_id', userId).eq('track_id', trackId);
  if (error) throw error;
}

export async function getMyFavorites(limit = 100) {
  const userId = await requireUserId();
  const { data, error } = await supabase.from('user_favorites')
    .select('track_id,created_at,tracks(id,title,artist_id,album_id,duration_ms,artwork_url)')
    .eq('user_id', userId).order('created_at', { ascending: false })
    .limit(safeLimit(limit, 100));
  if (error) throw error;
  return data ?? [];
}
