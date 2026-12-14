import { supabase } from '../lib/supabase';

export type OutputPreferenceMode = 'automatic' | 'last_used' | 'phone';

export type AudioControlPreferences = {
  outputMode: OutputPreferenceMode;
  preferredOutputId: string | null;
  normalizeVolume: boolean;
  gaplessPlayback: boolean;
  showDeviceBattery: boolean;
  showConnectionQuality: boolean;
  volumeLimit: number | null;
};

export type SonaryUserPreferences = {
  audio_quality: 'low' | 'normal' | 'high' | 'lossless';
  crossfade_seconds: number;
  autoplay: boolean;
  ai_personalization: boolean;
  auto_dj_enabled: boolean;
  offline_wifi_only: boolean;
  preferences: Record<string, unknown>;
  updated_at?: string;
};

const DEFAULT_AUDIO_CONTROL: AudioControlPreferences = {
  outputMode: 'automatic',
  preferredOutputId: null,
  normalizeVolume: false,
  gaplessPlayback: true,
  showDeviceBattery: true,
  showConnectionQuality: true,
  volumeLimit: null,
};

const DEFAULT_PREFERENCES: Omit<SonaryUserPreferences, 'updated_at'> = {
  audio_quality: 'high',
  crossfade_seconds: 0,
  autoplay: true,
  ai_personalization: true,
  auto_dj_enabled: false,
  offline_wifi_only: true,
  preferences: {},
};

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

export async function getMyPreferences(): Promise<SonaryUserPreferences> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (data) return data as SonaryUserPreferences;

  const { data: created, error: createError } = await supabase
    .from('user_preferences')
    .insert({ user_id: userId, ...DEFAULT_PREFERENCES })
    .select('*')
    .single();
  if (createError) throw createError;
  return created as SonaryUserPreferences;
}

export async function updateMyPreferences(
  updates: Partial<Omit<SonaryUserPreferences, 'preferences' | 'updated_at'>> & {
    preferences?: Record<string, unknown>;
  },
) {
  const userId = await requireUserId();
  const current = await getMyPreferences();
  const next = {
    ...current,
    ...updates,
    preferences: { ...current.preferences, ...(updates.preferences ?? {}) },
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from('user_preferences')
    .upsert({ user_id: userId, ...next }, { onConflict: 'user_id' })
    .select('*')
    .single();
  if (error) throw error;
  return data as SonaryUserPreferences;
}

export async function getAudioControlPreferences(): Promise<AudioControlPreferences> {
  const preferences = await getMyPreferences();
  const stored = preferences.preferences?.audio_control;
  return {
    ...DEFAULT_AUDIO_CONTROL,
    ...(stored && typeof stored === 'object' ? stored : {}),
  } as AudioControlPreferences;
}

export async function updateAudioControlPreferences(
  updates: Partial<AudioControlPreferences>,
) {
  const current = await getAudioControlPreferences();
  const next = { ...current, ...updates };
  await updateMyPreferences({
    preferences: { audio_control: next },
  });
  return next;
}
