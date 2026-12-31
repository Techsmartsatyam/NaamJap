import type * as SQLite from 'expo-sqlite';

const LATEST_VERSION = 2;

export async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion >= LATEST_VERSION) {
    return;
  }

  if (currentVersion < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS jap_sessions (
        session_id TEXT PRIMARY KEY NOT NULL,
        mantra_id TEXT NOT NULL,
        jap_count INTEGER NOT NULL DEFAULT 0,
        completed_rounds INTEGER NOT NULL DEFAULT 0,
        session_start_time TEXT NOT NULL,
        last_updated_time TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS daily_progress (
        date TEXT NOT NULL,
        mantra_id TEXT NOT NULL,
        count INTEGER NOT NULL DEFAULT 0,
        last_updated_time TEXT NOT NULL,
        PRIMARY KEY (date, mantra_id)
      );

      CREATE TABLE IF NOT EXISTS app_preferences (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      PRAGMA user_version = 1;
    `);
  }

  if (currentVersion < 2) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS custom_mantras (
        id TEXT PRIMARY KEY NOT NULL,
        label TEXT NOT NULL,
        devanagari TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      PRAGMA user_version = 2;
    `);
  }
}
