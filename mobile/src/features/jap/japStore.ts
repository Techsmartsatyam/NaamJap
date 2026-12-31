import { create } from 'zustand';
import { japRepository } from '../../database/japRepository';
import { storageService } from '../../services/storageService';
import { voiceService } from '../../services/voiceService';
import { DEFAULT_MANTRAS, RAPID_TAP_GUARD_MS, type MantraOption } from '../../utils/constants';
import { calculateMalaState, canAcceptTap, getTodayDateKey } from './japLogic';

const SELECTED_MANTRA_KEY = 'selected_mantra_id';

// Coalesce rapid SQLite writes so background persistence never stalls rapid finger taps
let pendingPersistTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPersistPayload: {
  session: {
    sessionId: string;
    mantraId: string;
    japCount: number;
    completedRounds: number;
    sessionStartTime: string;
    lastUpdatedTime: string;
  };
  todayCount: number;
} | null = null;

function cancelPendingPersist() {
  if (pendingPersistTimer) {
    clearTimeout(pendingPersistTimer);
    pendingPersistTimer = null;
  }
  pendingPersistPayload = null;
}

function schedulePersist(
  session: {
    sessionId: string;
    mantraId: string;
    japCount: number;
    completedRounds: number;
    sessionStartTime: string;
    lastUpdatedTime: string;
  },
  todayCount: number
) {
  pendingPersistPayload = { session, todayCount };
  if (pendingPersistTimer) return;
  pendingPersistTimer = setTimeout(() => {
    const payload = pendingPersistPayload;
    pendingPersistPayload = null;
    pendingPersistTimer = null;
    if (payload) {
      void storageService.saveJapProgress(payload.session, payload.todayCount);
    }
  }, 180);
}

interface JapStoreState {
  initialized: boolean;
  loading: boolean;
  error: string | null;
  sessionId: string;
  mantraId: string;
  customMantras: MantraOption[];
  japCount: number;
  completedRounds: number;
  todayCount: number;
  sessionStartTime: string;
  lastUpdatedTime: string;
  hapticsEnabled: boolean;
  voiceEnabled: boolean;
  lastTapMs: number;
  historyStack: number[]; // stores previous japCount values for undo

  initialize: (mantraId?: string) => Promise<void>;
  selectMantra: (mantraId: string) => Promise<void>;
  addCustomMantra: (label: string, devanagari: string) => Promise<{ ok: boolean; error?: string }>;
  updateCustomMantra: (
    id: string,
    label: string,
    devanagari: string
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteCustomMantra: (id: string) => Promise<void>;
  increment: () => { accepted: boolean; justCompletedRound: boolean };
  undo: () => void;
  reset: () => void;
  toggleHaptics: () => void;
  toggleVoice: () => void;
}

export const useJapStore = create<JapStoreState>((set, get) => ({
  initialized: false,
  loading: false,
  error: null,
  sessionId: '',
  mantraId: DEFAULT_MANTRAS[0].id,
  customMantras: [],
  japCount: 0,
  completedRounds: 0,
  todayCount: 0,
  sessionStartTime: new Date().toISOString(),
  lastUpdatedTime: new Date().toISOString(),
  hapticsEnabled: true,
  voiceEnabled: true,
  lastTapMs: 0,
  historyStack: [],

  initialize: async (mantraId) => {
    set({ loading: true, error: null });
    try {
      const [customMantras, savedMantraId] = await Promise.all([
        japRepository.getCustomMantras(),
        japRepository.getPreference(SELECTED_MANTRA_KEY),
      ]);
      const allMantras = [...DEFAULT_MANTRAS, ...customMantras];
      const requested = mantraId || savedMantraId || get().mantraId;
      const targetMantra = allMantras.some((m) => m.id === requested)
        ? requested
        : DEFAULT_MANTRAS[0].id;

      const { session, todayCount, hapticsEnabled, voiceEnabled } =
        await storageService.loadMantraState(targetMantra);

      set({
        initialized: true,
        loading: false,
        customMantras,
        sessionId: session.sessionId,
        mantraId: session.mantraId,
        japCount: session.japCount,
        completedRounds: session.completedRounds,
        todayCount,
        sessionStartTime: session.sessionStartTime,
        lastUpdatedTime: session.lastUpdatedTime,
        hapticsEnabled,
        voiceEnabled,
        historyStack: [],
      });
    } catch (err) {
      set({
        initialized: true,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load SQLite storage',
      });
    }
  },

  selectMantra: async (mantraId) => {
    // Do not reset or create a duplicate session if the user taps the already active Naam
    if (mantraId === get().mantraId) {
      return;
    }

    const now = new Date().toISOString();
    const todayKey = getTodayDateKey();
    const newSession = {
      sessionId: `sess-${mantraId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mantraId,
      japCount: 0,
      completedRounds: 0,
      sessionStartTime: now,
      lastUpdatedTime: now,
    };

    try {
      cancelPendingPersist();
      voiceService.stop();
      await japRepository.setPreference(SELECTED_MANTRA_KEY, mantraId);
      // Persist the new session WITHOUT deleting or overwriting any previous sessions
      await japRepository.upsertSession(newSession);
      const daily = await japRepository.getDailyProgress(todayKey, mantraId);

      set({
        sessionId: newSession.sessionId,
        mantraId: newSession.mantraId,
        japCount: 0,
        completedRounds: 0,
        todayCount: daily?.count ?? 0,
        sessionStartTime: now,
        lastUpdatedTime: now,
        historyStack: [],
        error: null,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to start new mantra session',
      });
    }
  },

  addCustomMantra: async (label, devanagari) => {
    const cleanLabel = label.trim();
    const cleanText = devanagari.trim() || cleanLabel;
    if (!cleanLabel) {
      return { ok: false, error: 'Please enter a mantra name.' };
    }
    const all = [...DEFAULT_MANTRAS, ...get().customMantras];
    const isDuplicate = all.some(
      (m) => m.label.trim().toLowerCase() === cleanLabel.toLowerCase()
    );
    if (isDuplicate) {
      return { ok: false, error: 'A mantra with this name already exists.' };
    }
    const entry: MantraOption = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      label: cleanLabel,
      devanagari: cleanText,
    };
    await japRepository.upsertCustomMantra(entry);
    set((s) => ({ customMantras: [...s.customMantras, entry] }));
    return { ok: true };
  },

  updateCustomMantra: async (id, label, devanagari) => {
    const cleanLabel = label.trim();
    const cleanText = devanagari.trim() || cleanLabel;
    if (!cleanLabel) {
      return { ok: false, error: 'Please enter a mantra name.' };
    }
    const all = [...DEFAULT_MANTRAS, ...get().customMantras];
    const isDuplicate = all.some(
      (m) => m.id !== id && m.label.trim().toLowerCase() === cleanLabel.toLowerCase()
    );
    if (isDuplicate) {
      return { ok: false, error: 'Another mantra with this name already exists.' };
    }
    const updated: MantraOption = { id, label: cleanLabel, devanagari: cleanText };
    await japRepository.upsertCustomMantra(updated);
    set((s) => ({
      customMantras: s.customMantras.map((m) => (m.id === id ? updated : m)),
    }));
    return { ok: true };
  },

  deleteCustomMantra: async (id) => {
    await japRepository.deleteCustomMantra(id);
    const remaining = get().customMantras.filter((m) => m.id !== id);
    const wasActive = get().mantraId === id;
    set({ customMantras: remaining });
    if (wasActive) {
      await get().selectMantra(DEFAULT_MANTRAS[0].id);
    }
  },

  increment: () => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    let justCompletedRound = false;
    let snapshot: {
      sessionId: string;
      mantraId: string;
      japCount: number;
      completedRounds: number;
      sessionStartTime: string;
      lastUpdatedTime: string;
      todayCount: number;
    } | null = null;

    // Atomic functional state update ensures rapid successive taps are NEVER lost
    set((state) => {
      const nextCount = state.japCount + 1;
      const calc = calculateMalaState(state.japCount, nextCount);
      const nextToday = state.todayCount + 1;
      const activeSessionId = state.sessionId || `sess-${state.mantraId}-${nowMs}`;
      justCompletedRound = calc.justCompletedRound;

      snapshot = {
        sessionId: activeSessionId,
        mantraId: state.mantraId,
        japCount: calc.japCount,
        completedRounds: calc.completedRounds,
        sessionStartTime: state.sessionStartTime,
        lastUpdatedTime: nowIso,
        todayCount: nextToday,
      };

      return {
        sessionId: activeSessionId,
        japCount: calc.japCount,
        completedRounds: calc.completedRounds,
        todayCount: nextToday,
        lastUpdatedTime: nowIso,
        lastTapMs: nowMs,
        historyStack: [...state.historyStack.slice(-19), state.japCount],
      };
    });

    if (snapshot) {
      const s = snapshot as {
        sessionId: string;
        mantraId: string;
        japCount: number;
        completedRounds: number;
        sessionStartTime: string;
        lastUpdatedTime: string;
        todayCount: number;
      };
      schedulePersist(
        {
          sessionId: s.sessionId,
          mantraId: s.mantraId,
          japCount: s.japCount,
          completedRounds: s.completedRounds,
          sessionStartTime: s.sessionStartTime,
          lastUpdatedTime: s.lastUpdatedTime,
        },
        s.todayCount
      );
    }

    return { accepted: true, justCompletedRound };
  },

  undo: () => {
    const state = get();
    if (state.historyStack.length === 0 && state.japCount === 0) return;

    cancelPendingPersist();
    const prevCount =
      state.historyStack.length > 0
        ? state.historyStack[state.historyStack.length - 1]
        : Math.max(0, state.japCount - 1);

    const calc = calculateMalaState(state.japCount, prevCount);
    const nextToday = Math.max(0, state.todayCount - 1);
    const nowIso = new Date().toISOString();

    set({
      japCount: calc.japCount,
      completedRounds: calc.completedRounds,
      todayCount: nextToday,
      lastUpdatedTime: nowIso,
      historyStack: state.historyStack.slice(0, -1),
    });

    void storageService.saveJapProgress(
      {
        sessionId: state.sessionId,
        mantraId: state.mantraId,
        japCount: calc.japCount,
        completedRounds: calc.completedRounds,
        sessionStartTime: state.sessionStartTime,
        lastUpdatedTime: nowIso,
      },
      nextToday
    );
  },

  reset: () => {
    cancelPendingPersist();
    const state = get();
    const nowIso = new Date().toISOString();
    set({
      japCount: 0,
      completedRounds: 0,
      lastUpdatedTime: nowIso,
      historyStack: [],
    });

    void storageService.saveJapProgress(
      {
        sessionId: state.sessionId,
        mantraId: state.mantraId,
        japCount: 0,
        completedRounds: 0,
        sessionStartTime: state.sessionStartTime,
        lastUpdatedTime: nowIso,
      },
      state.todayCount
    );
  },

  toggleHaptics: () => {
    const next = !get().hapticsEnabled;
    set({ hapticsEnabled: next });
    void storageService.saveHapticsPreference(next);
  },

  toggleVoice: () => {
    const next = !get().voiceEnabled;
    if (!next) {
      // Immediately stop any ongoing playback when toggled OFF
      voiceService.stop();
    }
    set({ voiceEnabled: next });
    void storageService.saveVoicePreference(next);
  },
}));
