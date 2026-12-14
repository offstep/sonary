import { supabase } from '../lib/supabase';

export async function recordListening(input: {
  trackId: string;
  listenedMs: number;
  completed?: boolean;
  source?: 'search' | 'playlist' | 'radio' | 'recommendation' | 'local';
}) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Not authenticated');

  const { error } = await supabase.from('listening_history').insert({
    user_id: userData.user.id,
    track_id: input.trackId,
    listened_ms: Math.max(0, Math.floor(input.listenedMs)),
    completed: Boolean(input.completed),
    source: input.source ?? 'search',
  });

  if (error) throw error;
}

export async function getListeningHistory(limit = 50) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Not authenticated');

  const { data, error } = await supabase
    .from('listening_history')
    .select('id,track_id,played_at,listened_ms,completed,source,tracks(id,title,artist_id,artwork_url)')
    .eq('user_id', userData.user.id)
    .order('played_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 100));

  if (error) throw error;
  return data ?? [];
}
