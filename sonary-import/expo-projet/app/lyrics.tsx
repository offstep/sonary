import { useEffect, useState } from 'react';
import { Text, Pressable } from 'react-native';
import { api, LyricLine } from '../src/services/api';
import { C, byId, useStore } from '../src/core';
import { Screen, s } from '../src/ui';

export default function Lyrics() {
  const { current, position, seek } = useStore();
  const t = byId(current);
  const [state, setState] = useState<{ status: 'load' | 'ok' | 'error'; lines: LyricLine[] }>({ status: 'load', lines: [] });
  const [showTr, setShowTr] = useState(false);
  useEffect(() => {
    let live = true;
    setState({ status: 'load', lines: [] });
    api.getLyrics(current).then(lines => live && setState({ status: 'ok', lines }), () => live && setState({ status: 'error', lines: [] }));
    return () => { live = false; };
  }, [current]);
  const active = state.lines.reduce((n, l, i) => (l.at <= position ? i : n), -1);
  return (
    <Screen title={t?.title ?? 'Paroles'} back>
      <Pressable accessibilityRole="button" onPress={() => setShowTr(!showTr)}><Text style={s.text}>{showTr ? 'Masquer la traduction' : 'Afficher la traduction'}</Text></Pressable>
      {state.status === 'load' && <Text style={s.dim}>Chargement des paroles…</Text>}
      {state.status === 'error' && <Text style={{ color: C.red }}>Paroles indisponibles pour le moment.</Text>}
      {state.status === 'ok' && state.lines.length === 0 && <Text style={s.dim}>Paroles non disponibles pour ce morceau.</Text>}
      {state.lines.map((l, i) => (
        <Pressable key={i} onPress={() => seek(l.at)} style={{ opacity: i === active ? 1 : 0.5 }}>
          <Text style={{ color: C.text, fontSize: i === active ? 24 : 18, fontWeight: '600' }}>{l.text}</Text>
          {showTr && l.translation ? <Text style={s.dim}>{l.translation}</Text> : null}
        </Pressable>
      ))}
    </Screen>
  );
}
