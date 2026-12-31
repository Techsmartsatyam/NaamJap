import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  LotusDivider,
  RadhaKrishnaHeroIllustration,
} from '../src/components/artwork/DevotionalArtwork';
import { JapProgress } from '../src/components/jap/JapProgress';
import { DevotionalCard } from '../src/components/ui/DevotionalCard';
import { SectionHeader } from '../src/components/ui/SectionHeader';
import { StatusBanner } from '../src/components/ui/StatusBanner';
import { calculateMalaState } from '../src/features/jap/japLogic';
import { useJapStore } from '../src/features/jap/japStore';
import { apiFetch } from '../src/services/contentApi';
import { useThemeStore } from '../src/theme/themeStore';
import { theme } from '../src/theme/theme';
import type { Granth, PanchangDay, Verse } from '../src/types';
import { DEFAULT_MANTRAS, MALA_BEAD_COUNT } from '../src/utils/constants';

const SHORTCUTS = [
  { route: '/more/sankalp', title: 'Sankalp', desc: 'Personal goals without pressure', icon: 'flag-outline' as const },
  { route: '/more/audio', title: 'Audio', desc: 'Bhajan, Aarti & Mantra metadata', icon: 'musical-notes-outline' as const },
  { route: '/more/panchang', title: 'Panchang', desc: 'Sample Panchang & festivals', icon: 'calendar-outline' as const },
  { route: '/ai', title: 'Spiritual AI', desc: 'Deterministic passage lookup', icon: 'sparkles-outline' as const },
  { route: '/more/quiz', title: 'Quiz', desc: 'Verified sample questions', icon: 'help-circle-outline' as const },
  { route: '/more/groups', title: 'Collective Jap', desc: 'Shared devotional counts', icon: 'people-outline' as const },
];

export default function HomeScreen() {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);
  const { mantraId, japCount, completedRounds, todayCount, loading, initialized, error } =
    useJapStore();
  const activeMantra = DEFAULT_MANTRAS.find((m) => m.id === mantraId) || DEFAULT_MANTRAS[0];
  const mala = calculateMalaState(japCount, japCount);
  const malaProgressPct = Math.round((mala.currentBead / MALA_BEAD_COUNT) * 100);

  const [dailyShlok, setDailyShlok] = useState<{ verse: Verse; granthTitle: string } | null>(null);
  const [granths, setGranths] = useState<Granth[]>([]);
  const [panchang, setPanchang] = useState<PanchangDay | null>(null);

  useEffect(() => {
    apiFetch<{ verse: Verse; granthTitle: string } | null>('/content/daily-shlok')
      .then(setDailyShlok)
      .catch(() => {});
    apiFetch<Granth[]>('/content/granths')
      .then((list) => setGranths(list.slice(0, 4)))
      .catch(() => {});
    apiFetch<{ allSampleDates: PanchangDay[] }>('/content/panchang')
      .then((res) => setPanchang(res.allSampleDates[0] || null))
      .catch(() => {});
  }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {loading && !initialized ? (
        <StatusBanner variant="loading" message="Loading your Naam Jap progress..." />
      ) : null}

      {error ? <StatusBanner variant="error" message={`Storage notice: ${error}`} /> : null}

      {/* Hero Welcome Banner */}
      <View style={[styles.heroCard, { backgroundColor: palette.heroBg }]}>
        <View style={styles.heroRow}>
          <View style={styles.heroTextCol}>
            <Text style={[styles.badge, { color: palette.accent }]}>RADHA NAAM â€¢ DAILY PRACTICE</Text>
            <Text style={[styles.greeting, { color: palette.heroText }]}>Radhe Radhe</Text>
            <Text style={[styles.devanagariMantra, { color: palette.accent }]}>
              {activeMantra.devanagari}
            </Text>
            <Text style={[styles.subtitle, { color: palette.heroSubtext }]}>
              Your peaceful space for Naam Jap, verified spiritual reading, personal reflection, and
              mindful devotion.
            </Text>
          </View>
          <RadhaKrishnaHeroIllustration size={96} />
        </View>

        <Link href="/jap" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start Naam Jap"
            style={({ pressed }) => [
              styles.ctaButton,
              { backgroundColor: palette.accent },
              pressed && styles.ctaPressed,
            ]}
          >
            <Ionicons name="play-circle-outline" size={18} color="#2D2233" />
            <Text style={styles.ctaText}>Start Naam Jap â†’</Text>
          </Pressable>
        </Link>
      </View>

      <LotusDivider />

      {/* Active Mantra & Stats */}
      <View style={styles.section}>
        <SectionHeader title="Active Mantra" badge={activeMantra.label} />
        <JapProgress
          todayCount={todayCount}
          completedRounds={completedRounds}
          currentBead={mala.currentBead}
        />

        <DevotionalCard style={styles.progressBarCard}>
          <View style={styles.progressBarHeader}>
            <Text style={styles.progressBarLabel}>Current Mala Progress</Text>
            <Text style={styles.progressBarValue}>
              {mala.currentBead} / {MALA_BEAD_COUNT} beads ({malaProgressPct}%)
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${malaProgressPct}%` }]} />
          </View>
        </DevotionalCard>
      </View>

      {/* Daily Shlok */}
      {dailyShlok && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.shlokTag, { color: palette.primary }]}>
            DAILY SHLOK â€¢ VERIFIED SAMPLE
          </Text>
          <Text style={[styles.shlokTitle, { color: palette.text }]}>{dailyShlok.granthTitle}</Text>
          {dailyShlok.verse.sanskrit ? (
            <Text style={[styles.sanskrit, { color: palette.primary }]}>
              {dailyShlok.verse.sanskrit}
            </Text>
          ) : null}
          <Text style={[styles.meaning, { color: palette.text }]}>
            {dailyShlok.verse.hindiMeaning}
          </Text>
          <Text style={[styles.meaning, { color: palette.subtleText }]}>
            {dailyShlok.verse.englishMeaning}
          </Text>
          <Text style={[styles.sourceText, { color: palette.secondary }]}>
            Source: {dailyShlok.verse.sourceEdition}
          </Text>
        </View>
      )}

      {/* Shortcuts Grid */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.primary }]}>Explore Features</Text>
        <View style={styles.grid}>
          {SHORTCUTS.map((item) => (
            <Pressable
              key={item.route}
              onPress={() => router.push(item.route as never)}
              style={[styles.gridItem, { backgroundColor: palette.card, borderColor: palette.border }]}
            >
              <Ionicons name={item.icon} size={20} color={palette.primary} />
              <Text style={[styles.gridTitle, { color: palette.text }]}>{item.title}</Text>
              <Text style={[styles.gridDesc, { color: palette.subtleText }]}>
                {item.route === '/more/panchang' && panchang
                  ? `${panchang.tithi}`
                  : item.desc}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Granth Categories Preview */}
      {granths.length > 0 && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: palette.primary }]}>Granth Library</Text>
            <Pressable onPress={() => router.push('/granth')}>
              <Text style={{ color: palette.secondary, fontSize: 12, fontWeight: '600' }}>
                View All â†’
              </Text>
            </Pressable>
          </View>
          <View style={styles.grid}>
            {granths.map((g) => (
              <Pressable
                key={g.id}
                onPress={() => router.push(`/granth/${g.id}`)}
                style={[styles.granthChip, { backgroundColor: palette.background, borderColor: palette.border }]}
              >
                <Text style={{ color: palette.primary, fontSize: 11, fontWeight: '700' }}>
                  {g.category}
                </Text>
                <Text numberOfLines={1} style={{ color: palette.subtleText, fontSize: 11 }}>
                  {g.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <DevotionalCard>
        <Text style={styles.infoTitle}>Offline-First SQLite Persistence</Text>
        <Text style={styles.infoBody}>
          Your Naam Jap counts, completed malas, and daily progress are saved locally on your device
          using Expo SQLiteâ€”no internet connection required.
        </Text>
      </DevotionalCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 28 },
  errorBanner: { padding: 12, borderRadius: 12, borderWidth: 1 },
  errorText: { fontSize: 13, fontWeight: '600' },
  heroCard: { borderRadius: 22, padding: 20 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  greeting: { fontSize: 28, fontWeight: '700', marginTop: 6 },
  subtitle: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  ctaButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ctaPressed: { opacity: 0.9 },
  ctaText: { fontSize: 15, fontWeight: '700', color: '#2D2233' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 8 },
  shlokTag: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  shlokTitle: { fontSize: 15, fontWeight: '700' },
  sanskrit: { fontSize: 15, fontWeight: '600', lineHeight: 23 },
  meaning: { fontSize: 13, lineHeight: 19 },
  sourceText: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { width: '48%', borderRadius: 16, borderWidth: 1, padding: 12, gap: 4 },
  gridTitle: { fontSize: 13, fontWeight: '700' },
  gridDesc: { fontSize: 11, lineHeight: 15 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  granthChip: { width: '48%', borderRadius: 12, borderWidth: 1, padding: 10, gap: 2 },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.sm },
  heroTextCol: { flex: 1 },
  devanagariMantra: { fontSize: 16, fontWeight: '600', marginTop: 4 },
  progressBarCard: { padding: theme.spacing.md, gap: theme.spacing.xs },
  progressBarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressBarLabel: { fontSize: 12, fontWeight: '600', color: theme.colors.subtleText },
  progressBarValue: { fontSize: 12, fontWeight: '700', color: theme.colors.maroon },
  progressTrack: { height: 8, backgroundColor: '#EFE4CE', borderRadius: theme.radius.full, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%', backgroundColor: theme.colors.peacockGreen, borderRadius: theme.radius.full },
  infoTitle: { fontSize: 14, fontWeight: '700', color: theme.colors.peacockGreen, marginBottom: 4 },
  infoBody: { fontSize: 13, color: theme.colors.subtleText, lineHeight: 19 },
});
