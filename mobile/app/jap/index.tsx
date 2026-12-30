import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CounterControls } from '../../src/components/jap/CounterControls';
import { JapCounter } from '../../src/components/jap/JapCounter';
import { JapProgress } from '../../src/components/jap/JapProgress';
import { VirtualMala } from '../../src/components/jap/VirtualMala';
import { calculateMalaState } from '../../src/features/jap/japLogic';
import { useJapStore } from '../../src/features/jap/japStore';
import { useHaptics } from '../../src/hooks/useHaptics';
import { theme } from '../../src/theme/theme';
import { DEFAULT_MANTRAS } from '../../src/utils/constants';

export default function NaamJapScreen() {
  const {
    mantraId,
    japCount,
    completedRounds,
    todayCount,
    hapticsEnabled,
    historyStack,
    selectMantra,
    increment,
    undo,
    reset,
  } = useJapStore();

  const { triggerLight, triggerRoundComplete } = useHaptics(hapticsEnabled);
  const activeMantra = DEFAULT_MANTRAS.find((m) => m.id === mantraId) || DEFAULT_MANTRAS[0];
  const mala = calculateMalaState(japCount, japCount);

  const handleIncrement = () => {
    const { accepted, justCompletedRound } = increment();
    if (!accepted) return;
    if (justCompletedRound) {
      triggerRoundComplete();
    } else {
      triggerLight();
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Mantra Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.mantraRow}
      >
        {DEFAULT_MANTRAS.map((m) => {
          const active = m.id === mantraId;
          return (
            <Pressable
              key={m.id}
              onPress={() => void selectMantra(m.id)}
              style={[styles.mantraChip, active && styles.mantraChipActive]}
            >
              <Text style={[styles.mantraChipText, active && styles.mantraChipTextActive]}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Main Counter */}
      <View style={styles.centerBlock}>
        <JapCounter
          count={japCount}
          mantraLabel={activeMantra.label}
          mantraDevanagari={activeMantra.devanagari}
          onIncrement={handleIncrement}
        />
      </View>

      {/* Controls */}
      <CounterControls
        canUndo={historyStack.length > 0 || japCount > 0}
        onUndo={undo}
        onReset={reset}
      />

      {/* Progress Summary */}
      <JapProgress
        todayCount={todayCount}
        completedRounds={completedRounds}
        currentBead={mala.currentBead}
      />

      {/* 108-Bead Virtual Mala */}
      <View style={styles.malaCard}>
        <VirtualMala currentBead={mala.currentBead} completedRounds={completedRounds} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.ivory,
  },
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.lg,
    alignItems: 'center',
  },
  mantraRow: {
    gap: theme.spacing.sm,
    paddingVertical: 4,
  },
  mantraChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.ivoryCard,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  mantraChipActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  mantraChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.darkBrown,
  },
  mantraChipTextActive: {
    color: theme.colors.ivory,
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
  },
  malaCard: {
    backgroundColor: theme.colors.ivoryCard,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    width: '100%',
    alignItems: 'center',
  },
});
