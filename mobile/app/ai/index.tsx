import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  references?: Array<{ verseId: string; sourceEdition: string; hindiMeaning: string }>;
}

const SUGGESTED = [
  'What does Bhagavad Gita say about karma and duty?',
  'What does Gita say about surrender and fear?',
  'Share a peace (Shanti) mantra',
];

export default function AiAssistantScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        answer: string;
        references: ChatMsg['references'];
      }>('/ai/ask', {
        method: 'POST',
        body: JSON.stringify({ question: trimmed }),
      });
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: res.answer, references: res.references },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: err instanceof Error ? err.message : 'Request failed' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.primary }]}>AI Spiritual Assistant (Demo)</Text>
        <Text style={[styles.subtitle, { color: palette.subtleText }]}>
          Deterministic keyword retrieval over verified sample verses—not a live LLM.
        </Text>

        <View style={styles.chips}>
          {SUGGESTED.map((q) => (
            <Pressable
              key={q}
              onPress={() => void ask(q)}
              style={[styles.chip, { backgroundColor: palette.card, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 12 }}>{q}</Text>
            </Pressable>
          ))}
        </View>

        {messages.map((m, idx) => (
          <View
            key={idx}
            style={[
              styles.bubble,
              m.role === 'user'
                ? { backgroundColor: palette.primary, alignSelf: 'flex-end' }
                : {
                    backgroundColor: palette.card,
                    borderColor: palette.border,
                    borderWidth: 1,
                    alignSelf: 'flex-start',
                  },
            ]}
          >
            <Text style={{ color: m.role === 'user' ? palette.heroText : palette.text, fontSize: 14 }}>
              {m.text}
            </Text>
            {m.references?.map((r) => (
              <View key={r.verseId} style={[styles.refBox, { backgroundColor: palette.cardAlt }]}>
                <Text style={{ color: palette.secondary, fontSize: 11, fontWeight: '700' }}>
                  {r.sourceEdition}
                </Text>
                <Text style={{ color: palette.text, fontSize: 12 }}>{r.hindiMeaning}</Text>
              </View>
            ))}
          </View>
        ))}
        {loading && <ActivityIndicator color={palette.primary} />}
      </ScrollView>

      <View style={[styles.inputBar, { backgroundColor: palette.card, borderTopColor: palette.border }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask about karma, surrender, peace..."
          placeholderTextColor={palette.subtleText}
          style={[styles.input, { color: palette.text, backgroundColor: palette.background }]}
        />
        <Pressable
          onPress={() => void ask(input)}
          style={[styles.sendBtn, { backgroundColor: palette.primary }]}
        >
          <Ionicons name="send" size={18} color={palette.heroText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 12 },
  chips: { gap: 8 },
  chip: { padding: 10, borderRadius: 12, borderWidth: 1 },
  bubble: { padding: 12, borderRadius: 16, maxWidth: '90%', gap: 8 },
  refBox: { padding: 8, borderRadius: 10, gap: 2 },
  inputBar: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  input: { flex: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  sendBtn: { padding: 10, borderRadius: 12 },
});
