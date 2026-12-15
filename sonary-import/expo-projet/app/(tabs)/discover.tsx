import { useState } from 'react';
import { Text } from 'react-native';
import { CATALOG, Track, byId } from '../../src/core';
import { Screen, Row, Chips, s } from '../../src/ui';

export default function Discover() {
  const sets = CATALOG.discover ?? {};
  const tabs = Object.keys(sets);
  const [tab, setTab] = useState(tabs[0] ?? '');
  const tracks = (sets[tab] ?? []).map(byId).filter(Boolean) as Track[];
  return (
    <Screen title="Découvrir">
      {tabs.length > 0 && <Chips items={tabs} value={tab} onChange={setTab} />}
      {tracks.map(t => <Row key={t.id} track={t} />)}
    </Screen>
  );
}
