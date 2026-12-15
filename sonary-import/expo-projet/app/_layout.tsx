import { useEffect } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { C, useStore } from '../src/core';
import { Menu } from '../src/ui';

function Splash({ error }: { error: boolean }) {
  return (
    <LinearGradient colors={['#6b8785', '#24494b', '#0d2e30']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Text style={{ color: C.text, fontSize: 30, fontWeight: '700', letterSpacing: 10 }}>SONARY</Text>
      <Text style={{ color: C.dim }}>Le rap français, rien que lui</Text>
      {error ? (
        <Pressable accessibilityRole="button" onPress={() => useStore.getState().init()} style={{ padding: 14 }}><Text style={{ color: C.red }}>Catalogue indisponible. Touchez pour réessayer.</Text></Pressable>
      ) : <ActivityIndicator color="#fff" />}
    </LinearGradient>
  );
}

export default function Root() {
  const { ready, initError } = useStore();
  useEffect(() => {
    useStore.getState().init();
    const i = setInterval(() => useStore.getState().tick(), 1000);
    return () => clearInterval(i);
  }, []);
  if (!ready) return <Splash error={initError} />;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="player" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="control" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
      <Menu />
    </View>
  );
}
