import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { Granth } from '../../src/types';

export default function GranthLibraryScreen() {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);
  const [granths, setGranths] = useState<Granth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<Granth[]>('/content/granths')
      .then(setGranths)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load granths'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <Text style={[styles.title, { color: palette.primary }]}>Granth Library</Text>
          <Text style={[styles.subtitle, { color: palette.subtleText }]}>
            10 traditional categories. Verified samples &amp; catalog placeholders.
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/more/search')}
          style={[styles.searchBtn, { backgroundColor: palette.secondary }]}
        >
          <Ionicons name="search" size={16} color="#FFF" />
          <Text style={styles.searchBtnText}>Search</Text>
        </Pressable>
      </View>

      {loading && <ActivityIndicator color={palette.primary} />}
      {error ? <Text style={{ color: palette.primary }}>{error}</Text> : null}

      {granths.map((g) => (
        <Pressable
          key={g.id}
          onPress={() => router.push(`/granth/${g.id}`)}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <View style={styles.cardTop}>
            <Text style={[styles.category, { color: palette.secondary }]}>{g.category}</Text>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    g.availability === 'sample_available'
                      ? `${palette.secondary}20`
                      : `${palette.accent}25`,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color:
                      g.availability === 'sample_available' ? palette.secondary : palette.text,
                  },
                ]}
              >
                {g.availability === 'sample_available' ? 'Sample Available' : 'Catalog Only'}
              </Text>
            </View>
          </View>
          <Text style={[styles.cardTitle, { color: palette.primary }]}>{g.title}</Text>
          <Text style={[styles.cardHindi, { color: palette.text }]}>{g.titleHindi}</Text>
          <Text style={[styles.cardDesc, { color: palette.subtleText }]}>{g.description}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 28 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  flex: { flex: 1 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 2 },
  searchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  searchBtnText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 4 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  category: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  cardHindi: { fontSize: 13 },
  cardDesc: { fontSize: 12, marginTop: 4, lineHeight: 17 },
});
