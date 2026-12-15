import { View, Text, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, CATALOG, Track, byId, useStore } from '../../src/core';
import { Screen, Cover, Row, s } from '../../src/ui';

const pick = (ids?: string[]) => (ids ?? []).map(byId).filter(Boolean) as Track[];

const Shelf = ({ title, tracks }: { title: string; tracks: Track[] }) => {
  const play = useStore(x => x.play);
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
      {CATALOG.tracks.length === 0 && <Text style={s.dim}>Le catalogue SONARY est connecté, mais aucun morceau n’a encore été ajouté à la base. Les titres apparaîtront ici dès leur import.</Text>}
      <Pressable style={[s.card, s.row]} onPress={() => router.push('/search')}><Ionicons name="search" size={18} color={C.dim} /><Text style={s.dim}>Titre, artiste ou album</Text></Pressable>
      <Pressable accessibilityLabel="Reconnaître une musique" onPress={() => router.push('/recognition')} style={{ alignSelf: 'center', padding: 16, borderRadius: 90, borderWidth: 1, borderColor: C.line }}>
        <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="pulse" size={52} color="#0d3335" /></View>
      </Pressable>
      {daily && <Pressable style={[s.card, s.row]} onPress={() => useStore.getState().play(daily.id)}><Cover track={daily} size={64} /><View style={{ flex: 1 }}><Text style={s.dim}>Le son du jour</Text><Text style={s.h2}>{daily.title}</Text><Text style={s.dim}>{daily.artist}</Text></View></Pressable>}
      {recent.length > 0 && <Shelf title="Récemment écoutés" tracks={recent.map(byId)} />}
      <Shelf title="Albums recommandés" tracks={pick(CATALOG.recommended)} />
      <Pressable style={[s.card, s.row]} onPress={() => router.push('/downloads')}><Ionicons name="download-outline" size={22} color={C.blue} /><Text style={s.text}>Mes téléchargements</Text></Pressable>
      <Text style={s.h2}>Tendances</Text>
      {pick(CATALOG.trending).map(t => <Row key={t.id} track={t} />)}
    </Screen>
  );
}
