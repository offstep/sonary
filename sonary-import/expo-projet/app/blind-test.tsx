import { useMemo, useState } from 'react';
import { Text, Pressable, View } from 'react-native';
import { TRACKS, Track, useStore } from '../src/core';
import { Screen, Chips, s } from '../src/ui';

type Level = 'Facile' | 'Moyen' | 'Difficile';
type Round = { target: Track; options: Track[] };
function makeRound(level: Level): Round | null {
  if (TRACKS.length < 2) return null;
  const target = TRACKS[Math.floor(Math.random() * TRACKS.length)];
  const others = TRACKS.filter(t => t.id !== target.id).sort(() => Math.random() - .5).slice(0, 3);
  return { target, options: [target, ...others].sort(() => Math.random() - .5) };
}
export default function BlindTest() {
  const [level, setLevel] = useState<Level>('Facile');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [game, setGame] = useState<Round | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const { play } = useStore();
  const hint = useMemo(() => {
    if (!game) return '';
    if (level === 'Facile') return game.target.genre + ' · ' + game.target.album + ' · ' + game.target.artist;
    if (level === 'Moyen') return game.target.genre + ' · ' + game.target.album;
    return game.target.genre + ' · le titre commence par « ' + game.target.title.slice(0, 1) + ' »';
  }, [game, level]);
  const start = () => { if (TRACKS.length < 2) return; setScore(0); setRound(1); setAnswer(null); setGame(makeRound(level)); };
  const choose = (id: string) => {
    if (!game || answer) return;
    setAnswer(id);
    if (id === game.target.id) setScore(s => s + 10);
  };
  const next = () => {
    if (round >= 5) { setHistory(h => [`Blind Test ${level} : ${score}/50`, ...h].slice(0, 10)); setRound(6); return; }
    setRound(n => n + 1); setAnswer(null); setGame(makeRound(level));
  };
  return <Screen title="Blind Test" back>
    {round === 0 && <>
      <View style={s.card}><Text style={s.text}>5 manches · 10 points par bonne réponse</Text><Text style={s.dim}>Le jeu utilise les morceaux de votre catalogue et des indices. Aucun extrait protégé n'est diffusé automatiquement.</Text></View>
      <Chips items={['Facile', 'Moyen', 'Difficile']} value={level} onChange={v => setLevel(v as Level)} />
      <Pressable disabled={TRACKS.length < 2} onPress={start} style={{ padding: 15, borderRadius: 22, backgroundColor: '#d5e5e1', alignItems: 'center', opacity: TRACKS.length < 2 ? 0.5 : 1 }}><Text style={{ color: '#0d3335', fontWeight: '700' }}>Commencer</Text></Pressable>
    </>}
    {round > 0 && round <= 5 && game && <>
      <Text style={s.dim}>Manche {round}/5 · {score} points</Text>
      <View style={[s.card, { padding: 24 }]}><Text style={s.h2}>{hint}</Text></View>
      {game.options.map(t => <Pressable key={t.id} disabled={!!answer} onPress={() => choose(t.id)} style={[s.card, { borderColor: answer === t.id ? (t.id === game.target.id ? '#bfeee5' : '#ffd0d0') : '#ffffff45', backgroundColor: answer === t.id ? '#ffffff30' : '#ffffff18' }]}><Text style={s.text}>{t.title}</Text>{answer && t.id === game.target.id && <Text style={s.dim}>{t.artist} · {t.album}</Text>}</Pressable>)}
      {answer && <><Text style={s.text}>{answer === game.target.id ? 'Bonne réponse ! +10 points' : 'Pas cette fois.'}</Text><Pressable onPress={next} style={{ padding: 15, borderRadius: 22, backgroundColor: '#d5e5e1', alignItems: 'center' }}><Text style={{ color: '#0d3335', fontWeight: '700' }}>{round < 5 ? 'Manche suivante' : 'Voir le score'}</Text></Pressable></>}
    </>}
    {round === 6 && <View style={[s.card, { alignItems: 'center', padding: 24, gap: 12 }]}><Text style={s.h2}>Score final</Text><Text style={{ color: '#fff', fontSize: 40, fontWeight: '800' }}>{score}/50</Text><Pressable onPress={start} style={{ padding: 14, backgroundColor: '#d5e5e1', borderRadius: 22 }}><Text style={{ color: '#0d3335', fontWeight: '700' }}>Rejouer</Text></Pressable></View>}
    {TRACKS.length < 2 && round === 0 && <Text style={s.dim}>Ajoutez au moins deux morceaux à votre bibliothèque pour jouer.</Text>}
    {history.length > 0 && <><Text style={s.h2}>Historique</Text>{history.map((x, i) => <Text key={i} style={s.dim}>{x}</Text>)}</>}
  </Screen>;
}
