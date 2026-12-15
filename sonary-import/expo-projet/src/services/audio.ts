// Moteur audio : lecture en arrière-plan et commandes sur l'écran verrouillé (build natif requis, pas Expo Go).
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { api } from './api';

let player: AudioPlayer | null = null;
let notify: (s: { position: number; ended: boolean }) => void = () => {};

export const initAudio = (cb: typeof notify) => {
  notify = cb;
  return setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
};

export async function load(t: { id: string; title: string; artist: string; album: string; localUri?: string }): Promise<boolean> {
  try {
    const src = t.localUri ? { url: t.localUri } : await api.getSource(t.id);
    if (!src?.url) { player?.pause(); return false; }
    if (!player) {
      player = createAudioPlayer();
      player.addListener('playbackStatusUpdate', s => notify({ position: s.currentTime, ended: !!s.didJustFinish }));
    }
    player.replace({ uri: src.url });
    return true;
  } catch { return false; }
}
export const setPlaying = (on: boolean) => (on ? player?.play() : player?.pause());
export const seek = (s: number) => player?.seekTo(s);
export const setVolume = (v: number) => { if (player) player.volume = v; };
export const setRate = (r: number) => player?.setPlaybackRate(r);
