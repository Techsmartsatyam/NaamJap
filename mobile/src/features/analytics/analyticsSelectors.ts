import { MALA_BEAD_COUNT } from '../../utils/constants';
import type { DailyProgressRecord } from '../jap/japTypes';

export const DAILY_GOAL_PREF_KEY = 'daily_jap_goal';

export interface OverviewStats {
  totalJap: number;
  todayJap: number;
  completedMalas: number;
  currentMalaProgress: number;
  remainingToNextMala: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
}

export interface ChartPoint {
  key: string;
  label: string;
  fullLabel: string;
  value: number;
}

export interface CalendarCell {
  key: string;
  day: number | null;
  count: number;
  intensity: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
  isToday: boolean;
}

export interface FactualInsights {
  hasData: boolean;
  mostActiveDate: string | null;
  highestDayCount: number;
  averagePerActiveDay: number;
  totalActiveDays: number;
  currentStreak: number;
  longestStreak: number;
}

export interface GoalStatus {
  hasGoal: boolean;
  target: number;
  current: number;
  percent: number;
  remaining: number;
  completed: boolean;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map((n) => Number(n));
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysToKey(key: string, deltaDays: number): string {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

export function formatShortDate(key: string): string {
  const dt = parseDateKey(key);
  return `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]}`;
}

/**
 * Aggregate daily_progress rows per date key.
 * Deduplicates by (date, mantraId) if duplicate rows ever arrive.
 */
export function aggregateDailyTotals(rows: DailyProgressRecord[]): Map<string, number> {
  const byDateMantra = new Map<string, number>();
  for (const row of rows) {
    if (!row.date) continue;
    const count = Math.max(0, Math.floor(Number(row.count) || 0));
    const compositeKey = `${row.date}__${row.mantraId}`;
    const prev = byDateMantra.get(compositeKey) ?? 0;
    byDateMantra.set(compositeKey, Math.max(prev, count));
  }

  const dailyTotals = new Map<string, number>();
  for (const [compositeKey, count] of byDateMantra.entries()) {
    const dateKey = compositeKey.split('__')[0];
    dailyTotals.set(dateKey, (dailyTotals.get(dateKey) ?? 0) + count);
  }
  return dailyTotals;
}

export function computeStreaks(
  dailyTotals: Map<string, number>,
  todayKey: string
): { currentStreak: number; longestStreak: number } {
  const activeDates = Array.from(dailyTotals.entries())
    .filter(([, count]) => count > 0)
    .map(([date]) => date)
    .sort();

  if (activeDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Longest consecutive streak across all recorded active dates
  let longest = 1;
  let run = 1;
  for (let i = 1; i < activeDates.length; i += 1) {
    const expectedNext = addDaysToKey(activeDates[i - 1], 1);
    if (activeDates[i] === expectedNext) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  // Current streak: counts back from today, or from yesterday if today has no jap yet
  let current = 0;
  let cursor = (dailyTotals.get(todayKey) ?? 0) > 0 ? todayKey : addDaysToKey(todayKey, -1);
  while ((dailyTotals.get(cursor) ?? 0) > 0) {
    current += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  return { currentStreak: current, longestStreak: longest };
}

export function computeOverviewStats(
  dailyTotals: Map<string, number>,
  todayKey: string
): OverviewStats {
  let totalJap = 0;
  let activeDays = 0;
  for (const count of dailyTotals.values()) {
    const safe = Math.max(0, count);
    totalJap += safe;
    if (safe > 0) activeDays += 1;
  }

  const todayJap = Math.max(0, dailyTotals.get(todayKey) ?? 0);
  const completedMalas = Math.floor(totalJap / MALA_BEAD_COUNT);
  const currentMalaProgress = totalJap % MALA_BEAD_COUNT;
  const remainingToNextMala = MALA_BEAD_COUNT - currentMalaProgress;
  const { currentStreak, longestStreak } = computeStreaks(dailyTotals, todayKey);

  return {
    totalJap,
    todayJap,
    completedMalas,
    currentMalaProgress,
    remainingToNextMala,
    activeDays,
    currentStreak,
    longestStreak,
  };
}

export function buildBarSeries(
  dailyTotals: Map<string, number>,
  todayKey: string,
  days: 7 | 30
): ChartPoint[] {
  const points: ChartPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const key = addDaysToKey(todayKey, -i);
    const dt = parseDateKey(key);
    const label =
      days === 7
        ? `${dt.getDate()}/${dt.getMonth() + 1}`
        : i % 5 === 0 || i === 0
          ? `${dt.getDate()}`
          : '';
    points.push({
      key,
      label,
      fullLabel: formatShortDate(key),
      value: Math.max(0, dailyTotals.get(key) ?? 0),
    });
  }
  return points;
}

export function buildLineSeries(
  dailyTotals: Map<string, number>,
  todayKey: string,
  range: 'week' | 'month' | 'year'
): ChartPoint[] {
  if (range === 'week') return buildBarSeries(dailyTotals, todayKey, 7);
  if (range === 'month') return buildBarSeries(dailyTotals, todayKey, 30);

  // Year: last 12 calendar months aggregated from real daily_progress entries
  const today = parseDateKey(todayKey);
  const points: ChartPoint[] = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    let sum = 0;
    for (const [dateKey, count] of dailyTotals.entries()) {
      if (dateKey.startsWith(prefix)) sum += count;
    }
    points.push({
      key: prefix,
      label: MONTH_NAMES[d.getMonth()],
      fullLabel: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
      value: sum,
    });
  }
  return points;
}

export function computeIntensity(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  const denom = Math.max(108, maxCount);
  const ratio = count / denom;
  if (ratio >= 0.75) return 4;
  if (ratio >= 0.45) return 3;
  if (ratio >= 0.2) return 2;
  return 1;
}

export function buildCalendarMonth(
  dailyTotals: Map<string, number>,
  year: number,
  monthIndex: number,
  todayKey: string
): { title: string; cells: CalendarCell[]; maxInMonth: number } {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startWeekday = firstDay.getDay(); // 0=Sun..6=Sat

  let maxInMonth = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const val = dailyTotals.get(key) ?? 0;
    if (val > maxInMonth) maxInMonth = val;
  }

  const cells: CalendarCell[] = [];
  for (let pad = 0; pad < startWeekday; pad += 1) {
    cells.push({
      key: `pad-start-${pad}`,
      day: null,
      count: 0,
      intensity: 0,
      isFuture: false,
      isToday: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const count = Math.max(0, dailyTotals.get(key) ?? 0);
    cells.push({
      key,
      day,
      count,
      intensity: computeIntensity(count, maxInMonth),
      isFuture: key > todayKey,
      isToday: key === todayKey,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({
      key: `pad-end-${cells.length}`,
      day: null,
      count: 0,
      intensity: 0,
      isFuture: false,
      isToday: false,
    });
  }

  return {
    title: `${MONTH_NAMES[monthIndex]} ${year}`,
    cells,
    maxInMonth,
  };
}

export function computeInsights(
  dailyTotals: Map<string, number>,
  overview: OverviewStats
): FactualInsights {
  let mostActiveDate: string | null = null;
  let highestDayCount = 0;
  for (const [dateKey, count] of dailyTotals.entries()) {
    if (count > highestDayCount) {
      highestDayCount = count;
      mostActiveDate = dateKey;
    }
  }

  const hasData = overview.totalJap > 0 && overview.activeDays > 0;
  const averagePerActiveDay = hasData
    ? Math.round(overview.totalJap / overview.activeDays)
    : 0;

  return {
    hasData,
    mostActiveDate,
    highestDayCount,
    averagePerActiveDay,
    totalActiveDays: overview.activeDays,
    currentStreak: overview.currentStreak,
    longestStreak: overview.longestStreak,
  };
}

export function computeGoalStatus(todayJap: number, target: number | null): GoalStatus {
  const safeTarget = target && target > 0 ? Math.floor(target) : 0;
  const safeCurrent = Math.max(0, Math.floor(todayJap));
  if (safeTarget === 0) {
    return {
      hasGoal: false,
      target: 0,
      current: safeCurrent,
      percent: 0,
      remaining: 0,
      completed: false,
    };
  }

  const percent = Math.min(100, Math.round((safeCurrent / safeTarget) * 100));
  const remaining = Math.max(0, safeTarget - safeCurrent);
  return {
    hasGoal: true,
    target: safeTarget,
    current: safeCurrent,
    percent,
    remaining,
    completed: safeCurrent >= safeTarget,
  };
}
