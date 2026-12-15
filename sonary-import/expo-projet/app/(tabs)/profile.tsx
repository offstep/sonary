import { useState } from 'react';
import { View, Text, Switch, Pressable, Linking } from 'react-native';
import { router } from 'expo-router';
import { C } from '../../src/core';
import { Screen, Chips, s } from '../../src/ui';

export default function Profile() {
  const [quality, setQuality] = useState('Haute');
  const [taste, setTaste] = useState('Drill');
  const [wifi, setWifi] = useState(true);
  const [gapless, setGapless] = useState(true);
  return (
    <Screen title="Profil">
      <View style={[s.card, s.row]}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.violet }} />
        <View style={{ flex: 1 }}>
          <Text style={s.text}>SONARY — mode personnel</Text>
          <Text style={s.dim}>Application privée, sans compte ni inscription.</Text>
        </View>
      </View>
      <Text style={s.h2}>Genre préféré</Text><Chips items={['Drill', 'Cloud', 'Boom bap', 'Trap', 'Mélodique']} value={taste} onChange={setTaste} />
      <Text style={s.h2}>Qualité audio</Text><Chips items={['Économie', 'Normale', 'Haute']} value={quality} onChange={setQuality} />
      {([['Télécharger en Wi-Fi uniquement', wifi, setWifi], ['Lecture sans blanc', gapless, setGapless]] as const).map(([label, v, set]) => (
        <View key={label} style={[s.card, s.row]}><Text style={[s.text, { flex: 1 }]}>{label}</Text><Switch value={v} onValueChange={set} trackColor={{ true: C.violet }} /></View>
      ))}
      <Text style={s.dim}>Mode sombre : toujours actif.</Text>
      <Pressable style={s.card} onPress={() => router.push('/downloads')}><Text style={s.text}>Stockage et téléchargements</Text></Pressable>
      <Pressable style={s.card} onPress={() => Linking.openSettings()}><Text style={s.text}>Autorisations audio</Text></Pressable>
    </Screen>
  );
}