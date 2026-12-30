import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useJapStore } from '../../src/features/jap/japStore';
import { useThemeStore } from '../../src/theme/themeStore';
import { DEFAULT_MANTRAS } from '../../src/utils/constants';

export default function AnalyticsScreen() {
  const palette = useThemeStore((s) => s.palette);
  const { japCount, completedRounds, todayCount, mantraId } = useJapStore();
  const activeMantra = DEFAULT_MANTRAS.find((m) => m.id === mantraId)?.label || mantraId;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Personal Analytics</Text>
      <Text style={{ color: palette.subtleText, fontSize: 12 }}>
        Calculated from your locally recorded SQLite Naam Jap sessions.
      </Text>

      <View style={styles.row}>
        <View style={[styles.statCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.subtleText, fontSize: 12 }}>Session Count</Text>
          <Text style={[styles.statVal, { color: palette.primary }]}>{japCount}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.subtleText, fontSize: 12 }}>Today&apos;s Jap</Text>
          <Text style={[styles.statVal, { color: palette.secondary }]}>{todayCount}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.subtleText, fontSize: 12 }}>Malas (108)</Text>
          <Text style={[styles.statVal, { color: palette.accent }]}>{completedRounds}</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.cardTitle, { color: palette.primary }]}>Active Mantra</Text>
        <Text style={{ color: palette.text, fontSize: 14 }}>
          {activeMantra}: {japCount} japs ({completedRounds} malas)
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 22, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, alignItems: 'center' },
  statVal: { fontSize: 24, fontWeight: '700', marginTop: 4 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 6 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
});
