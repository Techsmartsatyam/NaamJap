import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { Chapter, Granth, Verse } from '../../src/types';

export default function GranthReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const palette = useThemeStore((s) => s.palette);
  const [data, setData] = useState<{ granth: Granth; chapters: Chapter[]; verses: Verse[] } | null>(
    null
  );
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState(15);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    apiFetch<{ granth: Granth; chapters: Chapter[]; verses: Verse[] }>(`/content/granths/${id}`)
      .then((res) => {
        setData(res);
        if (res.chapters.length > 0) setSelectedChapter(res.chapters[0].number);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load granth'));
  }, [id]);

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: palette.background }]}>
        <Text style={{ color: palette.primary }}>{error}</Text>
      </View>
    );
  }
  if (!data) {
    return (
      <View style={[styles.center, { backgroundColor: palette.background }]}>
        <ActivityIndicator color={palette.primary} />
      </View>
    );
  }

  const visibleVerses = selectedChapter
    ? data.verses.filter((v) => v.chapterNumber === selectedChapter)
    : data.verses;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>{data.granth.title}</Text>
      <Text style={[styles.subtitle, { color: palette.subtleText }]}>
        {data.granth.titleHindi} • {data.granth.sourceEdition}
      </Text>

      <View style={styles.fontRow}>
        <Text style={{ color: palette.text, fontSize: 12 }}>Font Size: {fontSize}px</Text>
        <View style={styles.fontBtns}>
          <Pressable
            onPress={() => setFontSize((f) => Math.max(13, f - 2))}
            style={[styles.fontBtn, { borderColor: palette.border, backgroundColor: palette.card }]}
          >
            <Text style={{ color: palette.text }}>A-</Text>
          </Pressable>
          <Pressable
            onPress={() => setFontSize((f) => Math.min(22, f + 2))}
            style={[styles.fontBtn, { borderColor: palette.border, backgroundColor: palette.card }]}
          >
            <Text style={{ color: palette.text }}>A+</Text>
          </Pressable>
        </View>
      </View>

      {data.granth.availability === 'catalog_only' ? (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.verseHeader, { color: palette.primary }]}>
            Content Not Yet Loaded in Demo v0.1
          </Text>
          <Text style={{ color: palette.subtleText, fontSize: 13 }}>{data.granth.description}</Text>
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chRow}>
            {data.chapters.map((ch) => (
              <Pressable
                key={ch.id}
                onPress={() => setSelectedChapter(ch.number)}
                style={[
                  styles.chChip,
                  {
                    backgroundColor:
                      selectedChapter === ch.number ? palette.primary : palette.card,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selectedChapter === ch.number ? palette.heroText : palette.text,
                    fontSize: 12,
                    fontWeight: '600',
                  }}
                >
                  Ch {ch.number}: {ch.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {visibleVerses.map((v) => (
            <View
              key={v.id}
              style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
            >
              <Text style={[styles.verseHeader, { color: palette.secondary }]}>
                Chapter {v.chapterNumber} • Verse {v.verseNumber}
              </Text>
              {v.sanskrit ? (
                <Text style={[styles.sanskrit, { color: palette.primary, fontSize: fontSize + 1 }]}>
                  {v.sanskrit}
                </Text>
              ) : null}
              {v.transliteration ? (
                <Text style={[styles.translit, { color: palette.subtleText }]}>
                  {v.transliteration}
                </Text>
              ) : null}
              <Text style={[styles.meaning, { color: palette.text, fontSize }]}>
                {v.hindiMeaning}
              </Text>
              <Text style={[styles.meaning, { color: palette.subtleText, fontSize }]}>
                {v.englishMeaning}
              </Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 28 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 12 },
  fontRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fontBtns: { flexDirection: 'row', gap: 8 },
  fontBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  chRow: { gap: 8, paddingVertical: 4 },
  chChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 8 },
  verseHeader: { fontSize: 12, fontWeight: '700' },
  sanskrit: { fontWeight: '600', lineHeight: 24 },
  translit: { fontSize: 12, fontStyle: 'italic' },
  meaning: { lineHeight: 22 },
});
