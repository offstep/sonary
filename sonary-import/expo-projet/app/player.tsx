import { useEffect, useRef } from 'react';
import { View, Text, Animated, Pressable } from 'react-native';
import { router } from 'expo-router';
import { C, byId, fmt, useStore } from '../src/core';
import { Screen, Cover, Bar, Icon, Row, s } from '../src/ui';

export default function Player() {
  const st = useStore();
  const t = st.current ? byId(st.current) : undefined;
  const pulse = useRef(new Animated.Value(1)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const duration = st.duration || t?.duration || 0;

  useEffect(() => {
    const breathe = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.035, duration: 1700, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 1700, useNativeDriver: true }),
    ]));
    const spin = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 9000, useNativeDriver: true }));
    if (st.playing) { breathe.start(); spin.start(); }
    else { breathe.stop(); spin.stop(); }
    return () => { breathe.stop(); spin.stop(); };
  }, [st.playing, pulse, rotation]);

  if (!t) return <Screen title="En lecture" back><Text style={s.dim}>Aucun morceau disponible. Importez des fichiers audio dans votre bibliothèque.</Text></Screen>;

  const fav = st.favorites.includes(t.id);
  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Screen title="En lecture" back>
      <View style={{ height: 300, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
        <Animated.View style={{ width: 244, height: 244, transform: [{ scale: pulse }], position: 'relative' }}>
          <View style={{ position: 'absolute', top: 0, left: 0, width: 208, height: 208, borderRadius: 28, transform: [{ perspective: 800 }, { rotateY: '15deg' }, { rotateX: '5deg' }], overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 }}>
            <Cover track={t} size={208} />
          </View>
          <Animated.View style={{ position: 'absolute', top: 10, right: -20, width: 206, height: 206, borderRadius: 103, backgroundColor: '#111', borderWidth: 2, borderColor: '#ffffff40', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: spin }], shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, elevation: 9 }}>
            <View style={{ width: 176, height: 176, borderRadius: 88, borderWidth: 1, borderColor: '#ffffff40', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 146, height: 146, borderRadius: 73, borderWidth: 1, borderColor: '#ffffff35', alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 116, height: 116, borderRadius: 58, borderWidth: 1, borderColor: '#ffffff30', alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: '#b8d4cd', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: '#153c3b' }} />
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      </View>
      <View style={s.row}>
        <View style={{ flex: 1 }}><Text style={s.h2}>{t.title}</Text><Text style={s.dim}>{t.artist} · {t.album}</Text></View>
        <Icon name={fav ? 'heart' : 'heart-outline'} label="Favori" color={fav ? '#fff' : C.text} onPress={() => st.toggle('favorites', t.id)} />
        {t.downloadable && !t.local && <Icon name="download-outline" label="Télécharger" onPress={() => st.download(t.id)} />}
      </View>
      {st.playbackError && <View style={s.card}><Text style={s.dim}>Source audio indisponible. Importez ce morceau depuis votre téléphone pour l’écouter.</Text></View>}
      <Bar value={duration > 0 ? Math.max(0, Math.min(1, st.position / duration)) : 0} onSeek={v => duration > 0 && st.seek(v * duration)} />
      <View style={[s.row, { justifyContent: 'space-between', marginTop: -12 }]}><Text style={s.dim}>{fmt(st.position)}</Text><Text style={s.dim}>-{fmt(Math.max(0, duration - st.position))}</Text></View>
      <View style={[s.row, { justifyContent: 'space-around', marginVertical: 4 }]}>
        <Icon name="shuffle" label="Aléatoire" color={st.shuffle ? '#fff' : '#dce7e5'} onPress={() => st.set({ shuffle: !st.shuffle })} />
        <Icon name="play-skip-back" label="Précédent" size={28} onPress={() => st.skip(-1)} />
        <Pressable onPress={() => st.set({ playing: !st.playing })} style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#d5e5e1', alignItems: 'center', justifyContent: 'center', borderWidth: 7, borderColor: '#ffffff35', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}>
          <Icon name={st.playing ? 'pause' : 'play'} label="Lecture ou pause" color="#0d3335" size={34} onPress={() => st.set({ playing: !st.playing })} />
        </Pressable>
        <Icon name="play-skip-forward" label="Suivant" size={28} onPress={() => st.skip(1)} />
        <Icon name="repeat" label="Répéter" color={st.repeat ? '#fff' : '#dce7e5'} onPress={() => st.set({ repeat: !st.repeat })} />
      </View>
      <View style={[s.row, { justifyContent: 'center', gap: 26 }]}>
        <Icon name="text" label="Paroles et karaoké" onPress={() => router.push('/lyrics')} />
        <Icon name="options" label="Ouvrir le centre de contrôle" onPress={() => router.push('/control')} />
      </View>
      <Text style={s.dim}>Volume</Text>
      <Bar value={st.volume} onSeek={volume => st.set({ volume })} />
      <Text style={s.h2}>File d’attente</Text>
      {st.queue.filter(id => id !== t.id).map(id => <Row key={id} track={byId(id)} />)}
    </Screen>
  );
}
