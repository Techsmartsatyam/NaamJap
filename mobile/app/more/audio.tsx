import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { AudioItem } from '../../src/types';

export default function AudioLibraryScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [items, setItems] = useState<AudioItem[]>([]);

  useEffect(() => {
    apiFetch<AudioItem[]>('/content/audio').then(setItems).catch(() => {});
  }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Devotional Audio Library</Text>
      <Text style={{ color: palette.subtleText, fontSize: 12 }}>
        Metadata from shared backend. Native audio playback (`expo-av`) is planned for the media
        phase.
      </Text>

      {items.map((a) => (
        <View
          key={a.id}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <Text style={{ color: palette.secondary, fontSize: 11, fontWeight: '700' }}>
            {a.category}
          </Text>
          <Text style={{ color: palette.primary, fontWeight: '700', fontSize: 15 }}>{a.title}</Text>
          <Text style={{ color: palette.subtleText, fontSize: 12 }}>{a.artistOrSource}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 4 },
});
