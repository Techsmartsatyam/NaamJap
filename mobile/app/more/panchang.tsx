import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiFetch } from '../../src/services/contentApi';
import { useThemeStore } from '../../src/theme/themeStore';
import type { PanchangDay } from '../../src/types';

export default function PanchangScreen() {
  const palette = useThemeStore((s) => s.palette);
  const [days, setDays] = useState<PanchangDay[]>([]);
  const [selected, setSelected] = useState<string>('2026-12-19');

  useEffect(() => {
    apiFetch<{ allSampleDates: PanchangDay[] }>('/content/panchang')
      .then((res) => {
        setDays(res.allSampleDates);
        if (res.allSampleDates[0]) setSelected(res.allSampleDates[0].date);
      })
      .catch(() => {});
  }, []);

  const current = days.find((d) => d.date === selected);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Panchang &amp; Festivals</Text>
      <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '600' }}>
        Demo Notice: Sample Panchang data for demonstration only.
      </Text>

      <View style={styles.dateRow}>
        {days.map((d) => (
          <Pressable
            key={d.date}
            onPress={() => setSelected(d.date)}
            style={[
              styles.dateChip,
              {
                backgroundColor: selected === d.date ? palette.primary : palette.card,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={{ color: selected === d.date ? palette.heroText : palette.text, fontSize: 12 }}>
              {d.date}
            </Text>
          </Pressable>
        ))}
      </View>

      {current && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.text }}>Tithi: {current.tithi}</Text>
          <Text style={{ color: palette.text }}>Nakshatra: {current.nakshatra}</Text>
          <Text style={{ color: palette.text }}>Paksha: {current.paksha}</Text>
          <Text style={{ color: palette.text }}>Yoga: {current.yoga}</Text>
          <Text style={{ color: palette.text }}>Karana: {current.karana}</Text>
          {current.festival ? (
            <View style={[styles.festBox, { backgroundColor: palette.cardAlt }]}>
              <Text style={{ color: palette.primary, fontWeight: '700' }}>{current.festival}</Text>
              <Text style={{ color: palette.subtleText, fontSize: 12 }}>
                {current.festivalDescription}
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  dateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dateChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 6 },
  festBox: { padding: 10, borderRadius: 12, marginTop: 6, gap: 4 },
});
