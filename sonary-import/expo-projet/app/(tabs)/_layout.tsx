import { Tabs, router } from 'expo-router';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const tabs = [['index', 'Accueil', 'home-outline'], ['search', 'Recherche', 'search-outline'], ['library', 'Bibliothèque', 'library-outline'], ['profile', 'Profil', 'person-outline']] as const;

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state, navigation }) => (
      <View style={{ marginHorizontal: 13, marginBottom: 10, marginTop: 2, paddingHorizontal: 5, minHeight: 68, borderRadius: 30, borderWidth: 1, borderColor: '#ffffff55', backgroundColor: '#123536', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16, elevation: 10 }}>
        {state.routes.map((route, index) => {
          const item = tabs.find(t => t[0] === route.name);
          if (!item) return null;
          const focused = state.index === index;
          return (
            <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} accessibilityRole="button" accessibilityState={focused ? { selected: true } : {}} style={{ flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 22, backgroundColor: focused ? '#ffffff20' : 'transparent' }}>
              <Ionicons name={item[2]} size={21} color={focused ? '#fff' : '#b9cfcb'} />
              <Text style={{ color: focused ? '#fff' : '#b9cfcb', fontSize: 9, fontWeight: focused ? '700' : '500' }}>{item[1]}</Text>
              {focused && <View style={{ width: 15, height: 3, borderRadius: 2, backgroundColor: '#fff' }} />}
            </Pressable>
          );
        })}
        <Pressable onPress={() => router.push('/player')} accessibilityRole="button" accessibilityLabel="Ouvrir le lecteur" style={{ position: 'absolute', alignSelf: 'center', top: -30, left: '50%', marginLeft: -34, width: 68, height: 68, borderRadius: 34, borderWidth: 4, borderColor: '#123536', backgroundColor: '#d5e5e1', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, elevation: 12 }}>
          <Ionicons name="play" size={27} color="#0d3335" />
        </Pressable>
      </View>
    )}}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="search" options={{ title: 'Recherche' }} />
      <Tabs.Screen name="discover" options={{ title: 'Découvrir', href: null }} />
      <Tabs.Screen name="library" options={{ title: 'Bibliothèque' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
