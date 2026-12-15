import { create } from 'zustand';
import { api, Catalog, Device, ApiTrack } from './services/api';
import * as audio from './services/audio';
import { currentUser, subscribeAuth } from './services/auth';
import { loadPersonalData, persistFavorite } from './services/personal-data';

export const C = { bg: '#24494b', card: '#ffffff22', line: '#ffffff40', text: '#FFFFFF', dim: '#dce7e5', violet: '#2f8f86', blue: '#bfeee5', red: '#ffd0d0' };
export type { Device };
export type Track = ApiTrack & { colors: [string, string] };
const PAL: [string, string][] = [['#9bbab4', '#0d3335'], ['#4f8a82', '#0d3335'], ['#c3d3cf', '#0d3335']];

export let TRACKS: Track[] = [];
export let CATALOG: Catalog = { tracks: [] };
export const byId = (id: string) => TRACKS.find(x => x.id === id)!;
export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const score = (d: Device) => (d.on && d.latency != null ? Math.max(0, Math.round(100 - d.latency / 10 - (d.drops ?? 0) * 12 - (d.signal == null ? 0 : (100 - d.signal) * 0.3))) : null); // estimation Sonary, pas une mesure officielle

export const searcher = { search: (query: string) => api.searchTracks(query) };
// La reconnaissance audio reste désactivée tant qu'un fournisseur dédié n'est pas configuré.
export const recognizer = { async recognize() { return null; } };

type Dl = { progress: number; error?: boolean };
type State = {
  ready: boolean; initError: boolean; userId: string | null; current: string; playing: boolean; position: number; real: boolean; shuffle: boolean; repeat: boolean; volume: number;
  queue: string[]; favorites: string[]; playlist: string[]; history: string[]; recent: string[]; plays: Record<string, number>;
  downloads: Record<string, Dl>; menu: string | null; devices: Device[]; outId: string | null;
  init: () => Promise<void>; reloadPersonal: () => Promise<void>; set: (p: Partial<State>) => void; play: (id: string) => void; skip: (d: number) => void; seek: (s: number) => void;
  useDevice: (id: string) => void; toggle: (k: 'favorites' | 'playlist', id: string) => void; download: (id: string) => void; remove: (id: string) => void; tick: () => void;
};

export const useStore = create<State>((set, get) => ({
  ready: false, initError: false, userId: null, current: '', playing: false, position: 0, real: false, shuffle: false, repeat: false, volume: 0.7,
  queue: [], favorites: [], playlist: [], history: [], recent: [], plays: {}, downloads: {}, menu: null, devices: [], outId: null,
  init: async () => {
    set({ initError: false });
    try {
      const [c, devices, user, personal] = await Promise.all([api.getCatalog(), api.getDevices().catch(() => []), currentUser(), loadPersonalData()]);
      CATALOG = c;
      TRACKS = c.tracks.map((t, i) => ({ ...t, colors: PAL[i % 3] }));
      await audio.initAudio(s => {
        if (s.ended) get().skip(1); else if (get().real) set({ position: s.position });
      });
      subscribeAuth(async userId => {
        set({ userId });
        try { await get().reloadPersonal(); } catch { /* keep local UI available */ }
      });
      useStore.subscribe((s, p) => {
        if (s.playing !== p.playing) audio.setPlaying(s.playing);
        if (s.volume !== p.volume) audio.setVolume(s.volume);
      });
      const first = devices.find(d => d.on);
      set({ ready: true, userId: user?.id ?? null, favorites: personal.favorites, history: personal.history, devices, outId: first?.id ?? null, volume: first?.vol ?? 0.7, current: c.daily ?? TRACKS[0]?.id ?? '', queue: TRACKS.map(t => t.id) });
    } catch { set({ initError: true }); }
  },
  reloadPersonal: async () => { const personal = await loadPersonalData(); set({ favorites: personal.favorites, history: personal.history }); },
  set: p => set(p),
  play: id => {
    if (!TRACKS.some(track => track.id === id)) return;
    set(s => ({ current: id, position: 0, playing: true, real: false, plays: { ...s.plays, [id]: (s.plays[id] ?? 0) + 1 }, recent: [id, ...s.recent.filter(x => x !== id)].slice(0, 6) }));
    audio.load(byId(id)).then(real => { if (get().current === id) { set({ real }); if (real && get().playing) audio.setPlaying(true); } });
  },
  skip: d => {
    const { queue, current, shuffle, play } = get();
    if (queue.length === 0) return;
    const others = queue.filter(x => x !== current);
    play(shuffle && others.length ? others[Math.floor(Math.random() * others.length)] : queue[(queue.indexOf(current) + d + queue.length) % queue.length]);
  },
  seek: s => { set({ position: s }); if (get().real) audio.seek(s); },
  useDevice: id => {
    const d = get().devices.find(x => x.id === id && x.on);
    if (!d) return;
    const devices = get().devices.map(x => (x.id === get().outId ? { ...x, vol: get().volume } : x));
    set({ devices, outId: id, volume: d.vol ?? get().volume });
  },
  toggle: (k, id) => {
    const state = get();
    const exists = state[k].includes(id);
    if (k === 'favorites' && !state.userId) return;
    set({ [k]: exists ? state[k].filter(x => x !== id) : [...state[k], id] } as Partial<State>);
    if (k === 'favorites') persistFavorite(id, !exists).catch(() => set({ favorites: state.favorites }));
  },
  download: id => { if (byId(id).downloadable !== false) set(s => ({ downloads: { ...s.downloads, [id]: { progress: 0, error: true } } })); },
  remove: id => set(s => { const d = { ...s.downloads }; delete d[id]; return { downloads: d }; }),
  tick: () => {
    const s = get();
    set({ downloads: Object.fromEntries(Object.entries(s.downloads).map(([k, d]) => [k, d.error ? d : { progress: Math.min(1, d.progress + 0.08) }])) });
    if (!s.playing || s.real || !s.current || !byId(s.current)) return;
    if (s.position + 1 < byId(s.current).duration) set({ position: s.position + 1 });
    else if (s.repeat) set({ position: 0 }); else s.skip(1);
  },
}));
