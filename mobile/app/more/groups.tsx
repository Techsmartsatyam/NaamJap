import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { CollectiveGroup } from '../../src/types';

export default function CollectiveJapScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [groups, setGroups] = useState<CollectiveGroup[]>([]);

  const load = () => {
    apiFetch<CollectiveGroup[]>('/groups').then(setGroups).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const contribute = async (id: string, amount: number) => {
    await apiFetch(`/groups/${id}/increment`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }).catch(() => {});
    load();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Collective Naam Jap</Text>
      <Text style={{ color: palette.subtleText, fontSize: 12 }}>
        Shared devotional groups without public personal rankings.
      </Text>

      {groups.map((g) => (
        <View
          key={g.id}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <Text style={{ color: palette.primary, fontWeight: '700', fontSize: 16 }}>{g.name}</Text>
          <Text style={{ color: palette.secondary, fontSize: 12 }}>
            {g.mantra} • {g.memberCount} members
          </Text>
          <Text style={{ color: palette.text, fontWeight: '700', fontSize: 18 }}>
            Combined Count: {g.totalCount}
          </Text>
          <View style={styles.btnRow}>
            <Pressable
              onPress={() => void contribute(g.id, 1)}
              style={[styles.btn, { backgroundColor: palette.accent }]}
            >
              <Text style={styles.btnText}>+1 Jap</Text>
            </Pressable>
            <Pressable
              onPress={() => void contribute(g.id, 108)}
              style={[styles.btn, { backgroundColor: palette.accent }]}
            >
              <Text style={styles.btnText}>+1 Mala (108)</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  btnRow: { flexDirection: 'row', gap: 10 },
  btn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  btnText: { color: '#2D2233', fontWeight: '700', fontSize: 12 },
});
