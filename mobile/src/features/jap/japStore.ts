import { create } from 'zustand';
import { storageService } from '../../services/storageService';
import { DEFAULT_MANTRAS, RAPID_TAP_GUARD_MS } from '../../utils/constants';
import { calculateMalaState, canAcceptTap } from './japLogic';

interface JapStoreState {
  initialized: boolean;
  loading: boolean;
  error: string | null;
  sessionId: string;
  mantraId: string;
  japCount: number;
  completedRounds: number;
  todayCount: number;
  sessionStartTime: string;
  lastUpdatedTime: string;
  hapticsEnabled: boolean;
  lastTapMs: number;
  historyStack: number[]; // stores previous japCount values for undo

  initialize: (mantraId?: string) => Promise<void>;
  selectMantra: (mantraId: string) => Promise<void>;
  increment: () => { accepted: boolean; justCompletedRound: boolean };
  undo: () => void;
  reset: () => void;
  toggleHaptics: () => void;
}

export const useJapStore = create<JapStoreState>((set, get) => ({
  initialized: false,
  loading: false,
  error: null,
  sessionId: '',
  mantraId: DEFAULT_MANTRAS[0].id,
  japCount: 0,
  completedRounds: 0,
  todayCount: 0,
  sessionStartTime: new Date().toISOString(),
  lastUpdatedTime: new Date().toISOString(),
  hapticsEnabled: true,
  lastTapMs: 0,
  historyStack: [],

  initialize: async (mantraId) => {
    const targetMantra = mantraId || get().mantraId;
    set({ loading: true, error: null });
    try {
      const { session, todayCount, hapticsEnabled } =
        await storageService.loadMantraState(targetMantra);
      set({
        initialized: true,
        loading: false,
        sessionId: session.sessionId,
        mantraId: session.mantraId,
        japCount: session.japCount,
        completedRounds: session.completedRounds,
        todayCount,
        sessionStartTime: session.sessionStartTime,
        lastUpdatedTime: session.lastUpdatedTime,
        hapticsEnabled,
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
    await get().initialize(mantraId);
  },

  increment: () => {
    const state = get();
    const nowMs = Date.now();
    if (!canAcceptTap(state.lastTapMs, nowMs, RAPID_TAP_GUARD_MS)) {
      return { accepted: false, justCompletedRound: false };
    }

    const nextCount = state.japCount + 1;
    const calc = calculateMalaState(state.japCount, nextCount);
    const nextToday = state.todayCount + 1;
    const nowIso = new Date(nowMs).toISOString();

    set({
      japCount: calc.japCount,
      completedRounds: calc.completedRounds,
      todayCount: nextToday,
      lastUpdatedTime: nowIso,
      lastTapMs: nowMs,
      historyStack: [...state.historyStack.slice(-19), state.japCount],
    });

    void storageService.saveJapProgress(
      {
        sessionId: state.sessionId || `sess-${state.mantraId}-${nowMs}`,
        mantraId: state.mantraId,
        japCount: calc.japCount,
        completedRounds: calc.completedRounds,
        sessionStartTime: state.sessionStartTime,
        lastUpdatedTime: nowIso,
      },
      nextToday
    );

    return { accepted: true, justCompletedRound: calc.justCompletedRound };
  },

  undo: () => {
    const state = get();
    if (state.historyStack.length === 0 && state.japCount === 0) return;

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
}));
