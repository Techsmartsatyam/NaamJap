import { colors } from './colors';
import { spacing } from './spacing';
import { typography } from './typography';

export const theme = {
  colors,
  spacing,
  typography,
  radius: {
    sm: 8,
    md: 14,
    lg: 20,
    full: 9999,
  },
} as const;
