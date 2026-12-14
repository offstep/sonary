import { supabase } from '../lib/supabase';

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

export type RecommendationStatus = 'pending' | 'saved' | 'dismissed' | 'played';

export async function getMyRecommendations(limit = 30) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('ai_recommendations')
    .select('id,track_id,recommendation_type,reason,score,status,created_at,tracks(id,title,artist_id,album_id,duration_ms,artwork_url,provider)')
    .eq('user_id', userId)
    .neq('status', 'dismissed')
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 100));
  if (error) throw error;
  return data ?? [];
}

export async function updateRecommendationStatus(
  recommendationId: string,
  status: RecommendationStatus,
) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('ai_recommendations')
    .update({ status })
    .eq('id', recommendationId)
    .eq('user_id', userId)
    .select('id,track_id,recommendation_type,reason,score,status,created_at')
    .single();
  if (error) throw error;
  return data;
}

export async function dismissRecommendation(recommendationId: string) {
  return updateRecommendationStatus(recommendationId, 'dismissed');
}

export async function saveRecommendation(recommendationId: string) {
  return updateRecommendationStatus(recommendationId, 'saved');
}
