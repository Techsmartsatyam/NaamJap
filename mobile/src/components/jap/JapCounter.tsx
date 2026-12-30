import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useThemeStore } from '../../theme/themeStore';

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
  const palette = useThemeStore((s) => s.palette);

  return (
    <Pressable
      onPress={onIncrement}
      accessibilityRole="button"
      accessibilityLabel={`Tap to count ${mantraLabel}. Current count ${count}`}
      style={({ pressed }) => [
        styles.circle,
        {
          backgroundColor: pressed ? palette.cardAlt : palette.card,
          borderColor: palette.primary,
          shadowColor: palette.text,
        },
        pressed && styles.circlePressed,
      ]}
    >
      <Text style={[styles.devanagari, { color: palette.secondary }]}>{mantraDevanagari}</Text>
      <Text style={[styles.count, { color: palette.primary }]}>{count}</Text>
      <Text style={[styles.hint, { color: palette.subtleText }]}>TAP TO COUNT</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 186,
    height: 186,
    borderRadius: 93,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  circlePressed: {
    transform: [{ scale: 0.96 }],
  },
  devanagari: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  count: {
    fontSize: 48,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  hint: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 4,
  },
});
