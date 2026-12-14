import { supabase } from '../lib/supabase';

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

export type StudioProjectInput = {
  title: string;
  projectData?: Record<string, unknown>;
};

export async function getMyStudioProjects(limit = 50) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('studio_projects')
    .select('id,title,project_data,export_path,created_at,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 100));
  if (error) throw error;
  return data ?? [];
}

export async function createStudioProject(input: StudioProjectInput) {
  const userId = await requireUserId();
  const title = input.title.trim();
  if (!title) throw new Error('A project title is required.');
  const { data, error } = await supabase
    .from('studio_projects')
    .insert({ user_id: userId, title, project_data: input.projectData ?? {} })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function saveStudioProject(
  projectId: string,
  updates: Partial<StudioProjectInput> & { exportPath?: string | null },
) {
  const userId = await requireUserId();
  const patch: Record<string, unknown> = {};
  if (updates.title !== undefined) patch.title = updates.title.trim();
  if (updates.projectData !== undefined) patch.project_data = updates.projectData;
  if (updates.exportPath !== undefined) patch.export_path = updates.exportPath;
  const { data, error } = await supabase
    .from('studio_projects')
    .update(patch)
    .eq('id', projectId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteStudioProject(projectId: string) {
  const userId = await requireUserId();
  const { error } = await supabase
    .from('studio_projects')
    .delete()
    .eq('id', projectId)
    .eq('user_id', userId);
  if (error) throw error;
}
