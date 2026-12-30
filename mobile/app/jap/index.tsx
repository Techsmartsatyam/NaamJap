import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SaveRecordAuthModal } from '../../src/components/auth/SaveRecordAuthModal';
import { CounterControls } from '../../src/components/jap/CounterControls';
import { JapCounter } from '../../src/components/jap/JapCounter';
import { JapProgress } from '../../src/components/jap/JapProgress';
import { VirtualMala } from '../../src/components/jap/VirtualMala';
import { useAuthStore } from '../../src/features/auth/authStore';
import { calculateMalaState } from '../../src/features/jap/japLogic';
import { useJapStore } from '../../src/features/jap/japStore';
import { useHaptics } from '../../src/hooks/useHaptics';
import { useVolumeUpJap } from '../../src/hooks/useVolumeUpJap';
import { useThemeStore } from '../../src/theme/themeStore';
import { DEFAULT_MANTRAS } from '../../src/utils/constants';

export default function NaamJapScreen() {
  const palette = useThemeStore((s) => s.palette);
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

  const handleIncrement = useCallback(() => {
    const { accepted, justCompletedRound } = increment();
    if (!accepted) return;
    if (justCompletedRound) {
      triggerRoundComplete();
    } else {
      triggerLight();
    }
  }, [increment, triggerLight, triggerRoundComplete]);

  const { isNativeSupported } = useVolumeUpJap(handleIncrement);
  const { status: authStatus, syncCurrentJapToAccount } = useAuthStore();
  const [authModalVisible, setAuthModalVisible] = useState(false);

  const handleSaveOnline = async () => {
    if (authStatus !== 'authenticated') {
      setAuthModalVisible(true);
      return;
    }
    const res = await syncCurrentJapToAccount();
    Alert.alert(res.ok ? 'Saved' : 'Sync Notice', res.message);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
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
              style={[
                styles.mantraChip,
                {
                  backgroundColor: active ? palette.primary : palette.card,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.mantraChipText,
                  { color: active ? palette.heroText : palette.text },
                ]}
              >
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
      <View
        style={[
          styles.malaCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <VirtualMala currentBead={mala.currentBead} completedRounds={completedRounds} />
      </View>

      <Pressable
        onPress={() => void handleSaveOnline()}
        style={[
          styles.syncButton,
          { backgroundColor: palette.card, borderColor: palette.secondary },
        ]}
      >
        <Ionicons name="cloud-upload-outline" size={16} color={palette.secondary} />
        <Text style={[styles.syncButtonText, { color: palette.secondary }]}>
          Save Records to Account
        </Text>
      </Pressable>

      <Text style={[styles.volumeNote, { color: palette.subtleText }]}>
        {isNativeSupported
          ? 'Physical Volume Up button active on this screen.'
          : 'Physical Volume Up requires an Android Development Build (not supported in Expo Go).'}
      </Text>

      <SaveRecordAuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
    alignItems: 'center',
    paddingBottom: 28,
  },
  mantraRow: {
    gap: 8,
    paddingVertical: 2,
  },
  mantraChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  mantraChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  malaCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    width: '100%',
    alignItems: 'center',
  },
  volumeNote: {
    fontSize: 11,
    textAlign: 'center',
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  syncButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
