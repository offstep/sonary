import { Text, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, s } from '../src/ui';

function Mode({ icon, title, detail, onPress }: { icon: any; title: string; detail: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
    <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: '#ffffff25', alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={27} color="#fff" /></View>
    <View style={{ flex: 1, gap: 3 }}><Text style={s.text}>{title}</Text><Text style={s.dim}>{detail}</Text></View>
    <Ionicons name="chevron-forward" size={19} color="#fff" />
  </Pressable>;
}

export default function PlayHub() {
  return <Screen title="PLAY" back>
    <Text style={s.dim}>Des mini-jeux musicaux pour tester votre oreille et votre sens du rythme.</Text>
    <Mode icon="headset" title="Blind Test" detail="5 manches · devinez le morceau grâce aux indices" onPress={() => router.push('/blind-test')} />
    <Mode icon="musical-notes" title="Beat Tap" detail="Suivez le tempo et marquez des points" onPress={() => router.push('/beat-tap')} />
  </Screen>;
}
