import { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TRACKS, byId, useStore } from '../src/core';
import { Screen, Cover, Row, s } from '../src/ui';

export default function SonaryAI() {
  const { recent, current, play, set } = useStore();
  const suggestions = useMemo(() => {
    const currentTrack = TRACKS.find(t => t.id === current);
    const recentTracks = recent.map(byId).filter(Boolean);
    const preferred = recentTracks[0]?.genre ?? currentTrack?.genre;
    const ranked = [...TRACKS].filter(t => t.id !== current).sort((a, b) => {
      const score = (t: typeof a) => (t.genre === preferred ? 3 : 0) + (recentTracks.some(r => r.artist === t.artist) ? 2 : 0) + (recentTracks.some(r => r.album === t.album) ? 1 : 0);
      return score(b) - score(a);
    });
    return ranked.slice(0, 8);
  }, [recent.join('|'), current]);
  const startMix = () => {
    if (!suggestions.length) return;
    set({ queue: suggestions.map(t => t.id) });
    play(suggestions[0].id);
  };
  return (
    <Screen title="Sonary AI" back>
      <View style={[s.card, { alignItems: 'center', gap: 10, paddingVertical: 24 }]}>
        <View style={{ width: 74, height: 74, borderRadius: 25, backgroundColor: '#ffffff25', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="sparkles" size={36} color="#fff" /></View>
        <Text style={s.h2}>Vos découvertes personnalisées</Text>
        <Text style={[s.dim, { textAlign: 'center' }]}>Suggestions calculées sur l'appareil à partir de votre écoute récente. Aucun compte requis.</Text>
        <Pressable onPress={startMix} disabled={!suggestions.length} style={{ backgroundColor: '#d5e5e1', borderRadius: 24, paddingHorizontal: 22, paddingVertical: 12, opacity: suggestions.length ? 1 : 0.5 }}>
          <Text style={{ color: '#0d3335', fontWeight: '700' }}>Lancer mon mix</Text>
        </Pressable>
      </View>
      {suggestions.length ? suggestions.map(t => <Row key={t.id} track={t} />) : <Text style={s.dim}>Ajoutez ou écoutez quelques morceaux pour recevoir des suggestions.</Text>}
      <Text style={[s.dim, { marginTop: 4 }]}>Note : il s'agit d'un moteur de recommandations local, pas encore d'un assistant IA connecté à un modèle distant.</Text>
    </Screen>
  );
}
