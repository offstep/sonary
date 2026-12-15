import { View, Text, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, CATALOG, Track, byId, useStore } from '../../src/core';
import { Screen, Cover, Row, s } from '../../src/ui';

const pick = (ids?: string[]) => (ids ?? []).map(byId).filter(Boolean) as Track[];

const Shelf = ({ title, tracks }: { title: string; tracks: Track[] }) => {
  const play = useStore(x => x.play);
  if (!tracks.length) return null;
  return (
    <View style={{ gap: 10 }}>
      <Text style={s.h2}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 13, paddingVertical: 5 }}>
        {tracks.map(t => (
          <Pressable key={t.id} onPress={() => play(t.id)} style={{ width: 132, gap: 7 }}>
            <Cover track={t} size={132} />
            <Text style={s.text} numberOfLines={1}>{t.title}</Text>
            <Text style={s.dim} numberOfLines={1}>{t.artist}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

function Feature({ icon, title, subtitle, onPress }: { icon: any; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 13 }]}>
      <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: '#ffffff25', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={23} color="#fff" />
      </View>
      <View style={{ flex: 1, gap: 3 }}><Text style={s.text}>{title}</Text><Text style={s.dim}>{subtitle}</Text></View>
      <Ionicons name="chevron-forward" size={18} color="#dce7e5" />
    </Pressable>
  );
}

export default function Home() {
  const recent = useStore(x => x.recent);
  const daily = CATALOG.daily ? byId(CATALOG.daily) : undefined;
  return (
    <Screen title="Bonsoir ! Ton rap français du jour">
      <Text style={s.dim}>Sélection 100 % rap français</Text>
      <Pressable style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 28 }]} onPress={() => router.push('/(tabs)/search')}>
        <Ionicons name="search" size={20} color="#fff" />
        <Text style={s.dim}>Titre, artiste ou album</Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="arrow-forward" size={17} color="#fff" />
      </Pressable>
      <Pressable onPress={() => router.push('/recognition')} style={{ alignSelf: 'center', width: 142, height: 142, borderRadius: 71, backgroundColor: '#d5e5e1', borderWidth: 10, borderColor: '#ffffff30', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 18, elevation: 9, marginVertical: 4 }}>
        <Ionicons name="pulse" size={54} color="#0d3335" />
      </Pressable>
      <Text style={[s.dim, { textAlign: 'center', marginTop: -4 }]}>Reconnaître une musique</Text>
      <Feature icon="compass-outline" title="Découvrir" subtitle="Explorer les nouveautés et tendances" onPress={() => router.push('/(tabs)/discover')} />
      <Feature icon="sparkles" title="Sonary AI" subtitle="Suggestions et mix personnalisés" onPress={() => router.push('/ai')} />
      {daily && (
        <View style={{ gap: 10 }}>
          <Text style={s.h2}>Le son du jour</Text>
          <Pressable onPress={() => useStore.getState().play(daily.id)} style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 13 }]}>
            <Cover track={daily} size={86} />
            <View style={{ flex: 1 }}><Text style={s.h2}>{daily.title}</Text><Text style={s.dim}>{daily.artist} · {daily.genre}</Text></View>
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="play" size={19} color="#0d3335" /></View>
          </Pressable>
        </View>
      )}
      <Shelf title="Récemment écoutés" tracks={recent.map(byId).filter(Boolean)} />
      <Shelf title="Albums recommandés" tracks={pick(CATALOG.recommended)} />
      <Feature icon="albums-outline" title="Studio" subtitle="Préparer un arrangement avec vos fichiers locaux" onPress={() => router.push('/studio')} />
      <Feature icon="game-controller-outline" title="PLAY · Blind Test & Beat Tap" subtitle="Jouer avec les morceaux de votre bibliothèque" onPress={() => router.push('/play')} />
      <Feature icon="disc-outline" title="DJ automatique" subtitle="Créer une file d’écoute personnalisée" onPress={() => router.push('/dj')} />
      <Feature icon="color-palette-outline" title="Ambiances musicales" subtitle="Écouter selon votre humeur" onPress={() => router.push('/mood')} />
      <Feature icon="download-outline" title="Mes téléchargements" subtitle="Retrouvez vos morceaux hors ligne" onPress={() => router.push('/downloads')} />
      <Text style={s.h2}>Tendances</Text>
      {pick(CATALOG.trending).map(t => <Row key={t.id} track={t} />)}
      {CATALOG.tracks.length === 0 && <View style={s.card}><Text style={s.text}>Votre bibliothèque est vide</Text><Text style={s.dim}>Importez des fichiers audio depuis votre téléphone pour commencer à écouter.</Text></View>}
    </Screen>
  );
}
