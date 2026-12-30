import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { Verse } from '../../src/types';

export default function GranthSearchScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Verse[]>([]);

  const search = (q: string) => {
    apiFetch<{ results: Verse[] }>(`/content/search?q=${encodeURIComponent(q)}`)
      .then((res) => setResults(res.results))
      .catch(() => {});
  };

  useEffect(() => {
    search('');
  }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Granth Search</Text>
      <View style={styles.row}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search Hindi or English keywords..."
          placeholderTextColor={palette.subtleText}
          style={[styles.input, { color: palette.text, borderColor: palette.border, backgroundColor: palette.card }]}
        />
        <Pressable
          onPress={() => search(query)}
          style={[styles.btn, { backgroundColor: palette.primary }]}
        >
          <Text style={{ color: palette.heroText, fontWeight: '600' }}>Search</Text>
        </Pressable>
      </View>

      {results.map((v) => (
        <View
          key={v.id}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <Text style={{ color: palette.secondary, fontSize: 11, fontWeight: '700' }}>
            {v.sourceEdition}
          </Text>
          {v.sanskrit ? (
            <Text style={{ color: palette.primary, fontWeight: '600' }}>{v.sanskrit}</Text>
          ) : null}
          <Text style={{ color: palette.text, fontSize: 13 }}>{v.hindiMeaning}</Text>
          <Text style={{ color: palette.subtleText, fontSize: 13 }}>{v.englishMeaning}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  btn: { paddingHorizontal: 16, justifyContent: 'center', borderRadius: 12 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 6 },
});
