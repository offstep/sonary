import { supabase } from '../lib/supabase';

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

export type CreateDjSessionInput = {
  title?: string;
  mood?: string;
  targetBpm?: number;
  settings?: Record<string, unknown>;
  trackIds?: string[];
};

export async function createDjSession(input: CreateDjSessionInput) {
  const userId = await requireUserId();
  const { data: session, error } = await supabase
    .from('dj_sessions')
    .insert({
      user_id: userId,
      title: input.title?.trim() || null,
      mood: input.mood?.trim() || null,
      target_bpm: input.targetBpm ?? null,
      settings: input.settings ?? {},
      started_at: new Date().toISOString(),
    })
    .select('*')
    .single();
  if (error) throw error;

  if (input.trackIds?.length) {
    const rows = input.trackIds.map((trackId, position) => ({
      session_id: session.id,
      track_id: trackId,
      position,
    }));
    const { error: tracksError } = await supabase.from('dj_session_tracks').insert(rows);
    if (tracksError) throw tracksError;
  }
  return session;
}

export async function getMyDjSessions(limit = 30) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('dj_sessions')
    .select('id,title,mood,target_bpm,settings,started_at,ended_at,created_at,dj_session_tracks(position,track_id,tracks(id,title,artist_id,artwork_url))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 100));
  if (error) throw error;
  return data ?? [];
}

export async function finishDjSession(sessionId: string) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('dj_sessions')
    .update({ ended_at: new Date().toISOString() })
    .eq('id', sessionId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}
