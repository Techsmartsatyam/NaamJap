export type ThemeId = 'vrindavan_ivory' | 'sandhya_dark' | 'radha_lavender';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  isDark: boolean;
  background: string;
  card: string;
  cardAlt: string;
  primary: string;
  accent: string;
  secondary: string;
  lotus: string;
  text: string;
  subtleText: string;
  border: string;
  heroBg: string;
  heroText: string;
  heroSubtext: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  vrindavan_ivory: {
    id: 'vrindavan_ivory',
    name: 'Vrindavan Ivory (Light)',
    isDark: false,
    background: '#FFF8E7',
    card: '#FFFFFF',
    cardAlt: '#FBF3E0',
    primary: '#803D45',
    accent: '#E8A34B',
    secondary: '#28665B',
    lotus: '#D98BA0',
    text: '#392B25',
    subtleText: '#6B5B53',
    border: '#E8D8BE',
    heroBg: '#803D45',
    heroText: '#FFF8E7',
    heroSubtext: '#F5E6D3',
  },
  sandhya_dark: {
    id: 'sandhya_dark',
    name: 'Sandhya Dhyan (Dark)',
    isDark: true,
    background: '#181210',
    card: '#241B18',
    cardAlt: '#2E231F',
    primary: '#E8A34B',
    accent: '#D98BA0',
    secondary: '#4CA696',
    lotus: '#D98BA0',
    text: '#F7EFE2',
    subtleText: '#B8A89E',
    border: '#3A2D28',
    heroBg: '#2E1E21',
    heroText: '#FFF8E7',
    heroSubtext: '#D8C8BE',
  },
  radha_lavender: {
    id: 'radha_lavender',
    name: 'Radha Lavender (Devotional)',
    isDark: false,
    background: '#F7F3FA',
    card: '#FFFFFF',
    cardAlt: '#EFE8F5',
    primary: '#5B3765',
    accent: '#D4A045',
    secondary: '#28665B',
    lotus: '#C76B8A',
    text: '#2D2233',
    subtleText: '#6A5B73',
    border: '#DFD3E8',
    heroBg: '#5B3765',
    heroText: '#FAF7FC',
    heroSubtext: '#E6D9EE',
  },
};

// Backwards-compatible default export for static references
export const colors = {
  ivory: '#FFF8E7',
  ivoryCard: '#FFFDF7',
  lotusPink: '#D98BA0',
  saffron: '#E8A34B',
  mutedGold: '#C9963B',
  maroon: '#803D45',
  peacockGreen: '#28665B',
  darkBrown: '#392B25',
  subtleText: '#6B5B53',
  border: '#E8D8BE',
  white: '#FFFFFF',
  danger: '#A93226',
} as const;
