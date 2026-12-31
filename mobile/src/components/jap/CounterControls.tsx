import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useJapThemeStore } from '../../features/jap/japThemeStore';

interface CounterControlsProps {
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
}

export function CounterControls({ canUndo, onUndo, onReset }: CounterControlsProps) {
  const palette = useJapThemeStore((s) => s.japPalette);

  const handleResetPress = () => {
    Alert.alert(
      'Reset Session Count?',
      'This will reset your current session counter to 0. Today’s total progress will remain saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: onReset },
      ]
    );
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onUndo}
        disabled={!canUndo}
        accessibilityRole="button"
        accessibilityLabel="Undo last Jap count"
        accessibilityState={{ disabled: !canUndo }}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: palette.isDark ? palette.card : 'rgba(255,253,247,0.9)',
            borderColor: palette.isDark ? palette.border : '#C9963B',
          },
          !canUndo && styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
      >
        <Ionicons name="arrow-undo-outline" size={16} color={palette.text} />
        <Text style={[styles.buttonText, { color: palette.text }]}>Undo</Text>
      </Pressable>

      <Pressable
        onPress={handleResetPress}
        accessibilityRole="button"
        accessibilityLabel="Reset current session count"
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: palette.isDark ? palette.card : 'rgba(255,253,247,0.9)',
            borderColor: palette.primary,
          },
          pressed && styles.buttonPressed,
        ]}
      >
        <Ionicons name="refresh-outline" size={16} color={palette.primary} />
        <Text style={[styles.buttonText, { color: palette.primary }]}>Reset Session</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  buttonDisabled: {
    opacity: 0.42,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
