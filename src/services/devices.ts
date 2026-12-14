import { supabase } from '../lib/supabase';

export type SonaryRegisteredDevice = {
  id: string;
  user_id: string;
  device_name: string | null;
  platform: 'ios' | 'android' | 'web' | string;
  last_seen_at: string | null;
  created_at: string;
};

async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not authenticated');
  return data.user.id;
}

/**
 * Register one SONARY app installation. deviceId must be a stable UUID
 * generated and stored locally by the app; it is not a Bluetooth accessory ID.
 */
export async function registerSonaryDevice(input: {
  deviceId: string;
  deviceName: string;
  platform: 'ios' | 'android' | 'web';
}) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('registered_devices')
    .upsert({
      id: input.deviceId,
      user_id: userId,
      device_name: input.deviceName.trim().slice(0, 80) || null,
      platform: input.platform,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: 'id' })
    .select('id,user_id,device_name,platform,last_seen_at,created_at')
    .single();
  if (error) throw error;
  return data as SonaryRegisteredDevice;
}

export async function heartbeatSonaryDevice(deviceId: string) {
  const userId = await requireUserId();
  const { error } = await supabase
    .from('registered_devices')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', deviceId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function getMyDevices() {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('registered_devices')
    .select('id,user_id,device_name,platform,last_seen_at,created_at')
    .eq('user_id', userId)
    .order('last_seen_at', { ascending: false, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as SonaryRegisteredDevice[];
}

export async function removeSonaryDevice(deviceId: string) {
  const userId = await requireUserId();
  const { error } = await supabase
    .from('registered_devices')
    .delete()
    .eq('id', deviceId)
    .eq('user_id', userId);
  if (error) throw error;
}
