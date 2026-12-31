import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useThemeStore } from '../../theme/themeStore';
import { theme } from '../../theme/theme';

interface JapProgressProps {
  todayCount: number;
  completedRounds: number;
  currentBead: number;
}

export function JapProgress({ todayCount, completedRounds, currentBead }: JapProgressProps) {
  const palette = useThemeStore((s) => s.palette);

  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Today&apos;s Jap</Text>
        <Text style={[styles.value, { color: palette.primary }]}>{todayCount}</Text>
      </View>
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Malas</Text>
        <Text style={[styles.value, { color: palette.secondary }]}>{completedRounds}</Text>
      </View>
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Bead</Text>
        <Text style={[styles.value, { color: palette.accent }]}>{currentBead}/108</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    width: '100%',
    shadowColor: theme.colors.darkBrown,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 19,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
