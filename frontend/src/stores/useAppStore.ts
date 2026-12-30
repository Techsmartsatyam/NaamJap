import { create } from 'zustand';
import { idbGet, idbSet } from '../services/indexedDb';
import type {
  DemoUser,
  JapEvent,
  JournalEntry,
  MantraConfig,
  QuizAttempt,
  Reminder,
  Sankalp,
} from '../types';

export const DEFAULT_MANTRAS: MantraConfig[] = [
  { id: 'radha-radha', label: 'Radha Radha', sanskritOrHindi: 'राधा राधा' },
  { id: 'shri-krishna', label: 'Shri Krishna', sanskritOrHindi: 'श्री कृष्ण' },
  { id: 'sita-ram', label: 'Sita Ram', sanskritOrHindi: 'सीता राम' },
  { id: 'hare-krishna', label: 'Hare Krishna', sanskritOrHindi: 'हरे कृष्ण' },
  { id: 'om-namah-shivaya', label: 'Om Namah Shivaya', sanskritOrHindi: 'ॐ नमः शिवाय' },
];

interface PersistedState {
  mantras: MantraConfig[];
  selectedMantraId: string;
  sessionCounts: Record<string, number>;
  lifetimeCounts: Record<string, number>;
  events: JapEvent[];
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  malaAnimationEnabled: boolean;
  sankalps: Sankalp[];
  reminders: Reminder[];
  journal: JournalEntry[];
  bookmarks: string[];
  readingProgress: Record<string, number>;
  quizHistory: QuizAttempt[];
  user: DemoUser | null;
  token: string | null;
}

interface AppStore extends PersistedState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  selectMantra: (id: string) => void;
  addCustomMantra: (label: string) => void;
  incrementJap: (delta?: number) => void;
  undoJap: () => void;
  resetSession: () => void;
  toggleSetting: (key: 'soundEnabled' | 'vibrationEnabled' | 'malaAnimationEnabled') => void;
  addSankalp: (s: Omit<Sankalp, 'id' | 'createdAt' | 'completed'>) => void;
  updateSankalp: (id: string, patch: Partial<Sankalp>) => void;
  deleteSankalp: (id: string) => void;
  addReminder: (r: Omit<Reminder, 'id' | 'createdAt'>) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => void;
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  toggleBookmark: (verseId: string) => void;
  setReadingProgress: (granthId: string, verseIndex: number) => void;
  addQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>) => void;
  setAuth: (user: DemoUser | null, token: string | null) => void;
  markEventsSynced: (eventIds: string[]) => void;
  exportAllData: () => string;
  importAllData: (jsonText: string) => void;
}

const STORAGE_KEY = 'radha_naam_state_v1';

const initialPersisted: PersistedState = {
  mantras: DEFAULT_MANTRAS,
  selectedMantraId: 'radha-radha',
  sessionCounts: { 'radha-radha': 0 },
  lifetimeCounts: { 'radha-radha': 0 },
  events: [],
  soundEnabled: true,
  vibrationEnabled: true,
  malaAnimationEnabled: true,
  sankalps: [],
  reminders: [],
  journal: [],
  bookmarks: [],
  readingProgress: {},
  quizHistory: [],
  user: null,
  token: null,
};

function saveToIdb(state: PersistedState) {
  const payload: PersistedState = {
    mantras: state.mantras,
    selectedMantraId: state.selectedMantraId,
    sessionCounts: state.sessionCounts,
    lifetimeCounts: state.lifetimeCounts,
    events: state.events,
    soundEnabled: state.soundEnabled,
    vibrationEnabled: state.vibrationEnabled,
    malaAnimationEnabled: state.malaAnimationEnabled,
    sankalps: state.sankalps,
    reminders: state.reminders,
    journal: state.journal,
    bookmarks: state.bookmarks,
    readingProgress: state.readingProgress,
    quizHistory: state.quizHistory,
    user: state.user,
    token: state.token,
  };
  void idbSet(STORAGE_KEY, payload);
}

export const useAppStore = create<AppStore>((set, get) => ({
  ...initialPersisted,
  hydrated: false,

  hydrate: async () => {
    const saved = await idbGet<Partial<PersistedState>>(STORAGE_KEY);
    if (saved) {
      set({ ...initialPersisted, ...saved, hydrated: true });
    } else {
      set({ hydrated: true });
    }
  },

  selectMantra: (id) => {
    set((s) => {
      const next = { ...s, selectedMantraId: id };
      saveToIdb(next);
      return next;
    });
  },

  addCustomMantra: (label) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const id = `custom-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    set((s) => {
      const next = {
        ...s,
        mantras: [...s.mantras, { id, label: trimmed }],
        selectedMantraId: id,
      };
      saveToIdb(next);
      return next;
    });
  },

  incrementJap: (delta = 1) => {
    set((s) => {
      const mId = s.selectedMantraId;
      const ev: JapEvent = {
        eventId: `jap-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        mantraId: mId,
        delta,
        timestamp: new Date().toISOString(),
        synced: false,
      };
      const next: PersistedState = {
        ...s,
        sessionCounts: { ...s.sessionCounts, [mId]: (s.sessionCounts[mId] || 0) + delta },
        lifetimeCounts: { ...s.lifetimeCounts, [mId]: (s.lifetimeCounts[mId] || 0) + delta },
        events: [...s.events, ev],
      };
      saveToIdb(next);
      return next;
    });
  },

  undoJap: () => {
    set((s) => {
      const mId = s.selectedMantraId;
      const idx = [...s.events].reverse().findIndex((e) => e.mantraId === mId);
      if (idx === -1) return s;
      const actualIdx = s.events.length - 1 - idx;
      const removed = s.events[actualIdx];
      const events = s.events.filter((_, i) => i !== actualIdx);
      const next: PersistedState = {
        ...s,
        sessionCounts: {
          ...s.sessionCounts,
          [mId]: Math.max(0, (s.sessionCounts[mId] || 0) - removed.delta),
        },
        lifetimeCounts: {
          ...s.lifetimeCounts,
          [mId]: Math.max(0, (s.lifetimeCounts[mId] || 0) - removed.delta),
        },
        events,
      };
      saveToIdb(next);
      return next;
    });
  },

  resetSession: () => {
    set((s) => {
      const mId = s.selectedMantraId;
      const next: PersistedState = {
        ...s,
        sessionCounts: { ...s.sessionCounts, [mId]: 0 },
      };
      saveToIdb(next);
      return next;
    });
  },

  toggleSetting: (key) => {
    set((s) => {
      const next = { ...s, [key]: !s[key] };
      saveToIdb(next);
      return next;
    });
  },

  addSankalp: (input) => {
    set((s) => {
      const item: Sankalp = {
        ...input,
        id: `sankalp-${Date.now()}`,
        completed: input.currentCount >= input.targetCount,
        createdAt: new Date().toISOString(),
      };
      const next = { ...s, sankalps: [item, ...s.sankalps] };
      saveToIdb(next);
      return next;
    });
  },

  updateSankalp: (id, patch) => {
    set((s) => {
      const sankalps = s.sankalps.map((item) => {
        if (item.id !== id) return item;
        const merged = { ...item, ...patch };
        merged.completed = patch.completed ?? merged.currentCount >= merged.targetCount;
        return merged;
      });
      const next = { ...s, sankalps };
      saveToIdb(next);
      return next;
    });
  },

  deleteSankalp: (id) => {
    set((s) => {
      const next = { ...s, sankalps: s.sankalps.filter((i) => i.id !== id) };
      saveToIdb(next);
      return next;
    });
  },

  addReminder: (input) => {
    set((s) => {
      const item: Reminder = {
        ...input,
        id: `rem-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      const next = { ...s, reminders: [item, ...s.reminders] };
      saveToIdb(next);
      return next;
    });
  },

  toggleReminder: (id) => {
    set((s) => {
      const next = {
        ...s,
        reminders: s.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
      };
      saveToIdb(next);
      return next;
    });
  },

  deleteReminder: (id) => {
    set((s) => {
      const next = { ...s, reminders: s.reminders.filter((r) => r.id !== id) };
      saveToIdb(next);
      return next;
    });
  },

  addJournalEntry: (entry) => {
    set((s) => {
      const item: JournalEntry = {
        ...entry,
        id: `jour-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      const next = { ...s, journal: [item, ...s.journal] };
      saveToIdb(next);
      return next;
    });
  },

  updateJournalEntry: (id, patch) => {
    set((s) => {
      const next = {
        ...s,
        journal: s.journal.map((j) =>
          j.id === id ? { ...j, ...patch, updatedAt: new Date().toISOString() } : j
        ),
      };
      saveToIdb(next);
      return next;
    });
  },

  deleteJournalEntry: (id) => {
    set((s) => {
      const next = { ...s, journal: s.journal.filter((j) => j.id !== id) };
      saveToIdb(next);
      return next;
    });
  },

  toggleBookmark: (verseId) => {
    set((s) => {
      const exists = s.bookmarks.includes(verseId);
      const bookmarks = exists
        ? s.bookmarks.filter((b) => b !== verseId)
        : [...s.bookmarks, verseId];
      const next = { ...s, bookmarks };
      saveToIdb(next);
      return next;
    });
  },

  setReadingProgress: (granthId, verseIndex) => {
    set((s) => {
      const next = {
        ...s,
        readingProgress: { ...s.readingProgress, [granthId]: verseIndex },
      };
      saveToIdb(next);
      return next;
    });
  },

  addQuizAttempt: (attempt) => {
    set((s) => {
      const item: QuizAttempt = {
        ...attempt,
        id: `qa-${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
      const next = { ...s, quizHistory: [item, ...s.quizHistory] };
      saveToIdb(next);
      return next;
    });
  },

  setAuth: (user, token) => {
    set((s) => {
      const next = { ...s, user, token };
      saveToIdb(next);
      return next;
    });
  },

  markEventsSynced: (eventIds) => {
    const idSet = new Set(eventIds);
    set((s) => {
      const next = {
        ...s,
        events: s.events.map((e) => (idSet.has(e.eventId) ? { ...e, synced: true } : e)),
      };
      saveToIdb(next);
      return next;
    });
  },

  exportAllData: () => {
    const s = get();
    return JSON.stringify(
      {
        version: '0.1.0-demo',
        exportedAt: new Date().toISOString(),
        mantras: s.mantras,
        sessionCounts: s.sessionCounts,
        lifetimeCounts: s.lifetimeCounts,
        events: s.events,
        sankalps: s.sankalps,
        reminders: s.reminders,
        journal: s.journal,
        bookmarks: s.bookmarks,
        readingProgress: s.readingProgress,
        quizHistory: s.quizHistory,
      },
      null,
      2
    );
  },

  importAllData: (jsonText) => {
    const parsed = JSON.parse(jsonText) as Partial<PersistedState>;
    set((s) => {
      const next: PersistedState = {
        ...s,
        mantras: parsed.mantras || s.mantras,
        sessionCounts: parsed.sessionCounts || s.sessionCounts,
        lifetimeCounts: parsed.lifetimeCounts || s.lifetimeCounts,
        events: parsed.events || s.events,
        sankalps: parsed.sankalps || s.sankalps,
        reminders: parsed.reminders || s.reminders,
        journal: parsed.journal || s.journal,
        bookmarks: parsed.bookmarks || s.bookmarks,
        readingProgress: parsed.readingProgress || s.readingProgress,
        quizHistory: parsed.quizHistory || s.quizHistory,
      };
      saveToIdb(next);
      return next;
    });
  },
}));
