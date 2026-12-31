import { Platform } from 'react-native';

export const MALA_BEAD_COUNT = 108;
export const RAPID_TAP_GUARD_MS = 120;

const DEFAULT_API_HOST = Platform.OS === 'web' ? 'http://localhost:8001/api' : 'http://10.0.2.2:8001/api';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_API_HOST;

export interface MantraOption {
  id: string;
  label: string;
  devanagari: string;
}

export const DEFAULT_MANTRAS: MantraOption[] = [
  { id: 'radha-radha', label: 'Radha Radha', devanagari: 'राधा राधा' },
  { id: 'shri-krishna', label: 'Shri Krishna', devanagari: 'श्री कृष्ण' },
  { id: 'sita-ram', label: 'Sita Ram', devanagari: 'सीता राम' },
  { id: 'hare-krishna', label: 'Hare Krishna', devanagari: 'हरे कृष्ण' },
  { id: 'om-namah-shivaya', label: 'Om Namah Shivaya', devanagari: 'ॐ नमः शिवाय' },
];
