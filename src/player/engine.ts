import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioStatus,
} from 'expo-audio';
import type {
  SonaryPlayerListener,
  SonaryPlayerState,
  SonaryRepeatMode,
  SonaryTrack,
} from './types';

const EMPTY_STATE: SonaryPlayerState = {
  queue: [],
  currentIndex: -1,
  currentTrack: null,
  isPlaying: false,
  isBuffering: false,
  isLoaded: false,
  positionSeconds: 0,
  durationSeconds: 0,
  volume: 1,
  playbackRate: 1,
  shuffle: false,
  repeat: 'off',
};

/**
 * App-wide playback engine. Create once and keep it above screen navigation
 * so playback is not destroyed when the user changes tabs.
 */
class SonaryPlayerEngine {
  private player: AudioPlayer = createAudioPlayer(null, { updateInterval: 500 });
  private state: SonaryPlayerState = { ...EMPTY_STATE };
  private listeners = new Set<SonaryPlayerListener>();
  private history: number[] = [];
  private initialized = false;

  constructor() {
    this.player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      this.state = {
        ...this.state,
        isPlaying: status.playing,
        isBuffering: status.isBuffering,
        isLoaded: status.isLoaded,
        positionSeconds: status.currentTime,
        durationSeconds: status.duration,
      };
      this.emit();

      if (status.didJustFinish) {
        void this.advanceAfterFinish();
      }
    });
  }

  async initialize() {
    if (this.initialized) return;
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
    this.initialized = true;
  }

  getState(): SonaryPlayerState {
    return { ...this.state, queue: [...this.state.queue] };
  }

  subscribe(listener: SonaryPlayerListener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private emit() {
    const snapshot = this.getState();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  private update(patch: Partial<SonaryPlayerState>) {
    this.state = { ...this.state, ...patch };
    this.emit();
  }

  private activateLockScreen(track: SonaryTrack) {
    this.player.setActiveForLockScreen(true, {
      title: track.title,
      artist: track.artist,
      albumTitle: track.album ?? undefined,
      artworkUrl: track.artworkUrl ?? undefined,
    }, { showNextTrack: true, showPreviousTrack: true });
  }

  async playTrack(track: SonaryTrack, queue: SonaryTrack[] = [track]) {
    await this.initialize();
    const safeQueue = queue.length ? queue : [track];
    const index = Math.max(0, safeQueue.findIndex((item) => item.id === track.id));
    this.history = [];
    this.update({
      queue: safeQueue,
      currentIndex: index,
      currentTrack: track,
      positionSeconds: 0,
      durationSeconds: track.durationSeconds ?? 0,
      isBuffering: true,
    });
    this.player.replace(track.source);
    this.activateLockScreen(track);
    this.player.play();
  }

  async playQueue(queue: SonaryTrack[], startIndex = 0) {
    if (!queue.length) return;
    const index = Math.min(Math.max(0, startIndex), queue.length - 1);
    await this.playTrack(queue[index], queue);
  }

  play() {
    const track = this.state.currentTrack;
    if (!track) return;
    this.activateLockScreen(track);
    this.player.play();
  }

  pause() {
    this.player.pause();
  }

  togglePlayPause() {
    if (this.state.isPlaying) this.pause();
    else this.play();
  }

  async next() {
    const { queue, currentIndex, shuffle, repeat } = this.state;
    if (!queue.length) return;
    if (repeat === 'one') {
      await this.seekTo(0);
      this.play();
      return;
    }

    let nextIndex: number;
    if (shuffle && queue.length > 1) {
      const candidates = queue.map((_, index) => index).filter((index) => index !== currentIndex);
      nextIndex = candidates[Math.floor(Math.random() * candidates.length)];
    } else if (currentIndex < queue.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeat === 'all') {
      nextIndex = 0;
    } else {
      this.pause();
      this.update({ isPlaying: false, positionSeconds: 0 });
      return;
    }
    this.history.push(currentIndex);
    await this.loadQueueIndex(nextIndex);
  }

  async previous() {
    if (this.state.positionSeconds > 3) {
      await this.seekTo(0);
      return;
    }
    const previousIndex = this.history.pop();
    if (previousIndex !== undefined) {
      await this.loadQueueIndex(previousIndex);
      return;
    }
    if (this.state.currentIndex > 0) {
      await this.loadQueueIndex(this.state.currentIndex - 1);
    } else {
      await this.seekTo(0);
    }
  }

  private async advanceAfterFinish() {
    if (this.state.repeat === 'one') {
      await this.seekTo(0);
      this.play();
      return;
    }
    await this.next();
  }

  private async loadQueueIndex(index: number) {
    const track = this.state.queue[index];
    if (!track) return;
    this.update({
      currentIndex: index,
      currentTrack: track,
      positionSeconds: 0,
      durationSeconds: track.durationSeconds ?? 0,
      isBuffering: true,
    });
    this.player.replace(track.source);
    this.activateLockScreen(track);
    this.player.play();
  }

  async seekTo(seconds: number) {
    const duration = this.state.durationSeconds;
    const target = Math.max(0, duration > 0 ? Math.min(seconds, duration) : seconds);
    await this.player.seekTo(target);
    this.update({ positionSeconds: target });
  }

  setVolume(volume: number) {
    const safeVolume = Math.max(0, Math.min(1, volume));
    this.player.volume = safeVolume;
    this.update({ volume: safeVolume });
  }

  setPlaybackRate(rate: number) {
    const safeRate = Math.max(0.5, Math.min(2, rate));
    this.player.setPlaybackRate(safeRate);
    this.update({ playbackRate: safeRate });
  }

  setShuffle(enabled: boolean) {
    this.update({ shuffle: enabled });
  }

  setRepeat(mode: SonaryRepeatMode) {
    this.update({ repeat: mode });
  }

  addToQueue(track: SonaryTrack) {
    this.update({ queue: [...this.state.queue, track] });
  }

  playNext(track: SonaryTrack) {
    const insertionIndex = this.state.currentIndex < 0 ? 0 : this.state.currentIndex + 1;
    const queue = [...this.state.queue];
    queue.splice(insertionIndex, 0, track);
    this.update({ queue });
  }

  removeFromQueue(trackId: string) {
    const index = this.state.queue.findIndex((track) => track.id === trackId);
    if (index < 0) return;
    const queue = this.state.queue.filter((track) => track.id !== trackId);
    const playingIndex = this.state.currentIndex;
    let currentIndex = playingIndex;
    if (index < playingIndex) currentIndex -= 1;
    if (index === playingIndex) {
      this.update({ queue, currentIndex: -1, currentTrack: null });
      this.player.pause();
      this.player.replace(null);
      this.player.clearLockScreenControls();
      return;
    }
    this.update({ queue, currentIndex });
  }

  clearQueue() {
    this.player.pause();
    this.player.replace(null);
    this.player.clearLockScreenControls();
    this.history = [];
    this.update({ ...EMPTY_STATE });
  }

  dispose() {
    this.player.clearLockScreenControls();
    this.player.remove();
    this.listeners.clear();
  }
}

export const sonaryPlayer = new SonaryPlayerEngine();
