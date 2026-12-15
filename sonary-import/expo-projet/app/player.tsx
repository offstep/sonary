import { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { router } from 'expo-router';
import { C, byId, fmt, useStore } from '../src/core';
import { Screen, Cover, Bar, Icon, Row, s } from '../src/ui';

export default function Player() {
  const st = useStore();
  const t = st.current ? byId(st.current) : undefined;
  const scale = useRef(new Animated.Value(1)).current;
  const duration = st.duration || t?.duration || 0;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([1.05, 1].map(toValue => Animated.timing(scale, { toValue, duration: 1600, useNativeDriver: true }))));
    if (st.playing) a.start();
    return () => a.stop();
  }, [st.playing, scale]);
  if (!t) return <Screen title="En lecture" back><Text style={s.dim}>Aucun morceau disponible. Importez des fichiers audio dans votre bibliothèque.</Text></Screen>;
  const fav = st.favorites.includes(t.id);
  return (
    <Screen title="En lecture" back>
      <Animated.View style={{ alignSelf: 'center', marginVertical: 12, transform: [{ scale }] }}><Cover track={t} size={270} /></Animated.View>
      <View style={s.row}>
        <View style={{ flex: 1 }}><Text style={s.h2}>{t.title}</Text><Text style={s.dim}>{t.artist}</Text></View>
        <Icon name={fav ? 'heart' : 'heart-outline'} label="Favori" color={fav ? C.violet : C.text} onPress={() => st.toggle('favorites', t.id)} />
        {t.downloadable && !t.local && <Icon name="download-outline" label="Télécharger" onPress={() => st.download(t.id)} />}
      </View>
      {st.playbackError && <Text style={s.dim}>Source audio indisponible. Importez ce morceau depuis votre téléphone pour l’écouter.</Text>}
      <Bar value={duration > 0 ? Math.max(0, Math.min(1, st.position / duration)) : 0} onSeek={v => duration > 0 && st.seek(v * duration)} />
      <View style={[s.row, { justifyContent: 'space-between' }]}><Text style={s.dim}>{fmt(st.position)}</Text><Text style={s.dim}>-{fmt(Math.max(0, duration - st.position))}</Text></View>
      <View style={[s.row, { justifyContent: 'space-around' }]}>
        <Icon name="shuffle" label="Aléatoire" color={st.shuffle ? C.violet : C.dim} onPress={() => st.set({ shuffle: !st.shuffle })} />
        <Icon name="play-skip-back" label="Précédent" size={30} onPress={() => st.skip(-1)} />
        <Icon name={st.playing ? 'pause-circle' : 'play-circle'} label="Lecture ou pause" size={72} color={C.violet} onPress={() => st.set({ playing: !st.playing })} />
        <Icon name="play-skip-forward" label="Suivant" size={30} onPress={() => st.skip(1)} />
        <Icon name="repeat" label="Répéter" color={st.repeat ? C.violet : C.dim} onPress={() => st.set({ repeat: !st.repeat })} />
      </View>
      <View style={[s.row, { justifyContent: 'center', gap: 24 }]}>
        <Icon name="text" label="Paroles" onPress={() => router.push('/lyrics')} />
        <Icon name="options" label="Centre de contrôle" onPress={() => router.push('/control')} />
      </View>
      <Text style={s.dim}>Volume</Text>
      <Bar value={st.volume} onSeek={volume => st.set({ volume })} />
      <Text style={s.h2}>File d’attente</Text>
      {st.queue.filter(id => id !== t.id).map(id => <Row key={id} track={byId(id)} />)}
    </Screen>
  );
}
