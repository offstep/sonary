import { useState } from 'react';
import { Alert, Text, Pressable, ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TRACKS, Track, useStore, CATALOG } from '../../src/core';
import { importAudioFromDevice } from '../../src/services/device-imports';
import { Screen, Row, Chips, s } from '../../src/ui';

export default function Library() {
  const [view, setView] = useState('Toutes');
  const [sort, setSort] = useState('Ajout récent');
  const [importing, setImporting] = useState(false);
  const { favorites, playlist, downloads } = useStore();
  const keep = (t: Track) => view === 'Favoris' ? favorites.includes(t.id) : view === 'Ma playlist' ? playlist.includes(t.id)
    : view === 'Téléchargements' ? downloads[t.id]?.progress === 1 : view === 'Locales' ? t.local : view === 'En ligne' ? !t.local : true;
  const group = view === 'Artistes' ? 'artist' : view === 'Albums' ? 'album' : null;
  const key = group ?? (sort === 'Titre' ? 'title' : sort === 'Artiste' ? 'artist' : null);
  const list = TRACKS.filter(keep);
  if (key) list.sort((a, b) => a[key].localeCompare(b[key]));

  const importMusic = async () => {
    setImporting(true);
    try {
      const result = await importAudioFromDevice();
      if (result.cancelled) return;
      if (result.tracks.length) {
        const fallbackColors: [string, string] = TRACKS[0]?.colors ?? ['#252525', '#454545'];
        const combined = [...result.tracks.map(t => ({ ...t, colors: fallbackColors })), ...TRACKS];
        TRACKS.splice(0, TRACKS.length, ...combined);
        CATALOG.tracks = TRACKS;
        useStore.getState().set({ queue: TRACKS.map(t => t.id) });
      }
      const messages = [];
      if (result.tracks.length) messages.push(`${result.tracks.length} morceau(x) ajouté(s) à votre bibliothèque privée.`);
      if (result.skipped.length) messages.push(`${result.skipped.length} fichier(s) ignoré(s) : format non pris en charge ou copie impossible.`);
      Alert.alert('Importation terminée', messages.join('\n') || 'Aucun fichier compatible trouvé.');
    } catch {
      Alert.alert('Importation impossible', 'SONARY n’a pas pu accéder aux fichiers sélectionnés. Réessayez.');
    } finally { setImporting(false); }
  };

  return (
    <Screen title="Bibliothèque">
      <Pressable onPress={importMusic} disabled={importing} style={[s.card, s.row, { justifyContent: 'center', backgroundColor: '#2f8f86' }]}>
        {importing ? <ActivityIndicator color="#fff" /> : <Ionicons name="cloud-upload-outline" size={21} color="#fff" />}
        <Text style={[s.text, { color: '#fff' }]}>{importing ? 'Importation…' : 'Importer des musiques depuis mon téléphone'}</Text>
      </Pressable>
      <Text style={s.dim}>Les fichiers importés restent sur cet appareil et ne sont pas envoyés au catalogue en ligne.</Text>
      <Chips items={['Toutes', 'Locales', 'En ligne', 'Téléchargements', 'Artistes', 'Albums', 'Ma playlist', 'Favoris']} value={view} onChange={setView} />
      <Chips items={['Ajout récent', 'Titre', 'Artiste']} value={sort} onChange={setSort} />
      {list.length === 0 && <Text style={s.dim}>Rien ici pour l’instant. Importez un morceau depuis votre téléphone.</Text>}
      {list.flatMap((t, i) => [
        group && t[group] !== list[i - 1]?.[group] ? <Text key={'g' + t.id} style={s.h2}>{t[group]}</Text> : null,
        <Row key={t.id} track={t} />,
      ])}
    </Screen>
  );
}
