import type { AudioSource } from 'expo-audio';

/**
 * Exact local devotional audio asset manifest for every supported default Naam.
 *
 * IMPORTANT:
 * - No recorded audio files currently exist in `mobile/assets/audio/naams/`.
 * - Entries remain `null` until original or properly licensed recordings are added.
 * - Do NOT silently fall back to runtime Android TTS (expo-speech).
 * - Do NOT invent placeholder audio files.
 *
 * Once recordings are placed in `mobile/assets/audio/naams/`, replace `null`
 * with the matching static `require('../../assets/audio/naams/<id>.mp3')`.
 */
export interface NaamAudioManifestEntry {
  mantraId: string;
  expectedFilename: string;
  source: AudioSource | null;
}

export const NAAM_AUDIO_MANIFEST: Record<string, NaamAudioManifestEntry> = {
  'radha-radha': {
    mantraId: 'radha-radha',
    expectedFilename: 'radha-radha.mp3',
    source: null,
  },
  'shri-krishna': {
    mantraId: 'shri-krishna',
    expectedFilename: 'shri-krishna.mp3',
    source: null,
  },
  'sita-ram': {
    mantraId: 'sita-ram',
    expectedFilename: 'sita-ram.mp3',
    source: null,
  },
  'hare-krishna': {
    mantraId: 'hare-krishna',
    expectedFilename: 'hare-krishna.mp3',
    source: null,
  },
  'om-namah-shivaya': {
    mantraId: 'om-namah-shivaya',
    expectedFilename: 'om-namah-shivaya.mp3',
    source: null,
  },
};

export function getNaamAudioSource(mantraId: string): AudioSource | null {
  return NAAM_AUDIO_MANIFEST[mantraId]?.source ?? null;
}

export function getMissingNaamAudioFiles(): string[] {
  return Object.values(NAAM_AUDIO_MANIFEST)
    .filter((entry) => entry.source === null)
    .map((entry) => entry.expectedFilename);
}
