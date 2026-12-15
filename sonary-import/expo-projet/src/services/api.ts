// Couche réseau unique. Renseigner EXPO_PUBLIC_API_URL pour passer des données de démonstration au backend
// (contrat : docs/api-contract.yaml).
export const CONFIG = { baseUrl: process.env.EXPO_PUBLIC_API_URL ?? '' };

export type ApiTrack = { id: string; title: string; artist: string; album: string; genre: string; duration: number; downloadable?: boolean; bpm?: number; date?: string; credits?: string; local?: boolean };
export type Catalog = { tracks: ApiTrack[]; daily?: string; recommended?: string[]; trending?: string[]; discover?: Record<string, string[]>; moods?: Record<string, string[]>; mixes?: { name: string; ids: string[] }[] };
export type LyricLine = { at: number; text: string; translation?: string };
export type Device = { id: string; name: string; type: string; on: boolean; battery?: number | null; charging?: boolean; signal?: number | null; latency?: number | null; drops?: number; vol?: number; codec?: string };
export type Suggestion = { title: string; why: string; action: 'play' | 'dj' | 'blind'; trackId?: string };
export type Source = { url: string; expiresAt: string };

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(CONFIG.baseUrl + path, init);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

const tk = (id: string, title: string, artist: string, album: string, genre: string, duration: number, extra: Partial<ApiTrack> = {}): ApiTrack => ({ id, title, artist, album, genre, duration, downloadable: true, ...extra });
const MOCK: Catalog = {
  tracks: [
    tk('t1', 'Périph nord', 'Nelo', 'Béton clair', 'Drill', 214, { bpm: 142, date: '2026' }),
    tk('t2', 'Dernier métro', 'Sarah K', 'Lignes', 'Cloud', 187, { bpm: 88, local: true }),
    tk('t3', 'Cahier de rimes', 'Le Vieux Loup', 'Encre', 'Boom bap', 201, { bpm: 92 }),
    tk('t4', 'Sans réseau', 'Zéphyr', 'Bunker', 'Trap', 176, { bpm: 140, downloadable: false }),
    tk('t5', 'Nuit sur le bloc', 'Nelo', 'Béton clair', 'Drill', 243, { bpm: 144, local: true }),
    tk('t6', 'Mama', 'Isko', 'Cicatrices', 'Mélodique', 198, { bpm: 96 }),
  ],
  daily: 't1', recommended: ['t1', 't2', 't3'], trending: ['t3', 't4', 't5'],
  discover: { Nouveautés: ['t1', 't2', 't3'], Tendances: ['t6', 't4', 't2'], 'Pour vous': ['t5', 't1', 't6'] },
  moods: { Chill: ['t2', 't6'], Énergique: ['t1', 't5', 't4'], Sombre: ['t4', 't1'] },
  mixes: [{ name: 'Nuit drill', ids: ['t4', 't1', 't5'] }],
};
const LYRICS: Record<string, LyricLine[]> = { t1: [{ at: 0, text: 'La nuit s’allume au bord du périph', translation: 'Night lights up along the ring road' }, { at: 6, text: 'Je compte les phares, j’oublie les chiffres', translation: 'I count headlights, forget the numbers' }, { at: 12, text: 'Mon quartier dort, moi j’écris encore', translation: 'My block sleeps, I’m still writing' }] };
const DEVICES: Device[] = [
  { id: 'spk', name: 'Haut-parleur', type: 'Téléphone', on: true, battery: 78, latency: 12, drops: 0, vol: 0.7 },
  { id: 'bt', name: 'Écouteurs démo', type: 'Bluetooth', on: true, battery: 64, signal: 86, latency: 140, drops: 0, vol: 0.55, codec: 'AAC' },
  { id: 'car', name: 'Voiture démo', type: 'Auto', on: false, drops: 0, vol: 0.5 },
];
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const live = !!CONFIG.baseUrl;

export const api = {
  getCatalog: (): Promise<Catalog> => (live ? http('/catalog') : wait(300).then(() => MOCK)),
  getLyrics: (id: string): Promise<LyricLine[]> => (live ? http(`/tracks/${encodeURIComponent(id)}/lyrics`) : Promise.resolve(LYRICS[id] ?? [])),
  // Sur mobile, ces données viendront du module natif (Bluetooth, AirPlay, voiture).
  getDevices: (): Promise<Device[]> => (live ? http('/devices') : Promise.resolve(DEVICES)),
  getSuggestions: (plays: { id: string; count: number }[]): Promise<Suggestion[]> =>
    live ? http('/ai/suggestions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plays }) }) : Promise.resolve([]),
  // Source audio autorisée. Null = pas de fichier : l'interface simule alors la lecture.
  getSource: async (id: string, purpose: 'stream' | 'download' = 'stream'): Promise<Source | null> => {
    if (!live) return null;
    try { return await http(`/tracks/${encodeURIComponent(id)}/source?purpose=${purpose}`); } catch { return null; }
  },
};
