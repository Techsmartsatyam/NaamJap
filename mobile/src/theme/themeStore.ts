import { create } from 'zustand';
import { japRepository } from '../database/japRepository';
import { THEMES, type ThemeId, type ThemePalette } from './colors';

interface ThemeStoreState {
  themeId: ThemeId;
  palette: ThemePalette;
  loadTheme: () => Promise<void>;
  setTheme: (id: ThemeId) => Promise<void>;
}

export const useThemeStore = create<ThemeStoreState>((set) => ({
  themeId: 'vrindavan_ivory',
  palette: THEMES.vrindavan_ivory,

  loadTheme: async () => {
    try {
      const saved = await japRepository.getPreference('theme_id');
      if (saved && saved in THEMES) {
        const id = saved as ThemeId;
        set({ themeId: id, palette: THEMES[id] });
      }
    } catch {
      // Fallback to default theme if SQLite is not ready
    }
  },

  setTheme: async (id) => {
    set({ themeId: id, palette: THEMES[id] });
    try {
      await japRepository.setPreference('theme_id', id);
    } catch {
      // Ignore persistence error
    }
  },
}));
