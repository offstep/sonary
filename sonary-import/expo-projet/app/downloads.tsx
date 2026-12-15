import { View, Text } from 'react-native';
import { C, byId, useStore } from '../src/core';
import { Screen, Bar, Icon, s } from '../src/ui';

export default function Downloads() {
  const { downloads, set, remove } = useStore();
  const items = Object.entries(downloads);
  const used = items.reduce((n, [id, d]) => n + byId(id).duration * 0.04 * d.progress, 0);
  return (
    <Screen title="Téléchargements" back>
      <Text style={s.dim}>{used.toFixed(1)} Mo utilisés (estimation de démonstration)</Text>
      {items.length === 0 && <Text style={s.dim}>Aucun téléchargement. Ouvrez le menu d’un morceau en ligne.</Text>}
      {items.sort((a, b) => a[1].progress - b[1].progress).map(([id, d]) => (
        <View key={id} style={[s.card, s.row]}>
          <View style={{ flex: 1 }}>
            <Text style={s.text}>{byId(id).title}</Text>
            <Text style={[s.dim, d.error && { color: C.red }]}>{d.error ? 'Interrompu, à reprendre' : d.progress === 1 ? 'Terminé' : `En cours, ${Math.round(d.progress * 100)} %`}</Text>
            <Bar value={d.progress} />
          </View>
          {d.error && <Icon name="refresh" label="Reprendre" onPress={() => set({ downloads: { ...downloads, [id]: { progress: d.progress } } })} />}
          <Icon name="trash-outline" label="Supprimer" onPress={() => remove(id)} />
        </View>
      ))}
    </Screen>
  );
}
