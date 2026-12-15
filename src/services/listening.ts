import { supabase } from '../lib/supabase';

export type ListeningSource =
  | 'search'
  | 'playlist'
  | 'radio'
  | 'recommendation'
  | 'local'
  | 'dj'
  | 'album'
  | 'artist';

export type ListeningSession = {
  sessionId: string;
  trackId: string;
  source: ListeningSource;
};

function createSessionId() {
  // A session identifier is an idempotency key, not an authentication secret.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    return (character === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

/** Start a new playback session. Reuse this session object for every progress update. */
export function startListeningSession(
  trackId: string,
  source: ListeningSource = 'search',
): ListeningSession {
  if (!trackId.trim()) throw new Error('A track ID is required');
  return { sessionId: createSessionId(), trackId, source };
}

/**
 * Persist cumulative playback progress.
 * Repeated or out-of-order updates for the same session cannot create duplicate rows
 * or reduce the stored listened duration.
 */
export async function reportListeningProgress(
  session: ListeningSession,
  listenedMs: number,
  completed = false,
) {
  await requireUserId();

  if (!Number.isFinite(listenedMs) || listenedMs < 0) {
    throw new Error('Listening duration must be a non-negative number');
  }

  const { data, error } = await supabase.rpc('record_listening_progress', {
    p_session_id: session.sessionId,
    p_track_id: session.trackId,
    p_listened_ms: Math.floor(listenedMs),
    p_completed: completed,
    p_source: session.source,
  });

  if (error) throw error;
  return data as number;
}

/** Compatibility helper for one-shot history writes. */
export async function recordListening(input: {
  trackId: string;
  listenedMs: number;
  completed?: boolean;
  source?: ListeningSource;
}) {
  const session = startListeningSession(input.trackId, input.source);
  return reportListeningProgress(session, input.listenedMs, input.completed);
}

export async function getListeningHistory(limit = 50) {
  const userId = await requireUserId();

  const { data, error } = await supabase
    .from('listening_history')
    .select('id,session_id,track_id,played_at,listened_ms,completed,source,tracks(id,title,artist_id,artwork_url)')
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .limit(Math.min(Math.max(Math.floor(limit) || 1, 1), 100));

  if (error) throw error;
  return data ?? [];
}
