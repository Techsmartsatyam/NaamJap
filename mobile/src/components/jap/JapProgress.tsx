import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import { useThemeStore } from '../../theme/themeStore';
import { theme } from '../../theme/theme';

interface JapProgressProps {
  todayCount: number;
  completedRounds: number;
  currentBead: number;
  paletteOverride?: ThemePalette;
}

export function JapProgress({
  todayCount,
  completedRounds,
  currentBead,
  paletteOverride,
}: JapProgressProps) {
  const globalPalette = useThemeStore((s) => s.palette);
  const palette = paletteOverride || globalPalette;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.isDark ? palette.card : 'rgba(255,253,247,0.88)',
          borderColor: palette.isDark ? palette.border : 'rgba(201,150,59,0.5)',
        },
      ]}
    >
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Today&apos;s Jap</Text>
        <Text style={[styles.value, { color: palette.primary }]}>{todayCount}</Text>
      </View>
      <View
        style={[
          styles.divider,
          { backgroundColor: palette.isDark ? palette.border : 'rgba(201,150,59,0.35)' },
        ]}
      />
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Malas</Text>
        <Text style={[styles.value, { color: palette.secondary }]}>{completedRounds}</Text>
      </View>
      <View
        style={[
          styles.divider,
          { backgroundColor: palette.isDark ? palette.border : 'rgba(201,150,59,0.35)' },
        ]}
      />
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Bead</Text>
        <Text style={[styles.value, { color: palette.isDark ? palette.accent : '#B8842E' }]}>
          {currentBead}/108
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 13,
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
    fontWeight: '500',
  },
  value: {
    fontSize: 19,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
