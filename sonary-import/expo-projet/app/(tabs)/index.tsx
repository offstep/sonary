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
    <>
      <Text style={s.h2}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
        {tracks.map(t => <Pressable key={t.id} onPress={() => play(t.id)} style={{ width: 130, gap: 6 }}><Cover track={t} size={130} /><Text style={s.text} numberOfLines={1}>{t.title}</Text><Text style={s.dim}>{t.artist}</Text></Pressable>)}
      </ScrollView>
    </>
  );
};

export default function Home() {
  const recent = useStore(x => x.recent);
  const daily = CATALOG.daily ? byId(CATALOG.daily) : undefined;
  return (
    <Screen title="Bonsoir">
      <Text style={s.dim}>100 % rap français</Text>
      {CATALOG.tracks.length === 0 && <Text style={s.dim}>Le catalogue en ligne est vide pour le moment. Importez vos fichiers audio depuis votre téléphone pour commencer à écouter.</Text>}
      <Pressable style={[s.card, s.row]} onPress={() => router.push('/search')}>
        <Ionicons name="search" size={18} color={C.dim} />
        <Text style={s.dim}>Titre, artiste ou album</Text>
      </Pressable>
      {daily && <Pressable style={[s.card, s.row]} onPress={() => useStore.getState().play(daily.id)}>
        <Cover track={daily} size={64} />
        <View style={{ flex: 1 }}>
          <Text style={s.dim}>Le son du jour</Text>
          <Text style={s.h2}>{daily.title}</Text>
          <Text style={s.dim}>{daily.artist}</Text>
        </View>
      </Pressable>}
      {recent.length > 0 && <Shelf title="Récemment écoutés" tracks={recent.map(byId).filter(Boolean)} />}
      <Shelf title="Albums recommandés" tracks={pick(CATALOG.recommended)} />
      <Text style={s.h2}>Tendances</Text>
      {pick(CATALOG.trending).map(t => <Row key={t.id} track={t} />)}
      {CATALOG.tracks.length === 0 && <Pressable style={s.card} onPress={() => router.push('/library')}>
        <Text style={s.text}>Importer des musiques</Text>
      </Pressable>}
    </Screen>
  );
}
