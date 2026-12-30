import { getDatabase } from './database';
import type { DailyProgressRecord, JapSessionRecord } from '../features/jap/japTypes';

export const japRepository = {
  async getLatestSession(mantraId: string): Promise<JapSessionRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{
      session_id: string;
      mantra_id: string;
      jap_count: number;
      completed_rounds: number;
      session_start_time: string;
      last_updated_time: string;
    }>(
      'SELECT * FROM jap_sessions WHERE mantra_id = ? ORDER BY last_updated_time DESC LIMIT 1',
      [mantraId]
    );
    if (!row) return null;
    return {
      sessionId: row.session_id,
      mantraId: row.mantra_id,
      japCount: row.jap_count,
      completedRounds: row.completed_rounds,
      sessionStartTime: row.session_start_time,
      lastUpdatedTime: row.last_updated_time,
    };
  },

  async upsertSession(session: JapSessionRecord): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO jap_sessions (session_id, mantra_id, jap_count, completed_rounds, session_start_time, last_updated_time)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(session_id) DO UPDATE SET
         jap_count = excluded.jap_count,
         completed_rounds = excluded.completed_rounds,
         last_updated_time = excluded.last_updated_time`,
      [
        session.sessionId,
        session.mantraId,
        session.japCount,
        session.completedRounds,
        session.sessionStartTime,
        session.lastUpdatedTime,
      ]
    );
  },

  async getDailyProgress(date: string, mantraId: string): Promise<DailyProgressRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{
      date: string;
      mantra_id: string;
      count: number;
      last_updated_time: string;
    }>('SELECT * FROM daily_progress WHERE date = ? AND mantra_id = ?', [date, mantraId]);
    if (!row) return null;
    return {
      date: row.date,
      mantraId: row.mantra_id,
      count: row.count,
      lastUpdatedTime: row.last_updated_time,
    };
  },

  async upsertDailyProgress(record: DailyProgressRecord): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO daily_progress (date, mantra_id, count, last_updated_time)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(date, mantra_id) DO UPDATE SET
         count = excluded.count,
         last_updated_time = excluded.last_updated_time`,
      [record.date, record.mantraId, record.count, record.lastUpdatedTime]
    );
  },

  async getPreference(key: string): Promise<string | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_preferences WHERE key = ?',
      [key]
    );
    return row?.value ?? null;
  },

  async setPreference(key: string, value: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO app_preferences (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, value]
    );
  },
};
