import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { japRepository } from '../../src/database/japRepository';
import { useThemeStore } from '../../src/theme/themeStore';
import type { JournalEntry } from '../../src/types';

const JOURNAL_KEY = 'spiritual_journal_entries';

export default function JournalScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    japRepository
      .getPreference(JOURNAL_KEY)
      .then((raw) => {
        if (raw) setEntries(JSON.parse(raw) as JournalEntry[]);
      })
      .catch(() => {});
  }, []);

  const saveEntries = async (next: JournalEntry[]) => {
    setEntries(next);
    await japRepository.setPreference(JOURNAL_KEY, JSON.stringify(next)).catch(() => {});
  };

  const handleAdd = () => {
    if (!title.trim() || !content.trim()) return;
    const item: JournalEntry = {
      id: `jour-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: title.trim(),
      content: content.trim(),
      updatedAt: new Date().toISOString(),
    };
    void saveEntries([item, ...entries]);
    setTitle('');
    setContent('');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Spiritual Journal</Text>
      <Text style={{ color: palette.subtleText, fontSize: 12 }}>
        Stored privately on your device in SQLite.
      </Text>

      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Entry title..."
          placeholderTextColor={palette.subtleText}
          style={[styles.input, { color: palette.text, borderColor: palette.border }]}
        />
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Write your reflections..."
          placeholderTextColor={palette.subtleText}
          multiline
          numberOfLines={3}
          style={[styles.input, { color: palette.text, borderColor: palette.border, minHeight: 72 }]}
        />
        <Pressable
          onPress={handleAdd}
          style={[styles.btn, { backgroundColor: palette.primary }]}
        >
          <Text style={styles.btnText}>Save Private Entry</Text>
        </Pressable>
      </View>

      {entries.map((e) => (
        <View
          key={e.id}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <Text style={{ color: palette.secondary, fontSize: 11, fontWeight: '700' }}>{e.date}</Text>
          <Text style={{ color: palette.primary, fontWeight: '700', fontSize: 15 }}>{e.title}</Text>
          <Text style={{ color: palette.text, fontSize: 13 }}>{e.content}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14 },
  btn: { paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '600' },
});
