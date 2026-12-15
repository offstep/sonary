import { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { TRACKS, useStore } from '../src/core';
import { Screen, Row, Chips, s } from '../src/ui';

const moods: Record<string, string[]> = {
  'Énergique': ['Drill', 'Trap'], 'Posé': ['Cloud', 'Mélodique'], 'Classique': ['Boom bap'], 'Tout doux': ['Cloud', 'Mélodique'],
};

export default function Moods() {
  const [mood, setMood] = useState('Énergique');
  const tracks = useMemo(() => TRACKS.filter(t => moods[mood]?.includes(t.genre) || mood === 'Tous'), [mood]);
  const { play, set } = useStore();
  const start = () => { if (!tracks.length) return; set({ queue: tracks.map(t => t.id) }); play(tracks[0].id); };
  return (
    <Screen title="Ambiances" back>
      <Text style={s.dim}>Choisissez une ambiance pour filtrer votre bibliothèque.</Text>
      <Chips items={['Énergique', 'Posé', 'Classique', 'Tout doux', 'Tous']} value={mood} onChange={setMood} />
      {tracks.length ? tracks.map(t => <Row key={t.id} track={t} />) : <Text style={s.dim}>Aucun morceau de cette ambiance dans votre bibliothèque.</Text>}
      <Text onPress={start} style={[s.text, { textAlign: 'center', padding: 15, backgroundColor: '#ffffff24', borderRadius: 22 }]}>Lancer cette ambiance</Text>
    </Screen>
  );
}
