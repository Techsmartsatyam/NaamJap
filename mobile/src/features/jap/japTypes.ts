export interface JapSessionRecord {
  sessionId: string;
  mantraId: string;
  japCount: number;
  completedRounds: number;
  sessionStartTime: string;
  lastUpdatedTime: string;
}

export interface DailyProgressRecord {
  date: string; // YYYY-MM-DD
  mantraId: string;
  count: number;
  lastUpdatedTime: string;
}

export interface JapStateSnapshot {
  sessionId: string;
  mantraId: string;
  japCount: number;
  completedRounds: number;
  todayCount: number;
  sessionStartTime: string;
  lastUpdatedTime: string;
  hapticsEnabled: boolean;
}
