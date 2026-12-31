import { japRepository } from '../database/japRepository';
import { getTodayDateKey } from '../features/jap/japLogic';
import type { JapSessionRecord } from '../features/jap/japTypes';

export const storageService = {
  async loadMantraState(mantraId: string): Promise<{
    session: JapSessionRecord;
    todayCount: number;
    hapticsEnabled: boolean;
    voiceEnabled: boolean;
  }> {
    const now = new Date().toISOString();
    const todayKey = getTodayDateKey();

    const [existingSession, daily, hapticsPref, voicePref] = await Promise.all([
      japRepository.getLatestSession(mantraId),
      japRepository.getDailyProgress(todayKey, mantraId),
      japRepository.getPreference('haptics_enabled'),
      japRepository.getPreference('voice_enabled'),
    ]);

    const session: JapSessionRecord = existingSession ?? {
      sessionId: `sess-${mantraId}-${Date.now()}`,
      mantraId,
      japCount: 0,
      completedRounds: 0,
      sessionStartTime: now,
      lastUpdatedTime: now,
    };

    if (!existingSession) {
      await japRepository.upsertSession(session);
    }

    return {
      session,
      todayCount: daily?.count ?? 0,
      hapticsEnabled: hapticsPref !== 'false',
      voiceEnabled: voicePref !== 'false',
    };
  },

  async saveJapProgress(session: JapSessionRecord, todayCount: number): Promise<void> {
    const todayKey = getTodayDateKey();
    await Promise.all([
      japRepository.upsertSession(session),
      japRepository.upsertDailyProgress({
        date: todayKey,
        mantraId: session.mantraId,
        count: todayCount,
        lastUpdatedTime: session.lastUpdatedTime,
      }),
    ]);
  },

  async saveHapticsPreference(enabled: boolean): Promise<void> {
    await japRepository.setPreference('haptics_enabled', enabled ? 'true' : 'false');
  },

  async saveVoicePreference(enabled: boolean): Promise<void> {
    await japRepository.setPreference('voice_enabled', enabled ? 'true' : 'false');
  },
};
