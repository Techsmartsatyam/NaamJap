import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActivityCalendarHeatmap } from '../../src/components/analytics/ActivityCalendarHeatmap';
import { DailyActivityBarChart } from '../../src/components/analytics/DailyActivityBarChart';
import { DailyGoalRing } from '../../src/components/analytics/DailyGoalRing';
import { ProgressLineChart } from '../../src/components/analytics/ProgressLineChart';
import { japRepository } from '../../src/database/japRepository';
import {
  aggregateDailyTotals,
  buildBarSeries,
  buildLineSeries,
  computeGoalStatus,
  computeInsights,
  computeOverviewStats,
  DAILY_GOAL_PREF_KEY,
  formatShortDate,
  getLocalDateKey,
} from '../../src/features/analytics/analyticsSelectors';
import { useJapStore } from '../../src/features/jap/japStore';
import type { DailyProgressRecord } from '../../src/features/jap/japTypes';
import { useThemeStore } from '../../src/theme/themeStore';
import { MALA_BEAD_COUNT } from '../../src/utils/constants';

export default function AnalyticsScreen() {
  const palette = useThemeStore((s) => s.palette);
  const storeTodayCount = useJapStore((s) => s.todayCount);

  const [rows, setRows] = useState<DailyProgressRecord[]>([]);
  const [goalTarget, setGoalTarget] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [barRange, setBarRange] = useState<7 | 30>(7);
  const [lineRange, setLineRange] = useState<'week' | 'month' | 'year'>('week');

  const todayKey = useMemo(() => getLocalDateKey(), []);

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [dailyRows, savedGoal] = await Promise.all([
        japRepository.getAllDailyProgress(),
        japRepository.getPreference(DAILY_GOAL_PREF_KEY),
      ]);
      setRows(dailyRows);
      const parsed = savedGoal ? parseInt(savedGoal, 10) : NaN;
      setGoalTarget(Number.isFinite(parsed) && parsed > 0 ? parsed : null);
    } catch {
      // Keep existing state safely on read error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(false);
  }, [loadAnalytics, storeTodayCount]);

  const handleSaveGoal = useCallback(async (target: number | null) => {
    setGoalTarget(target);
    try {
      await japRepository.setPreference(DAILY_GOAL_PREF_KEY, target ? String(target) : '');
    } catch {
      // Non-blocking preference save
    }
  }, []);

  const dailyTotals = useMemo(() => aggregateDailyTotals(rows), [rows]);
  const overview = useMemo(() => computeOverviewStats(dailyTotals, todayKey), [dailyTotals, todayKey]);
  const barSeries = useMemo(() => buildBarSeries(dailyTotals, todayKey, barRange), [dailyTotals, todayKey, barRange]);
  const lineSeries = useMemo(() => buildLineSeries(dailyTotals, todayKey, lineRange), [dailyTotals, todayKey, lineRange]);
  const goalStatus = useMemo(() => computeGoalStatus(overview.todayJap, goalTarget), [overview.todayJap, goalTarget]);
  const insights = useMemo(() => computeInsights(dailyTotals, overview), [dailyTotals, overview]);

  const malaPercent = Math.round((overview.currentMalaProgress / MALA_BEAD_COUNT) * 100);

  const overviewCards = useMemo(
    () => [
      { key: 'total', label: 'Total Naam Jap', value: overview.totalJap, icon: 'sparkles-outline' as const, color: palette.primary },
      { key: 'today', label: "Today's Jap", value: overview.todayJap, icon: 'sunny-outline' as const, color: palette.secondary },
      { key: 'malas', label: 'Completed Malas', value: overview.completedMalas, icon: 'radio-button-on-outline' as const, color: palette.accent },
      { key: 'days', label: 'Active Jap Days', value: overview.activeDays, icon: 'calendar-outline' as const, color: palette.primary },
      { key: 'streak', label: 'Current Streak', value: `${overview.currentStreak}d`, icon: 'flame-outline' as const, color: palette.secondary },
      { key: 'longest', label: 'Longest Streak', value: `${overview.longestStreak}d`, icon: 'trophy-outline' as const, color: palette.accent },
    ],
    [overview, palette]
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void loadAnalytics(true)} tintColor={palette.accent} />
      }
    >
      {/* Dashboard Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.primary }]}>Your Jap Journey</Text>
        <Text style={[styles.subtitle, { color: palette.subtleText }]}>
          Every quiet count, reflected from your saved SQLite sadhana record.
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={palette.accent} />
          <Text style={{ color: palette.subtleText, fontSize: 13 }}>Loading your saved stats…</Text>
        </View>
      ) : (
        <>
          {/* Overview Stat Cards */}
          <View style={styles.statsGrid}>
            {overviewCards.map((item) => (
              <View
                key={item.key}
                style={[styles.statCard, { backgroundColor: palette.card, borderColor: palette.border }]}
              >
                <View style={[styles.iconBadge, { backgroundColor: `${item.color}18` }]}>
                  <Ionicons name={item.icon} size={18} color={item.color} />
                </View>
                <Text style={[styles.statVal, { color: palette.text }]}>{item.value}</Text>
                <Text style={[styles.statLabel, { color: palette.subtleText }]} numberOfLines={2}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Daily Activity Bar Chart */}
          <DailyActivityBarChart
            range={barRange}
            onChangeRange={setBarRange}
            points={barSeries}
            palette={palette}
          />

          {/* Progress Line Chart */}
          <ProgressLineChart
            range={lineRange}
            onChangeRange={setLineRange}
            points={lineSeries}
            palette={palette}
          />

          {/* Daily Goal Circular Progress */}
          <DailyGoalRing goal={goalStatus} palette={palette} onSaveGoal={(t) => void handleSaveGoal(t)} />

          {/* Mala Analytics */}
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={styles.titleRow}>
              <Ionicons name="ellipse-outline" size={18} color={palette.accent} />
              <Text style={[styles.cardTitle, { color: palette.primary }]}>Mala Analytics</Text>
            </View>
            <Text style={[styles.malaExplain, { color: palette.subtleText }]}>
              One complete Mala equals {MALA_BEAD_COUNT} Naam Jap counts.
            </Text>

            <View style={styles.malaGrid}>
              <View style={[styles.malaMini, { backgroundColor: palette.background, borderColor: palette.border }]}>
                <Text style={[styles.malaVal, { color: palette.primary }]}>{overview.completedMalas}</Text>
                <Text style={[styles.malaLabel, { color: palette.subtleText }]}>Completed Malas</Text>
              </View>
              <View style={[styles.malaMini, { backgroundColor: palette.background, borderColor: palette.border }]}>
                <Text style={[styles.malaVal, { color: palette.accent }]}>
                  {overview.currentMalaProgress}/{MALA_BEAD_COUNT}
                </Text>
                <Text style={[styles.malaLabel, { color: palette.subtleText }]}>Current Mala</Text>
              </View>
              <View style={[styles.malaMini, { backgroundColor: palette.background, borderColor: palette.border }]}>
                <Text style={[styles.malaVal, { color: palette.secondary }]}>{overview.remainingToNextMala}</Text>
                <Text style={[styles.malaLabel, { color: palette.subtleText }]}>To Next Mala</Text>
              </View>
            </View>

            <View style={[styles.barTrack, { backgroundColor: palette.border }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${malaPercent}%`, backgroundColor: palette.accent },
                ]}
              />
            </View>
            <Text style={[styles.malaFooter, { color: palette.subtleText }]}>
              Lifetime total: {overview.totalJap} Jap ({malaPercent}% towards next Mala)
            </Text>
          </View>

          {/* Monthly Activity Calendar Heatmap */}
          <ActivityCalendarHeatmap dailyTotals={dailyTotals} todayKey={todayKey} palette={palette} />

          {/* Factual Insights */}
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={styles.titleRow}>
              <Ionicons name="bulb-outline" size={18} color={palette.accent} />
              <Text style={[styles.cardTitle, { color: palette.primary }]}>Sadhana Insights</Text>
            </View>

            {!insights.hasData ? (
              <Text style={[styles.emptyInsights, { color: palette.subtleText }]}>
                Insights will appear automatically once you record your first Naam Jap counts.
              </Text>
            ) : (
              <View style={styles.insightsList}>
                {insights.mostActiveDate ? (
                  <View style={styles.insightRow}>
                    <Text style={[styles.insightLabel, { color: palette.subtleText }]}>Most active day</Text>
                    <Text style={[styles.insightValue, { color: palette.text }]}>
                      {formatShortDate(insights.mostActiveDate)}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.insightRow}>
                  <Text style={[styles.insightLabel, { color: palette.subtleText }]}>Highest count in one day</Text>
                  <Text style={[styles.insightValue, { color: palette.primary }]}>
                    {insights.highestDayCount} Jap
                  </Text>
                </View>
                <View style={styles.insightRow}>
                  <Text style={[styles.insightLabel, { color: palette.subtleText }]}>Average per active day</Text>
                  <Text style={[styles.insightValue, { color: palette.text }]}>
                    {insights.averagePerActiveDay} Jap
                  </Text>
                </View>
                <View style={styles.insightRow}>
                  <Text style={[styles.insightLabel, { color: palette.subtleText }]}>Total active days</Text>
                  <Text style={[styles.insightValue, { color: palette.text }]}>{insights.totalActiveDays}</Text>
                </View>
                <View style={styles.insightRow}>
                  <Text style={[styles.insightLabel, { color: palette.subtleText }]}>Current / Longest streak</Text>
                  <Text style={[styles.insightValue, { color: palette.secondary }]}>
                    {insights.currentStreak}d / {insights.longestStreak}d
                  </Text>
                </View>
              </View>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  header: { gap: 4, paddingVertical: 4 },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: 0.2 },
  subtitle: { fontSize: 13, lineHeight: 19 },
  loadingWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 10 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  statCard: {
    width: '48.2%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  iconBadge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statVal: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 12, fontWeight: '600' },
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  malaExplain: { fontSize: 12.5 },
  malaGrid: { flexDirection: 'row', gap: 8 },
  malaMini: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 10, alignItems: 'center', gap: 2 },
  malaVal: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  malaLabel: { fontSize: 10.5, fontWeight: '600', textAlign: 'center' },
  barTrack: { height: 8, borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999 },
  malaFooter: { fontSize: 12, fontVariant: ['tabular-nums'] },
  emptyInsights: { fontSize: 13, lineHeight: 19 },
  insightsList: { gap: 8 },
  insightRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  insightLabel: { fontSize: 13 },
  insightValue: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
