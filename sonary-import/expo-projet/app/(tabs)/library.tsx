import { useState } from 'react';
import { Text } from 'react-native';
import { TRACKS, Track, useStore } from '../../src/core';
import { Screen, Row, Chips, s } from '../../src/ui';

export default function Library() {
  const [view, setView] = useState('Toutes');
  const [sort, setSort] = useState('Ajout récent');
  const { favorites, playlist, downloads } = useStore();
  const keep = (t: Track) => view === 'Favoris' ? favorites.includes(t.id) : view === 'Ma playlist' ? playlist.includes(t.id)
    : view === 'Téléchargements' ? downloads[t.id]?.progress === 1 : view === 'Locales' ? t.local : view === 'En ligne' ? !t.local : true;
  const group = view === 'Artistes' ? 'artist' : view === 'Albums' ? 'album' : null;
  const key = group ?? (sort === 'Titre' ? 'title' : sort === 'Artiste' ? 'artist' : null);
  const list = TRACKS.filter(keep);
  if (key) list.sort((a, b) => a[key].localeCompare(b[key]));
  return (
    <Screen title="Bibliothèque">
      <Chips items={['Toutes', 'Locales', 'En ligne', 'Téléchargements', 'Artistes', 'Albums', 'Ma playlist', 'Favoris']} value={view} onChange={setView} />
      <Chips items={['Ajout récent', 'Titre', 'Artiste']} value={sort} onChange={setSort} />
      {list.length === 0 && <Text style={s.dim}>Rien ici pour l’instant. Ajoutez un morceau depuis son menu.</Text>}
      {list.flatMap((t, i) => [
        group && t[group] !== list[i - 1]?.[group] ? <Text key={'g' + t.id} style={s.h2}>{t[group]}</Text> : null,
        <Row key={t.id} track={t} />,
      ])}
    </Screen>
  );
}
