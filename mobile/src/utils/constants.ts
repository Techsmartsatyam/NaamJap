export const MALA_BEAD_COUNT = 108;
// 0ms: never artificially throttle real user finger taps (1 physical press = 1 count)
export const RAPID_TAP_GUARD_MS = 0;
export const API_TIMEOUT_MS = 20000;

export const PRODUCTION_API_BASE_URL = 'https://naamjap-1d2r.onrender.com/api';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL || PRODUCTION_API_BASE_URL
).replace(/\/+$/, '');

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
