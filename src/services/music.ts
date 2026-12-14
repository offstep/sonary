import { supabase } from '../lib/supabase';

export type Track = {
  id: string;
  title: string;
  artist_id: string | null;
  album_id: string | null;
  duration_ms: number | null;
  artwork_url: string | null;
  provider: string | null;
  provider_track_id: string | null;
};

export async function searchTracks(searchTerm: string, limit = 30) {
  const term = searchTerm.trim();
  if (!term) return [];

  const { data, error } = await supabase
    .from('tracks')
    .select('id,title,artist_id,album_id,duration_ms,artwork_url,provider,provider_track_id')
    .ilike('title', `%${term.replace(/[%_]/g, '\\$&')}%`)
    .order('title')
    .limit(Math.min(Math.max(limit, 1), 50));

  if (error) throw error;
  return (data ?? []) as Track[];
}

export async function getTrack(trackId: string) {
  const { data, error } = await supabase
    .from('tracks')
    .select('id,title,artist_id,album_id,duration_ms,artwork_url,provider,provider_track_id')
    .eq('id', trackId)
    .single();

  if (error) throw error;
  return data as Track;
}

export async function getNewReleases(limit = 20) {
  const { data, error } = await supabase
    .from('albums')
    .select('id,title,artist_id,release_date,cover_url')
    .order('release_date', { ascending: false, nullsFirst: false })
    .limit(Math.min(Math.max(limit, 1), 50));

  if (error) throw error;
  return data ?? [];
}
