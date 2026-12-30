import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { JapProgress } from '../src/components/jap/JapProgress';
import { calculateMalaState } from '../src/features/jap/japLogic';
import { useJapStore } from '../src/features/jap/japStore';
import { theme } from '../src/theme/theme';
import { DEFAULT_MANTRAS } from '../src/utils/constants';

export default function HomeScreen() {
  const { mantraId, japCount, completedRounds, todayCount } = useJapStore();
  const activeMantra = DEFAULT_MANTRAS.find((m) => m.id === mantraId) || DEFAULT_MANTRAS[0];
  const mala = calculateMalaState(japCount, japCount);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <Text style={styles.badge}>RADHA NAAM • PHASE 1</Text>
        <Text style={styles.greeting}>Radhe Radhe</Text>
        <Text style={styles.subtitle}>
          A peaceful, offline-first space for your daily Naam Jap and 108-bead mala practice.
        </Text>

        <Link href="/jap" asChild>
          <Pressable style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaPressed]}>
            <Text style={styles.ctaText}>Start Naam Jap</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Mantra: {activeMantra.label}</Text>
        <JapProgress
          todayCount={todayCount}
          completedRounds={completedRounds}
          currentBead={mala.currentBead}
        />
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Offline-First SQLite Persistence</Text>
        <Text style={styles.infoBody}>
          Your Naam Jap counts, completed malas, and daily progress are saved locally on your device
          using Expo SQLite—no internet connection required.
        </Text>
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
  },
  heroCard: {
    backgroundColor: theme.colors.maroon,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: theme.colors.saffron,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.ivory,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#F5E6D3',
    marginTop: 6,
    lineHeight: 20,
  },
  ctaButton: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.saffron,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    alignSelf: 'flex-start',
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.darkBrown,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.maroon,
  },
  infoCard: {
    backgroundColor: theme.colors.ivoryCard,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.peacockGreen,
    marginBottom: 4,
  },
  infoBody: {
    fontSize: 13,
    color: theme.colors.subtleText,
    lineHeight: 19,
  },
});
