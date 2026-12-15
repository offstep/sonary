import { useMemo } from 'react';
import { Text, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TRACKS, useStore } from '../src/core';
import { Screen, Row, s } from '../src/ui';

export default function AutoDJ() {
  const { recent, play, set } = useStore();
  const mix = useMemo(() => {
    const seed = TRACKS.find(t => t.id === recent[0]) ?? TRACKS[0];
    return [...TRACKS].sort((a, b) => Number(b.genre === seed?.genre) - Number(a.genre === seed?.genre)).slice(0, 12);
  }, [recent.join('|')]);
  const launch = () => { if (!mix.length) return; set({ queue: mix.map(t => t.id), shuffle: false }); play(mix[0].id); };
  return (
    <Screen title="DJ automatique" back>
      <View style={[s.card, { alignItems: 'center', gap: 10, paddingVertical: 22 }]}>
        <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#ffffff24', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="disc" size={42} color="#fff" /></View>
        <Text style={s.h2}>Votre mix en continu</Text>
        <Text style={[s.dim, { textAlign: 'center' }]}>Une file d'écoute organisée à partir des morceaux disponibles et de vos écoutes récentes.</Text>
        <Pressable onPress={launch} style={{ backgroundColor: '#d5e5e1', borderRadius: 22, paddingHorizontal: 24, paddingVertical: 12 }}><Text style={{ color: '#0d3335', fontWeight: '700' }}>Démarrer le mix</Text></Pressable>
      </View>
      {mix.map(t => <Row key={t.id} track={t} />)}
      <Text style={s.dim}>Le mix automatique est local : pas encore de transition DJ, de BPM matching ni de mixage audio.</Text>
    </Screen>
  );
}
