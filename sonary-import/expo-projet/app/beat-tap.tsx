import { useEffect, useRef, useState } from 'react';
import { Text, Pressable, View } from 'react-native';
import { Screen, Chips, s } from '../src/ui';

type Level = 'Facile' | 'Moyen' | 'Difficile';
const bpms: Record<Level, number> = { Facile: 80, Moyen: 100, Difficile: 130 };
export default function BeatTap() {
  const [level, setLevel] = useState<Level>('Facile');
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const [score, setScore] = useState(0);
  const [last, setLast] = useState('');
  const [finished, setFinished] = useState(false);
  const nextAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bpm = bpms[level];
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const stop = () => { if (timer.current) clearTimeout(timer.current); setRunning(false); setFinished(true); };
  const start = () => {
    if (timer.current) clearTimeout(timer.current);
    setBeat(0); setScore(0); setLast('Préparez-vous…'); setFinished(false); setRunning(true);
    nextAt.current = Date.now() + 1200;
    const tick = () => {
      const now = Date.now();
      if (now >= nextAt.current) { setBeat(n => { if (n + 1 >= 20) { setRunning(false); setFinished(true); return 20; } return n + 1; }); nextAt.current += 60000 / bpm; }
      if (Date.now() < nextAt.current + 100) timer.current = setTimeout(tick, 20);
      else timer.current = setTimeout(tick, 20);
    };
    timer.current = setTimeout(tick, 1200);
  };
  const tap = () => {
    if (!running) return;
    const now = Date.now(), expected = nextAt.current - 60000 / bpm;
    const delta = Math.abs(now - expected);
    if (delta < 120) { setScore(s => s + (delta < 55 ? 5 : 3)); setLast('Parfait !'); }
    else if (delta < 240) { setScore(s => s + 1); setLast('Bien tenté'); }
    else setLast('Hors tempo');
  };
  return <Screen title="Beat Tap" back>
    <Text style={s.dim}>Touchez en rythme pendant 20 battements. BPM : {bpm}</Text>
    <Chips items={['Facile', 'Moyen', 'Difficile']} value={level} onChange={v => !running && setLevel(v as Level)} />
    <View style={[s.card, { alignItems: 'center', padding: 24, gap: 12 }]}>
      <Text style={s.dim}>{running ? `Battement ${Math.min(20, beat + 1)}/20` : finished ? 'Session terminée' : 'Prêt ?'}</Text>
      <Pressable onPress={tap} disabled={!running} style={{ width: 190, height: 190, borderRadius: 95, borderWidth: 10, borderColor: '#ffffff45', backgroundColor: running ? (beat % 2 === 0 ? '#d5e5e1' : '#9bbab4') : '#ffffff25', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: running ? '#0d3335' : '#fff', fontSize: 34, fontWeight: '900' }}>TAP</Text></Pressable>
      <Text style={s.text}>{last}</Text><Text style={s.h2}>Score : {score}</Text>
      {!running && <Pressable onPress={start} style={{ padding: 14, backgroundColor: '#d5e5e1', borderRadius: 22 }}><Text style={{ color: '#0d3335', fontWeight: '700' }}>{finished ? 'Recommencer' : 'Démarrer'}</Text></Pressable>}
      {running && <Pressable onPress={stop}><Text style={s.dim}>Arrêter</Text></Pressable>}
    </View>
    <Text style={s.dim}>Version tactile : le métronome visuel donne le tempo. Le score évalue la précision des appuis.</Text>
  </Screen>;
}
