import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthStore } from '../../src/features/auth/authStore';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { SankalpItem } from '../../src/types';

export default function SankalpScreen() {
  const palette = useThemeStore((s) => s.palette);
  const { token, status } = useAuthStore();
  const [items, setItems] = useState<SankalpItem[]>([]);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('108');

  const load = () => {
    if (status !== 'authenticated' || !token) return;
    apiFetch<SankalpItem[]>('/user/sankalp', { token }).then(setItems).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [status, token]);

  const handleCreate = async () => {
    if (!title.trim() || !token) return;
    await apiFetch('/user/sankalp', {
      method: 'POST',
      token,
      body: JSON.stringify({ title: title.trim(), targetCount: Number(target) || 108 }),
    }).catch(() => {});
    setTitle('');
    load();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Sankalp System</Text>
      {status !== 'authenticated' ? (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.subtleText, fontSize: 13 }}>
            Sign in from Profile to sync and manage your Sankalps with the shared backend.
          </Text>
        </View>
      ) : (
        <>
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Sankalp title (e.g., 11 Malas)"
              placeholderTextColor={palette.subtleText}
              style={[styles.input, { color: palette.text, borderColor: palette.border }]}
            />
            <TextInput
              value={target}
              onChangeText={setTarget}
              keyboardType="numeric"
              placeholder="Target count"
              placeholderTextColor={palette.subtleText}
              style={[styles.input, { color: palette.text, borderColor: palette.border }]}
            />
            <Pressable
              onPress={() => void handleCreate()}
              style={[styles.btn, { backgroundColor: palette.primary }]}
            >
              <Text style={styles.btnText}>Create Sankalp</Text>
            </Pressable>
          </View>

          {items.map((s) => (
            <View
              key={s.id}
              style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.primary, fontWeight: '700' }}>{s.title}</Text>
              <Text style={{ color: palette.subtleText, fontSize: 12 }}>
                {s.currentCount} / {s.targetCount} {s.completed ? '• Completed' : ''}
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
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14 },
  btn: { paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '600' },
});
