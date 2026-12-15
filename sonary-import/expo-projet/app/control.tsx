import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { C, byId, fmt, useStore } from '../src/core';
import { Screen, Bar, Icon, Cover, s } from '../src/ui';

export default function Control() {
  const st = useStore();
  const t = st.current ? byId(st.current) : undefined;
  const duration = st.duration || t?.duration || 0;
  return (
    <Screen title="Contrôle audio" back>
      <Text style={s.dim}>La sortie audio (haut-parleur, casque ou Bluetooth) est gérée directement par Android.</Text>
      {t ? (
        <View style={s.card}>
          <View style={s.row}>
            <Cover track={t} size={58} />
            <View style={{ flex: 1 }}>
              <Text style={s.text} numberOfLines={1}>{t.title}</Text>
              <Text style={s.dim}>{t.artist}</Text>
              <Text style={[s.dim, { color: st.real ? C.blue : C.red }]}>{st.real ? 'Lecture audio active' : st.playbackError ? 'Source audio indisponible' : 'Préparation de la lecture'}</Text>
            </View>
          </View>
          <Bar value={duration > 0 ? Math.max(0, Math.min(1, st.position / duration)) : 0} onSeek={v => duration > 0 && st.seek(v * duration)} />
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <Text style={s.dim}>{fmt(st.position)}</Text>
            <Text style={s.dim}>-{fmt(Math.max(0, duration - st.position))}</Text>
          </View>
          <View style={[s.row, { justifyContent: 'center', gap: 28 }]}>
            <Icon name="play-skip-back" label="Précédent" onPress={() => st.skip(-1)} />
            <Icon name={st.playing ? 'pause-circle' : 'play-circle'} label="Lecture ou pause" size={58} color={C.violet} onPress={() => st.set({ playing: !st.playing })} />
            <Icon name="play-skip-forward" label="Suivant" onPress={() => st.skip(1)} />
          </View>
        </View>
      ) : <Text style={s.dim}>Aucun morceau sélectionné. Importez des fichiers audio dans votre bibliothèque.</Text>}
      <Text style={s.h2}>Volume</Text>
      <Bar value={st.volume} onSeek={volume => st.set({ volume })} />
      <Pressable onPress={() => router.push('/lock')} style={s.card}><Text style={s.text}>Aperçu écran verrouillé</Text><Text style={s.dim}>Prévisualiser les commandes de lecture</Text></Pressable>
      <View style={[s.row, { justifyContent: 'space-around' }]}>
        <Icon name="shuffle" label="Aléatoire" color={st.shuffle ? C.violet : C.dim} onPress={() => st.set({ shuffle: !st.shuffle })} />
        <Icon name="repeat" label="Répéter ce morceau" color={st.repeat ? C.violet : C.dim} onPress={() => st.set({ repeat: !st.repeat })} />
        <Icon name="text" label="Paroles" onPress={() => router.push('/lyrics')} />
      </View>
    </Screen>
  );
}
