import test from 'node:test';
import assert from 'node:assert/strict';

const MALA_BEAD_COUNT = 108;

function calculateMalaState(previousCount, nextCount) {
  const safeCount = Math.max(0, nextCount);
  const prevRounds = Math.floor(Math.max(0, previousCount) / MALA_BEAD_COUNT);
  const completedRounds = Math.floor(safeCount / MALA_BEAD_COUNT);
  const currentBead = safeCount % MALA_BEAD_COUNT;
  return {
    japCount: safeCount,
    completedRounds,
    currentBead,
    justCompletedRound: completedRounds > prevRounds,
  };
}

function canAcceptTap(lastTapMs, nowMs, guardMs) {
  return nowMs - lastTapMs >= guardMs;
}

test('calculateMalaState increments bead and completes 108-bead round', () => {
  const step1 = calculateMalaState(0, 1);
  assert.equal(step1.currentBead, 1);
  assert.equal(step1.completedRounds, 0);
  assert.equal(step1.justCompletedRound, false);

  const step108 = calculateMalaState(107, 108);
  assert.equal(step108.currentBead, 0);
  assert.equal(step108.completedRounds, 1);
  assert.equal(step108.justCompletedRound, true);

  const step109 = calculateMalaState(108, 109);
  assert.equal(step109.currentBead, 1);
  assert.equal(step109.completedRounds, 1);
  assert.equal(step109.justCompletedRound, false);

  const step216 = calculateMalaState(215, 216);
  assert.equal(step216.currentBead, 0);
  assert.equal(step216.completedRounds, 2);
  assert.equal(step216.justCompletedRound, true);
});

test('canAcceptTap guards against rapid accidental double-taps', () => {
  assert.equal(canAcceptTap(1000, 1050, 120), false);
  assert.equal(canAcceptTap(1000, 1120, 120), true);
});
