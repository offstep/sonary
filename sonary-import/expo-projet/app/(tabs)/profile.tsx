import { View, Text, Pressable, Linking } from 'react-native';
import { router } from 'expo-router';
import { TRACKS, useStore } from '../../src/core';
import { Screen, s } from '../../src/ui';

export default function Profile() {
  const { favorites, playlist, history } = useStore();
  const localCount = TRACKS.filter(track => track.local).length;
  return (
    <Screen title="Profil">
      <View style={[s.card, s.row]}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#2f8f86', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>S</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.text}>SONARY — mode personnel</Text>
          <Text style={s.dim}>Sans compte ni inscription.</Text>
        </View>
      </View>
      <Text style={s.h2}>Ma bibliothèque</Text>
      <Text style={s.text}>{localCount} morceau(x) importé(s)</Text>
      <Text style={s.dim}>{favorites.length} favoris · {playlist.length} titres dans ma playlist · {history.length} écoutes récentes</Text>
      <Pressable style={s.card} onPress={() => router.push('/library')}><Text style={s.text}>Ouvrir ma bibliothèque</Text></Pressable>
      <Text style={s.h2}>Stockage et confidentialité</Text>
      <Text style={s.dim}>Les fichiers audio importés restent sur cet appareil. Les favoris, playlists et l’historique sont sauvegardés localement. Rien n’est envoyé automatiquement au catalogue en ligne.</Text>
      <Pressable style={s.card} onPress={() => Linking.openSettings()}><Text style={s.text}>Autorisations de l’application</Text></Pressable>
      <Text style={s.dim}>Version 0.1.0 · SONARY</Text>
    </Screen>
  );
}
