import { supabase } from './supabase';

export type ApiTrack = {
  id: string; title: string; artist: string; album: string; genre: string; duration: number;
  downloadable?: boolean; bpm?: number; date?: string; credits?: string; local?: boolean;
};
export type Catalog = {
  tracks: ApiTrack[]; daily?: string; recommended?: string[]; trending?: string[];
  discover?: Record<string, string[]>; moods?: Record<string, string[]>;
  mixes?: { name: string; ids: string[] }[];
};
export type LyricLine = { at: number; text: string; translation?: string };
export type Device = {
  id: string; name: string; type: string; on: boolean; battery?: number | null;
  charging?: boolean; signal?: number | null; latency?: number | null; drops?: number; vol?: number; codec?: string;
};
export type Suggestion = { title: string; why: string; action: 'play' | 'dj' | 'blind'; trackId?: string };
export type Source = { url: string; expiresAt: string };

type JoinedTrack = {
  id: string; title: string; duration_ms: number | null; artwork_url: string | null;
  artist: { name: string } | null; album: { title: string; release_date: string | null } | null;
};

async function loadTracks(): Promise<ApiTrack[]> {
  const { data, error } = await supabase
    .from('tracks')
    .select('id,title,duration_ms,artwork_url,artist:artists(name),album:albums(title,release_date)')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return ((data ?? []) as unknown as JoinedTrack[]).map((row) => ({
    id: row.id,
    title: row.title,
    artist: row.artist?.name ?? 'Artiste inconnu',
    album: row.album?.title ?? 'Single',
    genre: 'Rap français',
    duration: Math.max(0, Math.floor((row.duration_ms ?? 0) / 1000)),
    downloadable: false,
    date: row.album?.release_date?.slice(0, 4),
    local: false,
  }));
}

export const api = {
  async getCatalog(): Promise<Catalog> {
    const tracks = await loadTracks();
    let recommended: string[] = [];
    try {
      const { data, error } = await supabase.rpc('get_my_recommendation_candidates', { p_limit: 20 });
      if (!error && data) recommended = data.map((item: { id: string }) => item.id);
    } catch {
      // Recommendations need a signed-in account and listening history.
    }
    const ids = new Set(tracks.map((track) => track.id));
    const freshRecommendations = recommended.filter((id) => ids.has(id));
    const trending = tracks.slice(0, 20).map((track) => track.id);
    return {
      tracks,
      daily: tracks[0]?.id,
      recommended: freshRecommendations,
      trending,
      discover: { 'Ajouts récents': trending },
      moods: {},
      mixes: [],
    };
  },

  async searchTracks(query: string): Promise<ApiTrack[]> {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return [];
    const tracks = await loadTracks();
    return tracks.filter((track) =>
      [track.title, track.artist, track.album].some((value) => value.toLocaleLowerCase().includes(term))
    );
  },

  async getLyrics(_id: string): Promise<LyricLine[]> {
    // No lyrics table/provider is configured in the current Supabase schema.
    return [];
  },

  async getDevices(): Promise<Device[]> {
    // Bluetooth/AirPlay state and accessory telemetry must come from native OS APIs.
    return [];
  },

  async getSuggestions(_plays: { id: string; count: number }[]): Promise<Suggestion[]> {
    return [];
  },

  async getSource(_id: string, _purpose: 'stream' | 'download' = 'stream'): Promise<Source | null> {
    // Audio delivery is intentionally disabled until a licensed provider/storage source is configured.
    return null;
  },
};
