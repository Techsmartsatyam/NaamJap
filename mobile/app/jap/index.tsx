import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SaveRecordAuthModal } from '../../src/components/auth/SaveRecordAuthModal';
import { JapProgress } from '../../src/components/jap/JapProgress';
import { JapThemeModal } from '../../src/components/jap/JapThemeModal';
import { MantraModal } from '../../src/components/jap/MantraModal';
import { NaamChamberSlider } from '../../src/components/jap/NaamChamberSlider';
import { ThemeArtworkBackdrop } from '../../src/components/jap/ThemeArtworkBackdrop';
import { UnifiedJapMala } from '../../src/components/jap/UnifiedJapMala';
import { StatusBanner } from '../../src/components/ui/StatusBanner';
import { useAuthStore } from '../../src/features/auth/authStore';
import { calculateMalaState } from '../../src/features/jap/japLogic';
import { useJapStore } from '../../src/features/jap/japStore';
import { useJapThemeStore } from '../../src/features/jap/japThemeStore';
import { useHaptics } from '../../src/hooks/useHaptics';
import { useVolumeUpJap } from '../../src/hooks/useVolumeUpJap';
import { voiceService } from '../../src/services/voiceService';
import { DEFAULT_MANTRAS, MALA_BEAD_COUNT } from '../../src/utils/constants';

export default function NaamJapScreen() {
  const { japThemeId, japPalette: palette, loadJapTheme, setJapTheme } = useJapThemeStore();
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [mantraModalVisible, setMantraModalVisible] = useState(false);
  const [roundBanner, setRoundBanner] = useState<number | null>(null);

  useEffect(() => {
    void loadJapTheme();
  }, [loadJapTheme]);

  const {
    mantraId,
    customMantras,
    japCount,
    completedRounds,
    todayCount,
    sessionStartTime,
    hapticsEnabled,
    voiceEnabled,
    historyStack,
    selectMantra,
    addCustomMantra,
    updateCustomMantra,
    deleteCustomMantra,
    increment,
    undo,
    reset,
    toggleVoice,
  } = useJapStore();

  const { triggerLight, triggerRoundComplete } = useHaptics(hapticsEnabled);
  const allMantras = [...DEFAULT_MANTRAS, ...customMantras];
  const activeMantra = allMantras.find((m) => m.id === mantraId) || DEFAULT_MANTRAS[0];
  const mala = calculateMalaState(japCount, japCount);
  const canUndo = historyStack.length > 0 || japCount > 0;

  useEffect(() => {
    if (roundBanner === null) return;
    const timer = setTimeout(() => setRoundBanner(null), 3200);
    return () => clearTimeout(timer);
  }, [roundBanner]);

  const handleIncrement = useCallback(() => {
    const tapReceivedAt =
      typeof globalThis.performance?.now === 'function'
        ? globalThis.performance.now()
        : Date.now();
    const { accepted, justCompletedRound } = increment();
    const counterUpdatedAt =
      typeof globalThis.performance?.now === 'function'
        ? globalThis.performance.now()
        : Date.now();
    if (!accepted) return;

    const state = useJapStore.getState();
    if (justCompletedRound) {
      triggerRoundComplete();
      setRoundBanner(Math.floor(state.japCount / MALA_BEAD_COUNT));
    } else {
      triggerLight();
    }

    // Read authoritative mantra and voice toggle directly from store (zero stale closures)
    if (state.voiceEnabled) {
      const currentMantras = [...DEFAULT_MANTRAS, ...state.customMantras];
      const currentMantra = currentMantras.find((m) => m.id === state.mantraId);
      voiceService.speakMantra(currentMantra, { tapReceivedAt, counterUpdatedAt });
    }
  }, [increment, triggerLight, triggerRoundComplete]);

  // Prepare TTS voice whenever selection changes
  useEffect(() => {
    void voiceService.prepare(mantraId);
  }, [mantraId]);

  // Stop voice playback when leaving the Naam Jap screen
  useEffect(() => {
    return () => {
      voiceService.dispose();
    };
  }, []);

  const { isNativeSupported } = useVolumeUpJap(handleIncrement);
  const { status: authStatus, syncCurrentJapToAccount } = useAuthStore();
  const [authModalVisible, setAuthModalVisible] = useState(false);

  const handleResetPress = () => {
    Alert.alert(
      'Reset Session Count?',
      'This will reset your current session counter to 0. Today’s total progress will remain saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: reset },
      ]
    );
  };

  const handleSessionInfo = () => {
    const started = new Date(sessionStartTime).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    Alert.alert(
      'Current Session',
      `Mantra: ${activeMantra.label}\nSession Count: ${japCount}\nCompleted Malas: ${completedRounds}\nToday's Total: ${todayCount}\nStarted: ${started}`
    );
  };

  const handleSaveOnline = async () => {
    if (authStatus !== 'authenticated') {
      setAuthModalVisible(true);
      return;
    }
    const res = await syncCurrentJapToAccount();
    Alert.alert(res.ok ? 'Saved' : 'Sync Notice', res.message);
  };

  const btnBg = palette.isDark ? `${palette.card}E8` : 'rgba(255, 253, 247, 0.9)';

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      {/* Full-page photorealistic devotional background */}
      <ThemeArtworkBackdrop themeId={japThemeId} palette={palette} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Premium Central-Chamber Naam Selection Slider */}
        <NaamChamberSlider
          mantras={allMantras}
          activeMantraId={activeMantra.id}
          palette={palette}
          onSelectMantra={(id) => void selectMantra(id)}
        />

        {roundBanner !== null ? (
          <StatusBanner
            variant="success"
            message={`108 Beads Completed! Mala #${roundBanner} offered at Shri Radha's feet.`}
          />
        ) : null}

        {/* Unified Interactive Counter + 108-Bead Mala (Mantra displayed inside upper portion of circle) */}
        <View style={styles.centerBlock}>
          <UnifiedJapMala
            count={japCount}
            currentBead={mala.currentBead}
            completedRounds={completedRounds}
            mantraLabel={activeMantra.label}
            mantraDevanagari={activeMantra.devanagari}
            onIncrement={handleIncrement}
          />
        </View>

        {/* Unified Bottom Control Bar: Theme Change, Mantra Select, Undo, Reset, Voice, Session */}
        <View
          style={[
            styles.controlsCard,
            {
              backgroundColor: palette.isDark
                ? 'rgba(22, 33, 56, 0.84)'
                : 'rgba(255, 253, 247, 0.86)',
              borderColor: palette.isDark ? palette.border : `${palette.accent}66`,
            },
          ]}
        >
          {/* Row 1: Theme Change & Mantra Select */}
          <View style={styles.controlRow}>
            <Pressable
              onPress={() => setThemeModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Theme Change"
              style={({ pressed }) => [
                styles.controlBtn,
                styles.controlBtnWide,
                { backgroundColor: btnBg, borderColor: palette.accent },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="color-palette-outline" size={17} color={palette.primary} />
              <Text style={[styles.controlText, { color: palette.primary }]} numberOfLines={1}>
                Theme Change
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMantraModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Mantra Select"
              style={({ pressed }) => [
                styles.controlBtn,
                styles.controlBtnWide,
                { backgroundColor: btnBg, borderColor: palette.secondary },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="sparkles-outline" size={17} color={palette.secondary} />
              <Text style={[styles.controlText, { color: palette.secondary }]} numberOfLines={1}>
                Mantra Select
              </Text>
            </Pressable>
          </View>

          {/* Row 2: Undo, Reset, Voice, Session */}
          <View style={styles.controlRow}>
            <Pressable
              onPress={undo}
              disabled={!canUndo}
              accessibilityRole="button"
              accessibilityLabel="Undo"
              style={({ pressed }) => [
                styles.controlBtn,
                styles.controlBtnSmall,
                { backgroundColor: btnBg, borderColor: palette.border },
                !canUndo && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="arrow-undo-outline" size={16} color={palette.text} />
              <Text style={[styles.controlText, { color: palette.text }]}>Undo</Text>
            </Pressable>

            <Pressable
              onPress={handleResetPress}
              accessibilityRole="button"
              accessibilityLabel="Reset"
              style={({ pressed }) => [
                styles.controlBtn,
                styles.controlBtnSmall,
                { backgroundColor: btnBg, borderColor: palette.primary },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="refresh-outline" size={16} color={palette.primary} />
              <Text style={[styles.controlText, { color: palette.primary }]}>Reset</Text>
            </Pressable>

            <Pressable
              onPress={toggleVoice}
              accessibilityRole="button"
              accessibilityState={{ selected: voiceEnabled }}
              accessibilityLabel={voiceEnabled ? 'Turn voice off' : 'Turn voice on'}
              style={({ pressed }) => [
                styles.controlBtn,
                styles.controlBtnSmall,
                {
                  backgroundColor: voiceEnabled ? `${palette.accent}33` : btnBg,
                  borderColor: voiceEnabled ? palette.accent : palette.border,
                },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={voiceEnabled ? 'volume-high-outline' : 'volume-mute-outline'}
                size={16}
                color={voiceEnabled ? palette.primary : palette.subtleText}
              />
              <Text
                style={[
                  styles.controlTextSmall,
                  { color: voiceEnabled ? palette.primary : palette.subtleText },
                ]}
                numberOfLines={1}
              >
                {voiceEnabled ? 'Voice On' : 'Voice Off'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSessionInfo}
              accessibilityRole="button"
              accessibilityLabel="Session"
              style={({ pressed }) => [
                styles.controlBtn,
                styles.controlBtnSmall,
                { backgroundColor: btnBg, borderColor: palette.accent },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="time-outline" size={16} color={palette.text} />
              <Text style={[styles.controlText, { color: palette.text }]}>Session</Text>
            </Pressable>
          </View>
        </View>

        {/* Daily & Session Progress Summary */}
        <JapProgress
          todayCount={todayCount}
          completedRounds={completedRounds}
          currentBead={mala.currentBead}
          paletteOverride={palette}
        />

        {/* Account-backed Save Gate */}
        <Pressable
          onPress={() => void handleSaveOnline()}
          style={[
            styles.syncButton,
            { backgroundColor: btnBg, borderColor: palette.secondary },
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
        <JapThemeModal
          visible={themeModalVisible}
          currentThemeId={japThemeId}
          onApply={(nextId) => {
            void setJapTheme(nextId);
            setThemeModalVisible(false);
          }}
          onCancel={() => setThemeModalVisible(false)}
        />
        <MantraModal
          visible={mantraModalVisible}
          activeMantraId={mantraId}
          customMantras={customMantras}
          onSelect={(id) => void selectMantra(id)}
          onAdd={addCustomMantra}
          onUpdate={updateCustomMantra}
          onDelete={deleteCustomMantra}
          onClose={() => setMantraModalVisible(false)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 12,
    alignItems: 'center',
  },
  centerBlock: {
    width: '100%',
    height: 356,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 0,
    flexShrink: 0,
  },
  controlsCard: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  controlBtnWide: {
    flex: 1,
  },
  controlBtnSmall: {
    flex: 1,
    paddingHorizontal: 6,
    gap: 4,
  },
  controlText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  controlTextSmall: {
    fontSize: 11,
    fontWeight: '700',
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.42 },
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
