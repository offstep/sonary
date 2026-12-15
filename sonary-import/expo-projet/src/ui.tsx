import { ReactNode, useRef } from 'react';
import { View, Text, Pressable, ScrollView, Modal, StyleSheet, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, Track, byId, fmt, useStore } from './core';

export const s = StyleSheet.create({
  h1: { color: '#fff', fontSize: 26, fontWeight: '700', letterSpacing: -0.7 },
  h2: { color: '#fff', fontSize: 18, fontWeight: '600', marginTop: 10 },
  text: { color: '#fff', fontSize: 14, fontWeight: '600' },
  dim: { color: '#dce7e5', fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  card: { backgroundColor: '#ffffff20', borderColor: '#ffffff45', borderWidth: 1, borderRadius: 24, padding: 14, shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 5 },
  chip: { backgroundColor: '#ffffff20', borderColor: '#ffffff45', borderWidth: 1, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 10 },
});

export const Icon = ({ name, label, onPress, color = '#fff', size = 22 }: { name: any; label: string; onPress: () => void; color?: string; size?: number }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
    <Ionicons name={name} size={size} color={color} />
  </Pressable>
);

export const Cover = ({ track, size, circular = false }: { track: Track; size: number; circular?: boolean }) => (
  <LinearGradient colors={track.colors} style={{ width: size, height: size, borderRadius: circular ? size / 2 : size * 0.16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#ffffff45', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 5, height: 8 }, elevation: 6 }}>
    <View style={{ width: size * 0.56, height: size * 0.56, borderRadius: size, borderWidth: Math.max(1, size * 0.012), borderColor: '#ffffff80', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.15, height: size * 0.15, borderRadius: size, backgroundColor: '#ffffffdd' }} />
    </View>
  </LinearGradient>
);

export function Row({ track }: { track: Track }) {
  const { play, set, downloads } = useStore();
  return (
    <View style={[s.row, { paddingVertical: 4 }]}>
      <Pressable style={[s.row, { flex: 1 }]} onPress={() => play(track.id)}>
        <Cover track={track} size={54} />
        <View style={{ flex: 1 }}>
          <Text style={s.text} numberOfLines={1}>{track.title}</Text>
          <Text style={s.dim} numberOfLines={1}>{track.artist} · {fmt(track.duration)}</Text>
          <Text style={{ color: '#c5e8df', fontSize: 10 }}>{track.local ? 'Fichier local' : downloads[track.id]?.progress === 1 ? 'Téléchargé' : track.sourceAvailable ? 'Source audio configurée' : 'Source audio à configurer'}</Text>
        </View>
      </Pressable>
      <Icon name="ellipsis-horizontal" label={`Actions pour ${track.title}`} onPress={() => set({ menu: track.id })} />
    </View>
  );
}

export const Chips = ({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingVertical: 3 }}>
    {items.map(i => (
      <Pressable key={i} onPress={() => onChange(i)} style={[s.chip, value === i && { backgroundColor: '#f4faf8', borderColor: '#fff' }]}>
        <Text style={{ color: value === i ? '#153c3b' : '#fff', fontSize: 12, fontWeight: '600' }}>{i}</Text>
      </Pressable>
    ))}
  </ScrollView>
);

export const Bar = ({ value, onSeek }: { value: number; onSeek?: (v: number) => void }) => {
  const width = useRef(1);
  return (
    <Pressable disabled={!onSeek} onLayout={e => (width.current = e.nativeEvent.layout.width)} onPress={e => onSeek?.(Math.max(0, Math.min(1, e.nativeEvent.locationX / width.current)))} style={{ paddingVertical: onSeek ? 12 : 4 }}>
      <View pointerEvents="none" style={{ height: 4, borderRadius: 3, backgroundColor: '#ffffff45', overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: 4, borderRadius: 3, backgroundColor: '#fff' }} />
      </View>
    </Pressable>
  );
};

function Mini() {
  const { current, playing, position, duration, set, skip } = useStore();
  const t = current ? byId(current) : undefined;
  if (!t) return null;
  return (
    <Pressable onPress={() => router.push('/player')} style={[s.card, { marginHorizontal: 12, marginTop: 4, marginBottom: 8, padding: 9, borderRadius: 20 }]}>
      <View style={s.row}>
        <Cover track={t} size={42} />
        <View style={{ flex: 1 }}><Text style={s.text} numberOfLines={1}>{t.title}</Text><Text style={s.dim}>{t.artist}</Text></View>
        <Icon name={playing ? 'pause' : 'play'} label="Lecture ou pause" onPress={() => set({ playing: !playing })} />
        <Icon name="play-skip-forward" label="Suivant" onPress={() => skip(1)} />
      </View>
      <Bar value={(duration || t.duration) > 0 ? Math.max(0, Math.min(1, position / (duration || t.duration))) : 0} />
    </Pressable>
  );
}

export const Screen = ({ title, back, children }: { title: string; back?: boolean; children: ReactNode }) => (
  <LinearGradient colors={['#6b8785', '#24494b', '#647f7d']} locations={[0, 0.48, 1]} style={{ flex: 1 }}>
    <SafeAreaView edges={back ? ['top', 'bottom'] : ['top']} style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 7, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#ffffff30', backgroundColor: '#1d4446d9' }}>
        {back ? <Icon name="chevron-back" label="Retour" onPress={() => router.back()} /> : (
          <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 5, elevation: 3 }}>
            <View style={{ width: 4, height: 12, borderRadius: 3, backgroundColor: '#0d3335' }} /><View style={{ width: 4, height: 23, borderRadius: 3, backgroundColor: '#0d3335' }} /><View style={{ width: 4, height: 12, borderRadius: 3, backgroundColor: '#0d3335' }} />
          </View>
        )}
        <View style={{ flex: 1, gap: 1 }}><Text style={{ color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 0.6 }}>SONARY</Text><Text style={{ color: '#dce7e5', fontSize: 10 }}>{title}</Text></View>
        <Icon name="options-outline" label="Contrôle audio" onPress={() => router.push('/control')} />
        {!back && <Icon name="person-circle-outline" label="Profil" onPress={() => router.push('/(tabs)/profile')} />}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 18, gap: 14 }}>
        <Text style={s.h1}>{title}</Text>
        {children}
      </ScrollView>
      <Mini />
    </SafeAreaView>
  </LinearGradient>
);

export function Menu() {
  const { menu, set, play, toggle, download, favorites, playlist } = useStore();
  if (!menu) return null;
  const t = byId(menu);
  if (!t) return null;
  const actions: [string, () => void][] = [
    ['Écouter', () => play(menu)],
    [favorites.includes(menu) ? 'Retirer des favoris' : 'Ajouter aux favoris', () => toggle('favorites', menu)],
    [playlist.includes(menu) ? 'Retirer de ma playlist' : 'Ajouter à ma playlist', () => toggle('playlist', menu)],
    ...(t.downloadable && !t.local ? [['Télécharger', () => download(menu)] as [string, () => void]] : []),
  ];
  return (
    <Modal transparent animationType="slide" onRequestClose={() => set({ menu: null })}>
      <Pressable style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#04181acc' }} onPress={() => set({ menu: null })}>
        <View style={[s.card, { paddingBottom: 34, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, backgroundColor: '#24494b' }]}>
          <Text style={s.h2}>{t.title}</Text>
          {actions.map(([label, run]) => (
            <Pressable key={label} style={{ paddingVertical: 14 }} onPress={() => { run(); set({ menu: null }); }}><Text style={s.text}>{label}</Text></Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}
