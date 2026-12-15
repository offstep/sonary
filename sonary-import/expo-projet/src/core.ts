import { create } from 'zustand';
import { api, Catalog, Device, ApiTrack } from './services/api';
import * as audio from './services/audio';
import { loadLocalLibrary, saveLocalLibrary } from './services/local-library';
import { getImportedTracks } from './services/device-imports';

export const C = { bg: '#24494b', card: '#ffffff22', line: '#ffffff40', text: '#FFFFFF', dim: '#dce7e5', violet: '#2f8f86', blue: '#bfeee5', red: '#ffd0d0' };
export type { Device };
export type Track = ApiTrack & { colors: [string, string] };
const PAL: [string, string][] = [['#9bbab4', '#0d3335'], ['#4f8a82', '#0d3335'], ['#c3d3cf', '#0d3335']];
export let TRACKS: Track[] = [];
export let CATALOG: Catalog = { tracks: [] };
export const byId = (id: string) => TRACKS.find(x => x.id === id)!;
export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const score = (d: Device) => (d.on && d.latency != null ? Math.max(0, Math.round(100 - d.latency / 10 - (d.drops ?? 0) * 12 - (d.signal == null ? 0 : (100 - d.signal) * 0.3))) : null);
export const searcher = {\n  async search(query: string) {\n    const term = query.trim().toLocaleLowerCase();\n    if (!term) return [];\n    const local = TRACKS.filter(t => [t.title, t.artist, t.album].some(v => v.toLocaleLowerCase().includes(term)));\n    const remote = await api.searchTracks(query).catch(() => []);\n    const merged = [...local, ...remote.filter(t => !local.some(x => x.id === t.id))];\n    return merged.map((track, i) => ({ ...track, colors: TRACKS.find(t => t.id === track.id)?.colors ?? PAL[i % PAL.length] }));\n  },\n};
export const recognizer = { async recognize() { return null; } };
type Dl = { progress: number; error?: boolean };
type State = {
  ready: boolean; initError: boolean; current: string; playing: boolean; position: number; duration: number; real: boolean; playbackError: boolean; shuffle: boolean; repeat: boolean; volume: number;
  queue: string[]; favorites: string[]; playlist: string[]; history: string[]; recent: string[]; plays: Record<string, number>;
  downloads: Record<string, Dl>; menu: string | null; devices: Device[]; outId: string | null;
  init: () => Promise<void>; set: (p: Partial<State>) => void; play: (id: string) => void; skip: (d: number) => void; seek: (s: number) => void;
  useDevice: (id: string) => void; toggle: (k: 'favorites' | 'playlist', id: string) => void; download: (id: string) => void; remove: (id: string) => void; tick: () => void;
};

let audioEventsConnected = false;
export const useStore = create<State>((set, get) => ({
  ready: false, initError: false, current: '', playing: false, position: 0, duration: 0, real: false, playbackError: false, shuffle: false, repeat: false, volume: 0.7,
  queue: [], favorites: [], playlist: [], history: [], recent: [], plays: {}, downloads: {}, menu: null, devices: [], outId: null,
  init: async () => {
    if (get().ready) return;
    set({ initError: false });
    try {
      // La bibliothèque locale doit rester utilisable même sans réseau/Supabase.
      const [c, devices, local, imported] = await Promise.all([
        api.getCatalog().catch(() => ({ tracks: [] } as Catalog)),
        api.getDevices().catch(() => []),
        loadLocalLibrary(),
        getImportedTracks(),
      ]);
      TRACKS = [...imported, ...c.tracks].map((t, i) => ({ ...t, colors: PAL[i % PAL.length] }));
      CATALOG = { ...c, tracks: TRACKS };

      await audio.initAudio(s => {
        if (s.duration > 0) set({ duration: s.duration });
        if (s.ended) {
          if (get().repeat) {
            audio.seek(0);
            audio.setPlaying(true);
            set({ position: 0, playing: true });
          } else {
            get().skip(1);
          }
        } else if (get().real) {
          set({ position: s.position });
        }
      });

      if (!audioEventsConnected) {
        audioEventsConnected = true;
        useStore.subscribe((state, previous) => {
          if (state.playing !== previous.playing) audio.setPlaying(state.playing);
          if (state.volume !== previous.volume) audio.setVolume(state.volume);
        });
      }

      const first = devices.find(d => d.on);
      set({
        ready: true,
        favorites: local.favorites,
        history: local.history,
        playlist: local.playlist,
        recent: local.recent,
        devices,
        outId: first?.id ?? null,
        volume: first?.vol ?? 0.7,
        current: c.daily ?? TRACKS[0]?.id ?? '',
        queue: TRACKS.map(t => t.id),
      });
    } catch {
      // Même si un service secondaire échoue, on autorise le démarrage en mode local.
      const imported = await getImportedTracks().catch(() => []);
      TRACKS = imported.map((t, i) => ({ ...t, colors: PAL[i % PAL.length] }));
      CATALOG = { tracks: TRACKS };
      set({ ready: true, initError: true, current: TRACKS[0]?.id ?? '', queue: TRACKS.map(t => t.id) });
    }
  },
  set: p => {\n    if (p.playing === true && get().playbackError) return;\n    set(p);\n  },
  play: id => {
    const track = TRACKS.find(t => t.id === id);
    if (!track) return;
    const state = get();
    const history = [id, ...state.history.filter(x => x !== id)].slice(0, 100);
    const recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 12);
    set({ current: id, position: 0, duration: track.duration, playing: true, real: false, playbackError: false, history, recent, plays: { ...state.plays, [id]: (state.plays[id] ?? 0) + 1 } });
    void saveLocalLibrary({ favorites: get().favorites, playlist: get().playlist, history, recent });
    void audio.load(track).then(real => {
      if (get().current !== id) return;
      set({ real, playing: real, playbackError: !real });
      if (real) audio.setPlaying(true);
    });
  },
  skip: direction => {
    const { queue, current, shuffle, play } = get();
    if (!queue.length) return;
    const others = queue.filter(x => x !== current);
    const next = shuffle && others.length
      ? others[Math.floor(Math.random() * others.length)]
      : queue[(queue.indexOf(current) + direction + queue.length) % queue.length];
    if (next) play(next);
  },
  seek: seconds => {
    const duration = get().duration;
    const position = Math.max(0, duration > 0 ? Math.min(seconds, duration) : seconds);
    set({ position });
    if (get().real) audio.seek(position);
  },
  useDevice: id => {
    const d = get().devices.find(x => x.id === id && x.on);
    if (!d) return;
    const devices = get().devices.map(x => x.id === get().outId ? { ...x, vol: get().volume } : x);
    set({ devices, outId: id, volume: d.vol ?? get().volume });
  },
  toggle: (k, id) => {
    const state = get(), exists = state[k].includes(id), next = exists ? state[k].filter(x => x !== id) : [...state[k], id];
    set({ [k]: next } as Partial<State>);
    void saveLocalLibrary({ favorites: k === 'favorites' ? next : state.favorites, playlist: k === 'playlist' ? next : state.playlist, history: state.history, recent: state.recent });
  },
  download: id => {
    if (byId(id)?.downloadable !== false) set(s => ({ downloads: { ...s.downloads, [id]: { progress: 0, error: true } } }));
  },
  remove: id => set(s => { const d = { ...s.downloads }; delete d[id]; return { downloads: d }; }),
  tick: () => {
    const s = get();
    set({ downloads: Object.fromEntries(Object.entries(s.downloads).map(([k, d]) => [k, d.error ? d : { progress: Math.min(1, d.progress + 0.08) }])) });
  },
}));
