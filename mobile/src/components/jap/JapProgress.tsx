import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme/theme';

interface JapProgressProps {
  todayCount: number;
  completedRounds: number;
  currentBead: number;
}

export function JapProgress({ todayCount, completedRounds, currentBead }: JapProgressProps) {
  return (
    <View style={styles.card}>
      <View style={styles.stat}>
        <Text style={styles.label}>Today&apos;s Jap</Text>
        <Text style={styles.value}>{todayCount}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.stat}>
        <Text style={styles.label}>Malas</Text>
        <Text style={[styles.value, { color: theme.colors.peacockGreen }]}>{completedRounds}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.stat}>
        <Text style={styles.label}>Current Bead</Text>
        <Text style={[styles.value, { color: theme.colors.saffron }]}>{currentBead}/108</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: theme.colors.ivoryCard,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    width: '100%',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: theme.colors.border,
  },
  label: {
    fontSize: 12,
    color: theme.colors.subtleText,
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.maroon,
  },
});
