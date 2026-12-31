import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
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
  const { width } = useWindowDimensions();
  const circleSize = Math.min(220, Math.max(176, Math.round(width * 0.52)));

  return (
    <Pressable
      onPress={onIncrement}
      accessibilityRole="button"
      accessibilityLabel={`Tap to count ${mantraLabel}. Current count ${count}`}
      style={({ pressed }) => [
        styles.circle,
        {
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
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
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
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
