import { Tabs, router } from 'expo-router';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const tabs = [['index', 'Accueil', 'home-outline'], ['search', 'Chercher', 'search-outline'], ['discover', 'Découvrir', 'compass-outline'], ['library', 'Biblio', 'library-outline']] as const;

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state, navigation }) => (
      <View style={{ marginHorizontal: 13, marginBottom: 10, marginTop: 23, paddingHorizontal: 5, minHeight: 68, borderRadius: 30, borderWidth: 1, borderColor: '#ffffff55', backgroundColor: '#123536', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16, elevation: 10 }}>
        {tabs.slice(0, 2).map(([name, title, icon]) => {
          const index = state.routes.findIndex(r => r.name === name);
          const focused = state.routes[state.index]?.name === name;
          return <Pressable key={name} onPress={() => navigation.navigate(name)} accessibilityRole="button" accessibilityState={focused ? { selected: true } : {}} style={{ flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 22, backgroundColor: focused ? '#ffffff20' : 'transparent' }}>
            <Ionicons name={icon} size={21} color={focused ? '#fff' : '#b9cfcb'} /><Text style={{ color: focused ? '#fff' : '#b9cfcb', fontSize: 9, fontWeight: focused ? '700' : '500' }}>{title}</Text>{focused && <View style={{ width: 15, height: 3, borderRadius: 2, backgroundColor: '#fff' }} />}
          </Pressable>;
        })}
        <Pressable onPress={() => router.push('/recognition')} accessibilityRole="button" accessibilityLabel="Reconnaître une musique" style={{ width: 68, height: 68, borderRadius: 34, marginTop: -38, borderWidth: 4, borderColor: '#123536', backgroundColor: '#d5e5e1', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, elevation: 12 }}>
          <Ionicons name="pulse" size={29} color="#0d3335" />
        </Pressable>
        {tabs.slice(2).map(([name, title, icon]) => {
          const focused = state.routes[state.index]?.name === name;
          return <Pressable key={name} onPress={() => navigation.navigate(name)} accessibilityRole="button" accessibilityState={focused ? { selected: true } : {}} style={{ flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 22, backgroundColor: focused ? '#ffffff20' : 'transparent' }}>
            <Ionicons name={icon} size={21} color={focused ? '#fff' : '#b9cfcb'} /><Text style={{ color: focused ? '#fff' : '#b9cfcb', fontSize: 9, fontWeight: focused ? '700' : '500' }}>{title}</Text>{focused && <View style={{ width: 15, height: 3, borderRadius: 2, backgroundColor: '#fff' }} />}
          </Pressable>;
        })}
      </View>
    )}}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="search" options={{ title: 'Recherche' }} />
      <Tabs.Screen name="discover" options={{ title: 'Découvrir' }} />
      <Tabs.Screen name="library" options={{ title: 'Bibliothèque' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', href: null }} />
    </Tabs>
  );
}
