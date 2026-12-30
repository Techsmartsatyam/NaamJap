import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../../theme/theme';

interface JapCounterProps {
  count: number;
  mantraLabel: string;
  mantraDevanagari: string;
  onIncrement: () => void;
}

export function JapCounter({
  count,
  mantraLabel,
  mantraDevanagari,
  onIncrement,
}: JapCounterProps) {
  return (
    <Pressable
      onPress={onIncrement}
      accessibilityRole="button"
      accessibilityLabel={`Tap to count ${mantraLabel}. Current count ${count}`}
      style={({ pressed }) => [styles.circle, pressed && styles.circlePressed]}
    >
      <Text style={styles.devanagari}>{mantraDevanagari}</Text>
      <Text style={styles.count}>{count}</Text>
      <Text style={styles.hint}>TAP TO COUNT</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: theme.colors.ivoryCard,
    borderWidth: 4,
    borderColor: theme.colors.maroon,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.darkBrown,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  circlePressed: {
    transform: [{ scale: 0.96 }],
    backgroundColor: '#FBF0D9',
  },
  devanagari: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.peacockGreen,
    marginBottom: 4,
  },
  count: {
    ...theme.typography.counter,
    color: theme.colors.maroon,
  },
  hint: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: theme.colors.subtleText,
    marginTop: 6,
  },
});
