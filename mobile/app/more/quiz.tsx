import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { QuizQuestion } from '../../src/types';

export default function QuizScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    apiFetch<QuizQuestion[]>('/content/quizzes').then(setQuestions).catch(() => {});
  }, []);

  const score = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Spiritual Quiz</Text>

      {questions.map((q, idx) => (
        <View
          key={q.id}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <Text style={{ color: palette.secondary, fontSize: 11, fontWeight: '700' }}>
            {q.category}
          </Text>
          <Text style={{ color: palette.primary, fontWeight: '700', fontSize: 15 }}>
            {idx + 1}. {q.question}
          </Text>
          {q.options.map((opt, oIdx) => {
            const selected = answers[q.id] === oIdx;
            return (
              <Pressable
                key={oIdx}
                disabled={submitted}
                onPress={() => setAnswers((a) => ({ ...a, [q.id]: oIdx }))}
                style={[
                  styles.opt,
                  {
                    backgroundColor: selected ? palette.primary : palette.background,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Text style={{ color: selected ? palette.heroText : palette.text, fontSize: 13 }}>
                  {opt}
                </Text>
              </Pressable>
            );
          })}
          {submitted && (
            <Text style={{ color: palette.secondary, fontSize: 12 }}>{q.explanation}</Text>
          )}
        </View>
      ))}

      {questions.length > 0 && (
        <Pressable
          onPress={() => {
            if (submitted) {
              setAnswers({});
              setSubmitted(false);
            } else {
              setSubmitted(true);
            }
          }}
          style={[styles.submitBtn, { backgroundColor: palette.primary }]}
        >
          <Text style={{ color: palette.heroText, fontWeight: '700' }}>
            {submitted ? `Score: ${score}/${questions.length} — Retake` : 'Submit Quiz'}
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 28 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8 },
  opt: { padding: 10, borderRadius: 10, borderWidth: 1 },
  submitBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
});
