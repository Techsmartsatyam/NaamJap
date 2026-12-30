import { MALA_BEAD_COUNT } from '../../utils/constants';

export interface MalaCalculation {
  japCount: number;
  completedRounds: number;
  currentBead: number; // 0..107
  justCompletedRound: boolean;
}

export function calculateMalaState(
  previousCount: number,
  nextCount: number
): MalaCalculation {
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

export function canAcceptTap(lastTapMs: number, nowMs: number, guardMs: number): boolean {
  return nowMs - lastTapMs >= guardMs;
}

export function getTodayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}
