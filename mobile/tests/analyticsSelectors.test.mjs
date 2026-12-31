import test from 'node:test';
import assert from 'node:assert/strict';

const MALA_BEAD_COUNT = 108;

function aggregateDailyTotals(rows) {
  const byDateMantra = new Map();
  for (const row of rows) {
    if (!row.date) continue;
    const count = Math.max(0, Math.floor(Number(row.count) || 0));
    const compositeKey = `${row.date}__${row.mantraId}`;
    const prev = byDateMantra.get(compositeKey) ?? 0;
    byDateMantra.set(compositeKey, Math.max(prev, count));
  }
  const totals = new Map();
  for (const [k, v] of byDateMantra.entries()) {
    const date = k.split('__')[0];
    totals.set(date, (totals.get(date) ?? 0) + v);
  }
  return totals;
}

function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function getLocalDateKey(dt) {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function addDays(key, delta) {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + delta);
  return getLocalDateKey(dt);
}

function computeStreaks(dailyTotals, todayKey) {
  const activeDates = Array.from(dailyTotals.entries())
    .filter(([, c]) => c > 0)
    .map(([d]) => d)
    .sort();
  if (activeDates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < activeDates.length; i += 1) {
    if (activeDates[i] === addDays(activeDates[i - 1], 1)) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  let current = 0;
  let cursor = (dailyTotals.get(todayKey) ?? 0) > 0 ? todayKey : addDays(todayKey, -1);
  while ((dailyTotals.get(cursor) ?? 0) > 0) {
    current += 1;
    cursor = addDays(cursor, -1);
  }
  return { currentStreak: current, longestStreak: longest };
}

function computeGoalStatus(todayJap, target) {
  const safeTarget = target && target > 0 ? Math.floor(target) : 0;
  if (safeTarget === 0) return { hasGoal: false, percent: 0, remaining: 0, completed: false };
  const percent = Math.min(100, Math.round((todayJap / safeTarget) * 100));
  return { hasGoal: true, percent, remaining: Math.max(0, safeTarget - todayJap), completed: todayJap >= safeTarget };
}

test('Empty history returns zero totals and zero streaks', () => {
  const totals = aggregateDailyTotals([]);
  assert.equal(totals.size, 0);
  const streaks = computeStreaks(totals, '2026-12-31');
  assert.deepEqual(streaks, { currentStreak: 0, longestStreak: 0 });
});

test('aggregateDailyTotals sums multiple mantras without double counting duplicates', () => {
  const totals = aggregateDailyTotals([
    { date: '2026-12-30', mantraId: 'radha-radha', count: 108 },
    { date: '2026-12-30', mantraId: 'radha-radha', count: 108 },
    { date: '2026-12-30', mantraId: 'shri-krishna', count: 54 },
  ]);
  assert.equal(totals.get('2026-12-30'), 162);
});

test('computeStreaks computes current and longest streaks accurately', () => {
  const totals = new Map([
    ['2026-12-20', 108],
    ['2026-12-21', 216],
    ['2026-12-22', 108],
    ['2026-12-23', 50],
    ['2026-12-29', 108],
    ['2026-12-30', 108],
    ['2026-12-31', 54],
  ]);
  assert.deepEqual(computeStreaks(totals, '2026-12-31'), { currentStreak: 3, longestStreak: 4 });
});

test('Mala 108 and daily goal calculations are accurate', () => {
  const total = 270;
  assert.equal(Math.floor(total / MALA_BEAD_COUNT), 2);
  assert.equal(total % MALA_BEAD_COUNT, 54);
  assert.equal(MALA_BEAD_COUNT - (total % MALA_BEAD_COUNT), 54);

  assert.deepEqual(computeGoalStatus(54, null), {
    hasGoal: false,
    percent: 0,
    remaining: 0,
    completed: false,
  });
  assert.deepEqual(computeGoalStatus(54, 108), {
    hasGoal: true,
    percent: 50,
    remaining: 54,
    completed: false,
  });
  assert.deepEqual(computeGoalStatus(120, 108), {
    hasGoal: true,
    percent: 100,
    remaining: 0,
    completed: true,
  });
});
