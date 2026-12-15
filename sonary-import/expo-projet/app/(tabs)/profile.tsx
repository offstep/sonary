import { Text, Pressable, Linking } from 'react-native';
import { router } from 'expo-router';
import { TRACKS, useStore, C } from '../../src/core';
import { Screen, s } from '../../src/ui';

export default function Profile() {
  const { favorites, playlist, history, queue } = useStore();
  const localCount = TRACKS.filter(track => track.local).length;
  return (
    <Screen title="Profil">
      <ViewPlaceholder />
      <ViewPlaceholder />
      <ViewPlaceholder />
      <Text style={s.h2}>Mode personnel</Text>
      <Text style={s.dim}>SONARY fonctionne sans compte. Les musiques importées restent sur cet appareil. Les favoris, playlists et l’historique sont sauvegardés localement.</Text>
      <ViewPlaceholder />
      <Text style={s.h2}>Ma bibliothèque</Text>
      <Text style={s.text}>{localCount} morceau(x) importé(s)</Text>
      <Text style={s.dim}>{favorites.length} favoris · {playlist.length} titres dans ma playlist · {history.length} écoutes récentes</Text>
      <Pressable style={s.card} onPress={() => router.push('/library')}><Text style={s.text}>Ouvrir ma bibliothèque</Text></Pressable>
      <Pressable style={s.card} onPress={() => Linking.openSettings()}><Text style={s.text}>Autorisations de l’application</Text></Pressable>
      <Text style={s.dim}>Version 0.1.0 · SONARY</Text>
    </Screen>
  );
}

function ViewPlaceholder() {
  return null;
}
