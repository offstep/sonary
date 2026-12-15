import { ReactNode, useRef } from 'react';
import { View, Text, Pressable, ScrollView, Modal, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, Track, byId, fmt, useStore } from './core';

export const s = StyleSheet.create({
  h1: { color: C.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
  h2: { color: C.text, fontSize: 18, fontWeight: '700', marginTop: 12 },
  text: { color: C.text, fontSize: 15, fontWeight: '600' },
  dim: { color: C.dim, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 14 },
});

export const Icon = ({ name, label, onPress, color = C.text, size = 22 }: { name: any; label: string; onPress: () => void; color?: string; size?: number }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
    <Ionicons name={name} size={size} color={color} />
  </Pressable>
);

export const Cover = ({ track, size }: { track: Track; size: number }) => (
  <LinearGradient colors={track.colors} style={{ width: size, height: size, borderRadius: size / 6, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{ width: size * 0.55, height: size * 0.55, borderRadius: size, borderWidth: 1, borderColor: '#ffffff55', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.16, height: size * 0.16, borderRadius: size, backgroundColor: '#ffffffcc' }} />
    </View>
  </LinearGradient>
);

export function Row({ track }: { track: Track }) {
  const { play, set, downloads } = useStore();
  return (
    <Pressable style={s.row} onPress={() => play(track.id)}>
      <Cover track={track} size={52} />
      <View style={{ flex: 1 }}>
        <Text style={s.text} numberOfLines={1}>{track.title}</Text>
        <Text style={s.dim}>{track.artist}, {fmt(track.duration)}</Text>
        <Text style={[s.dim, { fontSize: 11, color: C.blue }]}>{track.local ? 'Fichier local' : downloads[track.id]?.progress === 1 ? 'Téléchargé' : track.sourceAvailable ? 'Source audio configurée' : 'Source audio à configurer'}</Text>
      </View>
      <Icon name="ellipsis-horizontal" label={`Actions pour ${track.title}`} onPress={() => set({ menu: track.id })} />
    </Pressable>
  );
}

export const Chips = ({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
    {items.map(i => (
      <Pressable key={i} onPress={() => onChange(i)} style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: value === i ? C.violet : C.card }}>
        <Text style={{ color: C.text }}>{i}</Text>
      </Pressable>
    ))}
  </ScrollView>
);

export const Bar = ({ value, onSeek }: { value: number; onSeek?: (v: number) => void }) => {
  let width = 1;
  return (
    <Pressable disabled={!onSeek} onLayout={e => (width = e.nativeEvent.layout.width)} onPress={e => onSeek?.(Math.max(0, Math.min(1, e.nativeEvent.locationX / width)))} style={{ paddingVertical: onSeek ? 12 : 4 }}>
      <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: C.line }}>
        <View style={{ width: `${value * 100}%`, height: 4, borderRadius: 2, backgroundColor: C.violet }} />
      </View>
    </Pressable>
  );
};

function Mini() {
  const { current, playing, position, duration, set, skip } = useStore();
  const t = current ? byId(current) : undefined;
  if (!t) return null;
  return (
    <Pressable onPress={() => router.push('/player')} style={[s.card, { margin: 10, padding: 8 }]}>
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
  <LinearGradient colors={['#6b8785', '#24494b', '#0d2e30']} style={{ flex: 1 }}><SafeAreaView edges={back ? ['top', 'bottom'] : ['top']} style={{ flex: 1 }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, gap: 14 }}>
      {back && <Icon name="chevron-back" label="Retour" onPress={() => router.back()} />}
      <Text style={s.h1}>{title}</Text>
      {children}
    </ScrollView>
    <Mini />
  </SafeAreaView></LinearGradient>
);

export function Menu() {
  const { menu, set, play, toggle, download, favorites, playlist } = useStore();
  if (!menu) return null;
  const t = byId(menu);
  const actions: [string, () => void][] = [
    ['Écouter', () => play(menu)],
    [favorites.includes(menu) ? 'Retirer des favoris' : 'Ajouter aux favoris', () => toggle('favorites', menu)],
    [playlist.includes(menu) ? 'Retirer de ma playlist' : 'Ajouter à ma playlist', () => toggle('playlist', menu)],
    ...(t.downloadable && !t.local ? [['Télécharger', () => download(menu)] as [string, () => void]] : []),
  ];
  return (
    <Modal transparent animationType="slide" onRequestClose={() => set({ menu: null })}>
      <Pressable style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#000a' }} onPress={() => set({ menu: null })}>
        <View style={[s.card, { paddingBottom: 36 }]}>
          <Text style={s.h2}>{t.title}</Text>
          {actions.map(([label, run]) => (
            <Pressable key={label} style={{ paddingVertical: 14 }} onPress={() => { run(); set({ menu: null }); }}><Text style={s.text}>{label}</Text></Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}
