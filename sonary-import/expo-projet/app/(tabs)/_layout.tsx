import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../src/core';

const tabs = [['index', 'Home', 'home'], ['search', 'Search', 'search'], ['discover', 'Discover', 'compass'], ['library', 'Library', 'library'], ['profile', 'Profile', 'person']] as const;

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: C.bg, borderTopColor: C.line }, tabBarActiveTintColor: '#fff', tabBarInactiveTintColor: '#b9cfcb' }}>
      {tabs.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color} size={size} /> }} />)}
    </Tabs>
  );
}
