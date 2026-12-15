import { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { TRACKS, Track, useStore } from '../src/core';
import { Screen, Cover, Chips, s } from '../src/ui';

type Clip = { id: string; start: number; end: number; offset: number; volume: number };
export default function Studio() {
  const local = useMemo(() => TRACKS.filter(t => t.local), []);
  const [clips, setClips] = useState<Clip[]>([]);
  const [selected, setSelected] = useState('');
  const [echo, setEcho] = useState('Non');
  const [reverb, setReverb] = useState('Non');
  const [filter, setFilter] = useState('Aucun');
  const [tempo, setTempo] = useState('1×');
  const { play } = useStore();
  const add = (t: Track) => {
    setClips(c => [...c, { id: t.id, start: 0, end: 100, offset: c.length * 4, volume: 100 }]);
    setSelected(t.id);
  };
  const update = (index: number, patch: Partial<Clip>) => setClips(c => c.map((x, i) => i === index ? { ...x, ...patch } : x));
  const remove = (index: number) => setClips(c => c.filter((_, i) => i !== index));
  const move = (index: number, dir: number) => setClips(c => { const n = [...c], j = index + dir; if (j < 0 || j >= n.length) return c; [n[index], n[j]] = [n[j], n[index]]; return n; });
  return <Screen title="Studio" back>
    <Text style={s.dim}>Construisez l’ordre de vos pistes et préparez les réglages de votre création.</Text>
    <Text style={s.h2}>Ajouter une piste audio locale</Text>
    {local.length ? local.map(t => <Pressable key={t.id} onPress={() => add(t)} style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 10, borderColor: selected === t.id ? '#fff' : '#ffffff45' }]}><Cover track={t} size={48} /><View style={{ flex: 1 }}><Text style={s.text}>{t.title}</Text><Text style={s.dim}>{t.fileName}</Text></View><Text style={s.text}>+ Ajouter</Text></Pressable>) : <View style={s.card}><Text style={s.text}>Aucun fichier local importé</Text><Text style={s.dim}>Importez d’abord vos sons dans Bibliothèque, puis revenez ici.</Text></View>}
    <Text style={s.h2}>Arrangement · {clips.length} piste(s)</Text>
    {clips.map((clip, i) => {
      const t = TRACKS.find(x => x.id === clip.id);
      if (!t) return null;
      return <View key={clip.id + ':' + i} style={[s.card, { gap: 9 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Cover track={t} size={46} /><View style={{ flex: 1 }}><Text style={s.text}>{t.title}</Text><Text style={s.dim}>Piste {i + 1} · Position {clip.offset}s</Text></View><Pressable onPress={() => play(t.id)}><Text style={s.text}>▶</Text></Pressable></View>
        <Text style={s.dim}>Début : {clip.start}%</Text><Chips items={['0', '10', '20', '30', '40']} value={String(clip.start)} onChange={v => update(i, { start: Number(v) })} />
        <Text style={s.dim}>Fin : {clip.end}%</Text><Chips items={['60', '70', '80', '90', '100']} value={String(clip.end)} onChange={v => update(i, { end: Number(v) })} />
        <Text style={s.dim}>Volume : {clip.volume}%</Text><Chips items={['25', '50', '75', '100']} value={String(clip.volume)} onChange={v => update(i, { volume: Number(v) })} />
        <View style={{ flexDirection: 'row', gap: 9 }}><Pressable onPress={() => move(i, -1)} style={s.chip}><Text style={s.text}>↑ Monter</Text></Pressable><Pressable onPress={() => move(i, 1)} style={s.chip}><Text style={s.text}>↓ Descendre</Text></Pressable><Pressable onPress={() => remove(i)} style={s.chip}><Text style={s.text}>Supprimer</Text></Pressable></View>
      </View>;
    })}
    <Text style={s.h2}>Effets du projet</Text>
    <Text style={s.dim}>Écho</Text><Chips items={['Non', 'Oui']} value={echo} onChange={setEcho} />
    <Text style={s.dim}>Réverbération</Text><Chips items={['Non', 'Oui']} value={reverb} onChange={setReverb} />
    <Text style={s.dim}>Filtre</Text><Chips items={['Aucun', 'Étouffé', 'Téléphone']} value={filter} onChange={setFilter} />
    <Text style={s.dim}>Tempo</Text><Chips items={['0.8×', '1×', '1.2×']} value={tempo} onChange={setTempo} />
    <View style={s.card}><Text style={s.text}>Préparation de projet uniquement</Text><Text style={s.dim}>Les réglages et l’arrangement sont interactifs, mais le moteur de découpage, de mixage et d’export audio n’est pas encore intégré. Aucun faux fichier exporté ne sera affiché.</Text></View>
  </Screen>;
}
