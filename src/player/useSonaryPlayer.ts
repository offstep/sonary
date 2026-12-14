import { useEffect, useState } from 'react';
import { sonaryPlayer } from './engine';
import type { SonaryPlayerState } from './types';

/** Subscribe a React Native screen to the app-wide SONARY playback state. */
export function useSonaryPlayer(): SonaryPlayerState {
  const [state, setState] = useState<SonaryPlayerState>(() => sonaryPlayer.getState());

  useEffect(() => sonaryPlayer.subscribe(setState), []);

  return state;
}
