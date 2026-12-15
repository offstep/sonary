import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { byId, useStore } from '../src/core';
import { Screen, Cover, Icon, s } from '../src/ui';

export default function LockPreview() {
  const st = useStore();
  const t = st.current ? byId(st.current) : undefined;
  if (!t) return <Screen title="Écran verrouillé" back><Text style={s.dim}>Lancez un morceau pour afficher l’aperçu.</Text></Screen>;
  return <Screen title="Aperçu écran verrouillé" back>
    <View style={{ flex: 1, minHeight: 560, justifyContent: 'flex-end', gap: 16, padding: 18, borderRadius: 30, borderWidth: 1, borderColor: '#ffffff50', backgroundColor: '#102e30aa' }}>
      <Text style={{ color: '#fff', textAlign: 'center', fontSize: 13 }}>SONARY · Lecture en cours</Text>
      <Cover track={t} size={270} />
      <View style={{ alignItems: 'center', gap: 4 }}><Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>{t.title}</Text><Text style={s.dim}>{t.artist} · {t.album}</Text></View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
        <Icon name="play-skip-back" label="Précédent" onPress={() => st.skip(-1)} />
        <Icon name={st.playing ? 'pause-circle' : 'play-circle'} label="Lecture ou pause" size={58} onPress={() => st.set({ playing: !st.playing })} />
        <Icon name="play-skip-forward" label="Suivant" onPress={() => st.skip(1)} />
      </View>
      <Text style={[s.dim, { textAlign: 'center' }]}>Aperçu visuel uniquement — les commandes système Android dépendent de l’intégration Media Session.</Text>
    </View>
  </Screen>;
}
