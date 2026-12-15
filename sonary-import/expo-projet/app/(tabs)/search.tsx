import { useEffect, useState } from 'react';
import { Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { C, Track, searcher, useStore } from '../../src/core';
import { Screen, Row, Chips, s } from '../../src/ui';

export default function Search() {
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('Tous');
  const [res, setRes] = useState<Track[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('ok');
  const [retry, setRetry] = useState(0);
  const { history, set } = useStore();
  useEffect(() => {
    let live = true;
    setStatus('loading');
    searcher.search(q.trim()).then(r => { if (live) { setRes(r.map((track, index) => ({ ...track, colors: [['#9bbab4', '#0d3335'], ['#4f8a82', '#0d3335'], ['#c3d3cf', '#0d3335']][index % 3] as [string, string] }))); setStatus('ok'); } }, () => live && setStatus('error'));
    return () => { live = false; };
  }, [q, retry]);
  const shown = res.filter(t => genre === 'Tous' || t.genre === genre);
  return (
    <Screen title="Rechercher">
      <TextInput value={q} onChangeText={setQ} placeholder="Titre, artiste ou album" placeholderTextColor={C.dim} style={[s.card, { color: C.text }]}
        onSubmitEditing={() => q.trim() && set({ history: [q.trim(), ...history.filter(h => h !== q.trim())].slice(0, 5) })} />
      {!q && history.length > 0 && <><Text style={s.h2}>Recherches récentes</Text><Chips items={history} value="" onChange={setQ} /></>}
      <Chips items={['Tous', 'Drill', 'Cloud', 'Boom bap', 'Trap', 'Mélodique']} value={genre} onChange={setGenre} />
      {status === 'loading' ? <ActivityIndicator color={C.violet} />
        : status === 'error' ? <Pressable style={s.card} onPress={() => setRetry(retry + 1)}><Text style={{ color: C.red }}>Pas de connexion. Touchez pour réessayer.</Text></Pressable>
        : shown.length === 0 ? <Text style={s.dim}>Aucun résultat. Essayez un autre titre ou retirez le filtre.</Text>
        : shown.map(t => <Row key={t.id} track={t} />)}
    </Screen>
  );
}
