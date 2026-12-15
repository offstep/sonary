// Moteur audio global : le lecteur reste vivant entre les écrans.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { api } from './api';

let player: AudioPlayer | null = null;
let notify: (s: { position: number; duration: number; ended: boolean }) => void = () => {};
let requestId = 0;

export const initAudio = async (cb: typeof notify) => {
  notify = cb;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
  } catch {
    // La lecture au premier plan reste disponible si le mode arrière-plan échoue.
  }
};

function getPlayer() {
  if (!player) {
    player = createAudioPlayer(null, { updateInterval: 500 });
    player.addListener('playbackStatusUpdate', status => {
      notify({
        position: status.currentTime ?? 0,
        duration: status.duration ?? 0,
        ended: !!status.didJustFinish,
      });
    });
  }
  return player;
}

export async function load(t: { id: string; title: string; artist: string; album: string; localUri?: string }): Promise<boolean> {
  const request = ++requestId;
  try {
    const source = t.localUri ? { url: t.localUri } : await api.getSource(t.id);
    if (request !== requestId) return false;
    if (!source?.url) {
      player?.pause();
      player?.clearLockScreenControls();
      return false;
    }

    const audioPlayer = getPlayer();
    audioPlayer.pause();
    audioPlayer.replace({ uri: source.url });
    audioPlayer.setActiveForLockScreen(true, {
      title: t.title,
      artist: t.artist,
      albumTitle: t.album,
    });
    return true;
  } catch {
    return false;
  }
}

export const setPlaying = (on: boolean) => {
  if (!player) return;
  if (on) player.play();
  else player.pause();
};

export const seek = (seconds: number) => {
  if (player) void player.seekTo(Math.max(0, seconds));
};

export const setVolume = (value: number) => {
  if (player) player.volume = Math.max(0, Math.min(1, value));
};

export const setRate = (rate: number) => {
  if (player) player.setPlaybackRate(rate);
};
