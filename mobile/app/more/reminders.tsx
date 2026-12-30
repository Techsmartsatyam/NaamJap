import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthStore } from '../../src/features/auth/authStore';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { ReminderItem } from '../../src/types';

export default function RemindersScreen() {
  const palette = useThemeStore((s) => s.palette);
  const { token, status } = useAuthStore();
  const [items, setItems] = useState<ReminderItem[]>([]);
  const [title, setTitle] = useState('Morning Naam Jap');
  const [time, setTime] = useState('06:30');

  const load = () => {
    if (status !== 'authenticated' || !token) return;
    apiFetch<ReminderItem[]>('/user/reminders', { token }).then(setItems).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [status, token]);

  const handleAdd = async () => {
    if (!title.trim() || !token) return;
    await apiFetch('/user/reminders', {
      method: 'POST',
      token,
      body: JSON.stringify({ title: title.trim(), time, frequency: 'daily', enabled: true }),
    }).catch(() => {});
    load();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Jap Reminders</Text>
      <Text style={{ color: palette.subtleText, fontSize: 12 }}>
        Local native scheduled alarms (`expo-notifications`) are planned for the next native phase.
      </Text>

      {status !== 'authenticated' ? (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.subtleText, fontSize: 13 }}>
            Sign in from Profile to manage synced reminders.
          </Text>
        </View>
      ) : (
        <>
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Reminder title"
              placeholderTextColor={palette.subtleText}
              style={[styles.input, { color: palette.text, borderColor: palette.border }]}
            />
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="HH:MM (e.g. 06:30)"
              placeholderTextColor={palette.subtleText}
              style={[styles.input, { color: palette.text, borderColor: palette.border }]}
            />
            <Pressable
              onPress={() => void handleAdd()}
              style={[styles.btn, { backgroundColor: palette.primary }]}
            >
              <Text style={styles.btnText}>Add Reminder</Text>
            </Pressable>
          </View>

          {items.map((r) => (
            <View
              key={r.id}
              style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.primary, fontWeight: '700' }}>{r.title}</Text>
              <Text style={{ color: palette.subtleText, fontSize: 12 }}>
                {r.time} • {r.frequency} • {r.enabled ? 'Enabled' : 'Disabled'}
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
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14 },
  btn: { paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '600' },
});
