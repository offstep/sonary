import { create } from 'zustand';
import { api, Catalog, Device, ApiTrack } from './services/api';
import * as audio from './services/audio';

export const C = { bg: '#24494b', card: '#ffffff22', line: '#ffffff40', text: '#FFFFFF', dim: '#dce7e5', violet: '#2f8f86', blue: '#bfeee5', red: '#ffd0d0' };
export type { Device };
export type Track = ApiTrack & { colors: [string, string] };
const PAL: [string, string][] = [['#9bbab4', '#0d3335'], ['#4f8a82', '#0d3335'], ['#c3d3cf', '#0d3335']];

export let TRACKS: Track[] = [];
export let CATALOG: Catalog = { tracks: [] };
export const byId = (id: string) => TRACKS.find(x => x.id === id)!;
export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const score = (d: Device) => (d.on && d.latency != null ? Math.max(0, Math.round(100 - d.latency / 10 - (d.drops ?? 0) * 12 - (d.signal == null ? 0 : (100 - d.signal) * 0.3))) : null); // estimation Sonary, pas une mesure officielle

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
let tries = 0;
// Simulés pour l'instant : routes /search et /recognition à brancher (voir docs/api-contract.yaml)
export const searcher = { async search(q: string) { await wait(500); if (q.toLowerCase() === 'erreur') throw new Error('réseau'); return TRACKS.filter(x => `${x.title} ${x.artist} ${x.album}`.toLowerCase().includes(q.toLowerCase())); } };
export const recognizer = { async recognize() { await wait(1500); return ++tries % 3 === 0 ? null : TRACKS[tries % TRACKS.length]; } };

type Dl = { progress: number; error?: boolean };
type State = {
  ready: boolean; initError: boolean; current: string; playing: boolean; position: number; real: boolean; shuffle: boolean; repeat: boolean; volume: number;
  queue: string[]; favorites: string[]; playlist: string[]; history: string[]; recent: string[]; plays: Record<string, number>;
  downloads: Record<string, Dl>; menu: string | null; devices: Device[]; outId: string | null;
  init: () => Promise<void>; set: (p: Partial<State>) => void; play: (id: string) => void; skip: (d: number) => void; seek: (s: number) => void;
  useDevice: (id: string) => void; toggle: (k: 'favorites' | 'playlist', id: string) => void; download: (id: string) => void; remove: (id: string) => void; tick: () => void;
};

export const useStore = create<State>((set, get) => ({
  ready: false, initError: false, current: '', playing: false, position: 0, real: false, shuffle: false, repeat: false, volume: 0.7,
  queue: [], favorites: [], playlist: [], history: [], recent: [], plays: {}, downloads: {}, menu: null, devices: [], outId: null,
  init: async () => {
    set({ initError: false });
    try {
      const [c, devices] = await Promise.all([api.getCatalog(), api.getDevices().catch(() => []), wait(1200)]);
      CATALOG = c;
      TRACKS = c.tracks.map((t, i) => ({ ...t, colors: PAL[i % 3] }));
      await audio.initAudio(s => {
        if (s.ended) get().skip(1); else if (get().real) set({ position: s.position });
      });
      useStore.subscribe((s, p) => {
        if (s.playing !== p.playing) audio.setPlaying(s.playing);
        if (s.volume !== p.volume) audio.setVolume(s.volume);
      });
      const first = devices.find(d => d.on);
      set({ ready: true, devices, outId: first?.id ?? null, volume: first?.vol ?? 0.7, current: c.daily ?? TRACKS[0]?.id ?? '', queue: TRACKS.map(t => t.id) });
    } catch { set({ initError: true }); }
  },
  set: p => set(p),
  play: id => {
    set(s => ({ current: id, position: 0, playing: true, real: false, plays: { ...s.plays, [id]: (s.plays[id] ?? 0) + 1 }, recent: [id, ...s.recent.filter(x => x !== id)].slice(0, 6) }));
    audio.load(byId(id)).then(real => { if (get().current === id) { set({ real }); if (real && get().playing) audio.setPlaying(true); } });
  },
  skip: d => {
    const { queue, current, shuffle, play } = get();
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
  toggle: (k, id) => set(s => ({ [k]: s[k].includes(id) ? s[k].filter(x => x !== id) : [...s[k], id] }) as Partial<State>),
  download: id => { if (byId(id).downloadable !== false) set(s => ({ downloads: { ...s.downloads, [id]: { progress: s.downloads[id]?.progress ?? 0 } } })); },
  remove: id => set(s => { const d = { ...s.downloads }; delete d[id]; return { downloads: d }; }),
  tick: () => {
    const s = get();
    set({ downloads: Object.fromEntries(Object.entries(s.downloads).map(([k, d]) => [k, d.error ? d : { progress: Math.min(1, d.progress + 0.08) }])) });
    if (!s.playing || s.real || !s.current) return;
    if (s.position + 1 < byId(s.current).duration) set({ position: s.position + 1 });
    else if (s.repeat) set({ position: 0 }); else s.skip(1);
  },
}));
