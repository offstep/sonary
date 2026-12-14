import { supabase } from '../lib/supabase';

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

export type PlayScoreInput = {
  gameType: string;
  trackId?: string | null;
  score: number;
  accuracy?: number | null;
  durationMs?: number | null;
};

export async function submitPlayScore(input: PlayScoreInput) {
  const userId = await requireUserId();
  const gameType = input.gameType.trim();
  if (!gameType) throw new Error('A game type is required.');
  const { data, error } = await supabase
    .from('play_scores')
    .insert({
      user_id: userId,
      game_type: gameType,
      track_id: input.trackId ?? null,
      score: Math.max(0, Math.floor(input.score)),
      accuracy: input.accuracy ?? null,
      duration_ms: input.durationMs == null ? null : Math.max(0, Math.floor(input.durationMs)),
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function getMyPlayScores(limit = 50) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('play_scores')
    .select('id,game_type,track_id,score,accuracy,duration_ms,played_at,tracks(id,title,artist_id,artwork_url)')
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 100));
  if (error) throw error;
  return data ?? [];
}
