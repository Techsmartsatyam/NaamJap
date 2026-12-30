import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme/theme';

interface CounterControlsProps {
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
}

export function CounterControls({ canUndo, onUndo, onReset }: CounterControlsProps) {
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
        style={({ pressed }) => [
          styles.button,
          !canUndo && styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={styles.buttonText}>Undo</Text>
      </Pressable>

      <Pressable
        onPress={handleResetPress}
        style={({ pressed }) => [styles.button, styles.resetButton, pressed && styles.buttonPressed]}
      >
        <Text style={[styles.buttonText, styles.resetText]}>Reset Session</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    justifyContent: 'center',
  },
  button: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.ivoryCard,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  resetButton: {
    borderColor: theme.colors.maroon,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.darkBrown,
  },
  resetText: {
    color: theme.colors.maroon,
  },
});
