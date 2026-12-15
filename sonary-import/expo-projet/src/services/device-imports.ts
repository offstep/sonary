import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import type { ApiTrack } from './api';

const DIRECTORY = `${FileSystem.documentDirectory}sonary-imports/`;
const INDEX = `${DIRECTORY}index.json`;
const SUPPORTED = new Set(['mp3', 'm4a', 'aac', 'wav', 'ogg', 'opus']);

export type ImportedTrack = ApiTrack & { local: true; localUri: string; fileName: string };

async function ensureDirectory() {
  const info = await FileSystem.getInfoAsync(DIRECTORY);
  if (!info.exists) await FileSystem.makeDirectoryAsync(DIRECTORY, { intermediates: true });
}

export async function getImportedTracks(): Promise<ImportedTrack[]> {
  try {
    const info = await FileSystem.getInfoAsync(INDEX);
    if (!info.exists) return [];
    const parsed = JSON.parse(await FileSystem.readAsStringAsync(INDEX)) as ImportedTrack[];
    const valid: ImportedTrack[] = [];
    for (const track of parsed) {
      const file = await FileSystem.getInfoAsync(track.localUri);
      if (file.exists) valid.push(track);
    }
    return valid;
  } catch { return []; }
}

async function saveIndex(tracks: ImportedTrack[]) {
  await ensureDirectory();
  await FileSystem.writeAsStringAsync(INDEX, JSON.stringify(tracks));
}

export async function importAudioFromDevice(): Promise<{ tracks: ImportedTrack[]; cancelled: boolean; skipped: string[] }> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'audio/*', multiple: true, copyToCacheDirectory: true });
  if (result.canceled) return { tracks: [], cancelled: true, skipped: [] };
  await ensureDirectory();
  const existing = await getImportedTracks();
  const added: ImportedTrack[] = [];
  const skipped: string[] = [];

  for (const asset of result.assets) {
    const originalName = asset.name || 'Musique importée';
    const extension = originalName.split('.').pop()?.toLowerCase() ?? '';
    if (!SUPPORTED.has(extension)) { skipped.push(originalName); continue; }
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const destination = `${DIRECTORY}${Date.now()}-${added.length}-${safeName}`;
    try {
      await FileSystem.copyAsync({ from: asset.uri, to: destination });
      const title = originalName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Musique importée';
      added.push({
        id: `local:${Date.now()}:${added.length}`, title, artist: 'Artiste inconnu', album: 'Importations',
        genre: 'Non classé', duration: 0, downloadable: false, local: true, localUri: destination, fileName: originalName,
      });
    } catch { skipped.push(originalName); }
  }
  await saveIndex([...added, ...existing]);
  return { tracks: added, cancelled: false, skipped };
}
