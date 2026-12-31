import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LotusDivider } from '../src/components/artwork/DevotionalArtwork';
import { DailyShlokBook } from '../src/components/home/DailyShlokBook';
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

const HERO_IMAGE = require('../assets/images/hero-radha-krishna.jpg');
const TEMPLE_IMAGE = require('../assets/images/temple-vrindavan.jpg');

const SHORTCUTS = [
  { route: '/jap', title: 'Naam Jap', desc: '108-bead mala counter', icon: 'flower-outline' as const },
  { route: '/granth', title: 'Granth', desc: 'Sacred scripture library', icon: 'book-outline' as const },
  { route: '/ai', title: 'Spiritual AI', desc: 'Verified passage guide', icon: 'sparkles-outline' as const },
  { route: '/more/panchang', title: 'Panchang', desc: 'Sample tithi & festivals', icon: 'calendar-outline' as const },
  { route: '/more/sankalp', title: 'Sankalp', desc: 'Gentle personal goals', icon: 'flag-outline' as const },
  { route: '/more/groups', title: 'Collective Jap', desc: 'Shared devotional count', icon: 'people-outline' as const },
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

      {/* Radha-Krishna / Vrindavan Hero Banner */}
      <View style={styles.heroWrapper}>
        <ImageBackground
          source={HERO_IMAGE}
          resizeMode="cover"
          style={styles.heroImage}
          imageStyle={styles.heroImageRadius}
        >
          <View style={styles.heroOverlay}>
            <View style={styles.heroHeader}>
              <Text style={styles.badge}>श्री राधा नाम • VRINDAVAN</Text>
              <Ionicons name="flower" size={18} color="#F2C272" />
            </View>
            <Text style={styles.greeting}>राधे राधे</Text>
            <Text style={styles.subtitle}>
              Begin your peaceful daily Naam Jap and immerse in verified spiritual wisdom.
            </Text>

            <Link href="/jap" asChild>
              <Pressable style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaPressed]}>
                <Ionicons name="play-circle" size={18} color="#392B25" />
                <Text style={styles.ctaText}>Start Naam Jap</Text>
              </Pressable>
            </Link>
          </View>
        </ImageBackground>
      </View>

      <LotusDivider />

      {/* Daily Jap Progress */}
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

      {/* Daily Devotional Shlok (Open Scripture Book) */}
      {dailyShlok && (
        <DailyShlokBook
          verse={dailyShlok.verse}
          granthTitle={dailyShlok.granthTitle}
          onReadMore={() => router.push(`/granth/${dailyShlok.verse.granthId}`)}
        />
      )}

      {/* Vrindavan Temple Spotlight Card */}
      <Pressable
        onPress={() => router.push('/granth')}
        style={({ pressed }) => [styles.templeWrapper, pressed && styles.ctaPressed]}
      >
        <ImageBackground
          source={TEMPLE_IMAGE}
          resizeMode="cover"
          style={styles.templeImage}
          imageStyle={styles.templeRadius}
        >
          <View style={styles.templeOverlay}>
            <Text style={styles.templeBadge}>SACRED KNOWLEDGE</Text>
            <Text style={styles.templeTitle}>Explore Dharmik Granth Library</Text>
            <Text style={styles.templeSub}>
              Bhagavad Gita, Upanishads, Ramcharitmanas &amp; Stotra samples
            </Text>
          </View>
        </ImageBackground>
      </Pressable>

      {/* Quick Access Grid */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.primary }]}>Quick Access</Text>
        <View style={styles.grid}>
          {SHORTCUTS.map((item) => (
            <Pressable
              key={item.route}
              onPress={() => router.push(item.route as never)}
              style={({ pressed }) => [
                styles.gridItem,
                { backgroundColor: palette.card, borderColor: palette.border },
                pressed && styles.cardPressed,
              ]}
            >
              <View style={[styles.gridIconWrap, { backgroundColor: `${palette.primary}12` }]}>
                <Ionicons name={item.icon} size={18} color={palette.primary} />
              </View>
              <Text style={[styles.gridTitle, { color: palette.text }]}>{item.title}</Text>
              <Text style={[styles.gridDesc, { color: palette.subtleText }]} numberOfLines={2}>
                {item.route === '/more/panchang' && panchang ? panchang.tithi : item.desc}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Granth Categories Preview */}
      {granths.length > 0 && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: palette.primary }]}>Granth Categories</Text>
            <Pressable onPress={() => router.push('/granth')}>
              <Text style={{ color: palette.secondary, fontSize: 12, fontWeight: '700' }}>
                View All →
              </Text>
            </Pressable>
          </View>
          <View style={styles.grid}>
            {granths.map((g) => (
              <Pressable
                key={g.id}
                onPress={() => router.push(`/granth/${g.id}`)}
                style={[
                  styles.granthChip,
                  { backgroundColor: palette.background, borderColor: palette.border },
                ]}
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
  content: { padding: 16, gap: 18, paddingBottom: 32 },
  errorBanner: { padding: 12, borderRadius: 12, borderWidth: 1 },
  errorText: { fontSize: 13, fontWeight: '600' },

  heroWrapper: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#392B25',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  heroImage: { width: '100%', minHeight: 205, justifyContent: 'center' },
  heroImageRadius: { borderRadius: 24 },
  heroOverlay: {
    backgroundColor: 'rgba(56, 23, 28, 0.56)',
    padding: 20,
    minHeight: 205,
    justifyContent: 'center',
  },
  heroHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, color: '#F2C272' },
  greeting: { fontSize: 32, fontWeight: '700', color: '#FFF8E7', marginTop: 6 },
  subtitle: { fontSize: 13, color: '#F8ECDC', marginTop: 6, lineHeight: 19, maxWidth: '88%' },
  ctaButton: {
    marginTop: 16,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F2C272',
  },
  ctaPressed: { opacity: 0.9 },
  cardPressed: { opacity: 0.85 },
  ctaText: { fontSize: 14, fontWeight: '700', color: '#392B25' },

  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 8,
    elevation: 1,
    shadowColor: '#392B25',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  shlokTag: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  shlokTitle: { fontSize: 15, fontWeight: '700' },
  sanskrit: { fontSize: 15, fontWeight: '600', lineHeight: 23 },
  meaning: { fontSize: 13, lineHeight: 19 },
  sourceText: { fontSize: 11, fontWeight: '600', marginTop: 2 },

  templeWrapper: { borderRadius: 20, overflow: 'hidden', elevation: 2 },
  templeImage: { width: '100%', height: 136, justifyContent: 'flex-end' },
  templeRadius: { borderRadius: 20 },
  templeOverlay: {
    backgroundColor: 'rgba(35, 21, 18, 0.52)',
    padding: 16,
    justifyContent: 'flex-end',
  },
  templeBadge: { fontSize: 10, fontWeight: '700', letterSpacing: 1.1, color: '#F2C272' },
  templeTitle: { fontSize: 18, fontWeight: '700', color: '#FFF8E7', marginTop: 2 },
  templeSub: { fontSize: 12, color: '#F2E5D5', marginTop: 2 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { width: '48%', borderRadius: 16, borderWidth: 1, padding: 13, gap: 5 },
  gridIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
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
