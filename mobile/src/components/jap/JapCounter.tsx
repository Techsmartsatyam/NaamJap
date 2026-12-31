import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useJapThemeStore } from '../../features/jap/japThemeStore';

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
  const palette = useJapThemeStore((s) => s.japPalette);
  const { width } = useWindowDimensions();
  const haloSize = Math.min(228, Math.max(196, Math.round(width * 0.56)));
  const circleSize = haloSize - 20;

  return (
    <View
      style={[
        styles.outerHalo,
        {
          width: haloSize,
          height: haloSize,
          borderRadius: haloSize / 2,
          borderColor: palette.isDark ? 'rgba(232,163,75,0.45)' : 'rgba(201,150,59,0.5)',
          backgroundColor: palette.isDark ? 'rgba(36,27,24,0.45)' : 'rgba(255,253,247,0.55)',
        },
      ]}
    >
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
            backgroundColor: pressed ? palette.cardAlt : palette.isDark ? palette.card : '#FFFDF7',
            borderColor: palette.primary,
            shadowColor: palette.isDark ? '#000' : '#7A4E2A',
          },
          pressed && styles.circlePressed,
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.innerGoldRing,
            {
              borderRadius: (circleSize - 14) / 2,
              borderColor: palette.isDark ? 'rgba(232,163,75,0.3)' : 'rgba(201,150,59,0.35)',
            },
          ]}
        />
        <Text style={[styles.devanagari, { color: palette.secondary }]}>{mantraDevanagari}</Text>
        <Text style={[styles.count, { color: palette.primary }]}>{count}</Text>
        <View style={styles.hintRow}>
          <Text style={[styles.dot, { color: palette.accent }]}>•</Text>
          <Text style={[styles.hint, { color: palette.subtleText }]}>TAP TO COUNT</Text>
          <Text style={[styles.dot, { color: palette.accent }]}>•</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  outerHalo: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  circle: {
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    position: 'relative',
  },
  innerGoldRing: {
    position: 'absolute',
    top: 7,
    left: 7,
    right: 7,
    bottom: 7,
    borderWidth: 1,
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
    fontSize: 54,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    lineHeight: 60,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  dot: {
    fontSize: 10,
  },
  hint: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});
