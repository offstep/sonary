import { View, Text, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { C, Device, byId, fmt, score, useStore } from '../src/core';
import { Screen, Bar, Icon, Cover, s } from '../src/ui';

const DeviceCard = ({ d, active, onPress }: { d: Device; active: boolean; onPress: () => void }) => (
  <Pressable disabled={!d.on} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${d.name}, ${d.on ? 'connecté' : 'déconnecté'}`}
    style={{ width: 118, padding: 12, borderRadius: 24, alignItems: 'center', gap: 4, opacity: d.on ? 1 : 0.4, backgroundColor: active ? '#fff' : C.card }}>
    <Text style={{ fontWeight: '700', color: active ? '#0d3335' : C.text }} numberOfLines={1}>{d.name}</Text>
    <Text style={{ fontSize: 11, color: active ? '#0d3335' : C.dim }}>{!d.on ? 'Déconnecté' : d.battery == null ? d.type : `${d.battery} %${d.charging ? ' ⚡' : ''}`}</Text>
    {d.on && score(d) != null && <Text style={{ fontSize: 11, color: active ? '#0d3335' : C.dim }}>Indice {score(d)}/100</Text>}
  </Pressable>
);

export default function Control() {
  const st = useStore();
  const t = st.current ? byId(st.current) : undefined;\n  const duration = st.duration || t?.duration || 0;
  const out = st.devices.find(d => d.id === st.outId);
  return (
    <Screen title="Contrôle audio" back>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {st.devices.map(d => <DeviceCard key={d.id} d={d} active={d.id === st.outId} onPress={() => st.useDevice(d.id)} />)}
      </ScrollView>
      <View style={s.card}>
        <Text style={s.text}>{out?.name ?? 'Aucune sortie'} · volume {Math.round(st.volume * 100)} %</Text>
        {out?.drops ? <Text style={{ color: C.red }}>{out.drops} interruptions détectées</Text> : null}
        <Text style={s.dim}>Latence estimée : {out?.latency ?? 'indisponible'} ms · Codec : {out?.codec ?? 'indisponible'}</Text>
        <Bar value={st.volume} onSeek={v => st.set({ volume: v })} />
      </View>
      {t && (
        <View style={s.card}>
          <View style={s.row}><Cover track={t} size={56} /><View style={{ flex: 1 }}><Text style={s.text}>{t.title}</Text><Text style={s.dim}>{t.artist}</Text></View></View>
          <Bar value={duration > 0 ? Math.max(0, Math.min(1, st.position / duration)) : 0} onSeek={v => duration > 0 && st.seek(v * duration)} />
          <View style={[s.row, { justifyContent: 'space-between' }]}><Text style={s.dim}>{fmt(st.position)}</Text><Text style={s.dim}>-{fmt(Math.max(0, duration - st.position))}</Text></View>
          <View style={[s.row, { justifyContent: 'center', gap: 24 }]}>
            <Icon name="play-skip-back" label="Précédent" onPress={() => st.skip(-1)} />
            <Icon name={st.playing ? 'pause-circle' : 'play-circle'} label="Lecture ou pause" size={56} onPress={() => st.set({ playing: !st.playing })} />
            <Icon name="play-skip-forward" label="Suivant" onPress={() => st.skip(1)} />
          </View>
        </View>
      )}
      <View style={[s.row, { justifyContent: 'space-around' }]}>
        <Icon name="shuffle" label="Aléatoire" color={st.shuffle ? '#fff' : C.dim} onPress={() => st.set({ shuffle: !st.shuffle })} />
        <Icon name="repeat" label="Répéter" color={st.repeat ? '#fff' : C.dim} onPress={() => st.set({ repeat: !st.repeat })} />
        <Icon name="text" label="Paroles" onPress={() => router.push('/lyrics')} />
      </View>
      <Text style={s.dim}>{st.real ? 'Lecture réelle' : 'Aucune source audio en ligne configurée pour ce morceau.'}</Text>
    </Screen>
  );
}
