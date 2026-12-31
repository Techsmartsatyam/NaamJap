import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LotusDivider } from '../../src/components/artwork/DevotionalArtwork';
import { SaveRecordAuthModal } from '../../src/components/auth/SaveRecordAuthModal';
import { CounterControls } from '../../src/components/jap/CounterControls';
import { JapCounter } from '../../src/components/jap/JapCounter';
import { JapProgress } from '../../src/components/jap/JapProgress';
import { VirtualMala } from '../../src/components/jap/VirtualMala';
import { useAuthStore } from '../../src/features/auth/authStore';
import { DevotionalCard } from '../../src/components/ui/DevotionalCard';
import { StatusBanner } from '../../src/components/ui/StatusBanner';
import { calculateMalaState } from '../../src/features/jap/japLogic';
import { useJapStore } from '../../src/features/jap/japStore';
import { useHaptics } from '../../src/hooks/useHaptics';
import { useVolumeUpJap } from '../../src/hooks/useVolumeUpJap';
import { useThemeStore } from '../../src/theme/themeStore';
import { theme } from '../../src/theme/theme';
import { DEFAULT_MANTRAS } from '../../src/utils/constants';

const JAP_BG_IMAGE = require('../../assets/images/jap-bg-lotus.jpg');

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
  const [roundBanner, setRoundBanner] = useState<number | null>(null);
  const activeMantra = DEFAULT_MANTRAS.find((m) => m.id === mantraId) || DEFAULT_MANTRAS[0];
  const mala = calculateMalaState(japCount, japCount);

  useEffect(() => {
    if (roundBanner === null) return;
    const timer = setTimeout(() => setRoundBanner(null), 3200);
    return () => clearTimeout(timer);
  }, [roundBanner]);

  const handleIncrement = useCallback(() => {
    const { accepted, justCompletedRound } = increment();
    if (!accepted) return;
    if (justCompletedRound) {
      triggerRoundComplete();
      setRoundBanner(Math.floor((japCount + 1) / 108));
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

  // Theme-aware subtle translucent overlay so the lotus mandala remains gentle & readable
  const backdropOverlay = palette.isDark
    ? 'rgba(24, 18, 16, 0.88)'
    : palette.id === 'radha_lavender'
      ? 'rgba(247, 243, 250, 0.78)'
      : 'rgba(255, 248, 231, 0.45)';

  return (
    <ImageBackground source={JAP_BG_IMAGE} resizeMode="cover" style={styles.bg}>
      <View style={[styles.overlay, { backgroundColor: backdropOverlay }]}>
        <ScrollView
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
                  accessibilityRole="button"
                  accessibilityLabel={`Select mantra ${m.label}`}
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.mantraChip,
                    {
                      backgroundColor: active ? palette.primary : `${palette.card}E8`,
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

          {roundBanner !== null ? (
            <StatusBanner
              variant="success"
              message={`108 Beads Completed! Mala #${roundBanner} offered at Shri Radha's feet.`}
            />
          ) : null}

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

          <LotusDivider />

          {/* Progress Summary */}
          <JapProgress
            todayCount={todayCount}
            completedRounds={completedRounds}
            currentBead={mala.currentBead}
          />

          {/* 108-Bead Virtual Mala */}
          <DevotionalCard
            style={{
              ...styles.malaCard,
              backgroundColor: `${palette.card}E6`,
              borderColor: palette.border,
            }}
          >
            <VirtualMala currentBead={mala.currentBead} completedRounds={completedRounds} />
          </DevotionalCard>

          <Pressable
            onPress={() => void handleSaveOnline()}
            accessibilityRole="button"
            accessibilityLabel="Save Records to Account"
            style={[
              styles.syncButton,
              { backgroundColor: `${palette.card}F0`, borderColor: palette.secondary },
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
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { flex: 1 },
  content: {
    padding: 16,
    gap: 16,
    alignItems: 'center',
    paddingBottom: 30,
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
  roundBanner: {
    width: '100%',
    backgroundColor: '#E6F2EF',
    borderColor: theme.colors.peacockGreen,
    borderWidth: 1,
    borderRadius: theme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  roundBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.peacockGreen,
    textAlign: 'center',
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  malaCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    width: '100%',
    alignItems: 'center',
    shadowColor: theme.colors.darkBrown,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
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
