import { create } from 'zustand';
import { japRepository } from '../../database/japRepository';
import { THEMES, type ThemeId, type ThemePalette } from '../../theme/colors';

export const DIGITAL_JAP_THEME_KEY = 'digital_jap_theme_id';

interface JapThemeStoreState {
  japThemeId: ThemeId;
  japPalette: ThemePalette;
  loadJapTheme: () => Promise<void>;
  setJapTheme: (id: ThemeId) => Promise<void>;
}

/**
 * Isolated theme store strictly for the Digital Naam Jap page.
 * Never modifies the global app theme store (`useThemeStore`) or `theme_id`.
 */
export const useJapThemeStore = create<JapThemeStoreState>((set) => ({
  japThemeId: 'vrindavan_ivory',
  japPalette: THEMES.vrindavan_ivory,

  loadJapTheme: async () => {
    try {
      const saved = await japRepository.getPreference(DIGITAL_JAP_THEME_KEY);
      if (saved && saved in THEMES) {
        const id = saved as ThemeId;
        set({ japThemeId: id, japPalette: THEMES[id] });
      }
    } catch {
      // Fallback to default Vrindavan Ivory if SQLite is not ready
    }
  },

  setJapTheme: async (id) => {
    set({ japThemeId: id, japPalette: THEMES[id] });
    try {
      await japRepository.setPreference(DIGITAL_JAP_THEME_KEY, id);
    } catch {
      // Ignore persistence errors
    }
  },
}));
