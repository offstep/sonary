export type SonaryRepeatMode = 'off' | 'one' | 'all';

export type SonaryTrack = {
  id: string;
  title: string;
  artist: string;
  album?: string | null;
  artworkUrl?: string | null;
  /** Remote licensed stream URL or a private local file:// URI. */
  source: string;
  durationSeconds?: number | null;
};

export type SonaryPlayerState = {
  queue: SonaryTrack[];
  currentIndex: number;
  currentTrack: SonaryTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  isLoaded: boolean;
  positionSeconds: number;
  durationSeconds: number;
  volume: number;
  playbackRate: number;
  shuffle: boolean;
  repeat: SonaryRepeatMode;
};

export type SonaryPlayerListener = (state: SonaryPlayerState) => void;
