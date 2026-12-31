import * as Speech from 'expo-speech';
import type { MantraOption } from '../utils/constants';

/**
 * Pure helper to resolve the exact spoken text for any mantra.
 * Uses the mantra's own Devanagari text (never falls back to a hardcoded mantra).
 */
export function resolveMantraSpeechText(mantra: MantraOption | null | undefined): string {
  if (!mantra) return '';
  const devanagari = (mantra.devanagari || '').trim();
  if (devanagari.length > 0) return devanagari;
  return (mantra.label || '').trim();
}

let cachedVoiceIdentifier: string | undefined;
let cachedLanguage = 'hi-IN';
let preparePromise: Promise<void> | null = null;
let prepared = false;

// Single active-utterance interrupt-and-replace controller (NO queue, NO replay)
let activeRequestId = 0;
let isSpeaking = false;
let isStopping = false;
let latestInterruptText: string | null = null;
let latestInterruptRequestId = 0;

function logDev(event: string, info?: Record<string, unknown>): void {
  if (__DEV__) {
    console.log(`[NaamVoice] ${event}`, info ?? '');
  }
}

function pickBestVoice(voices: Speech.Voice[]): { identifier?: string; language: string } {
  if (!voices || voices.length === 0) {
    return { language: 'hi-IN' };
  }

  // Prefer installed Hindi voices first; use Sanskrit only if no Hindi voice is available
  const hindiVoices = voices.filter((v) => {
    const lang = (v.language || '').toLowerCase();
    return lang === 'hi-in' || lang.startsWith('hi');
  });

  const sanskritVoices = voices.filter((v) => {
    const lang = (v.language || '').toLowerCase();
    return lang === 'sa-in' || lang.startsWith('sa');
  });

  const candidates = hindiVoices.length > 0 ? hindiVoices : sanskritVoices;
  if (candidates.length === 0) {
    return { language: 'hi-IN' };
  }

  const preferred =
    candidates.find((v) => String(v.quality || '').toLowerCase().includes('enhanced')) ||
    candidates[0];

  return {
    identifier: preferred.identifier,
    language: preferred.language || 'hi-IN',
  };
}

function startUtterance(text: string, requestId: number): void {
  if (!text || requestId !== activeRequestId) return;

  isSpeaking = true;
  logDev('start', { requestId, text, language: cachedLanguage, voice: cachedVoiceIdentifier });

  try {
    Speech.speak(text, {
      language: cachedLanguage,
      voice: cachedVoiceIdentifier,
      rate: 0.96,
      pitch: 0.98,
      onDone: () => {
        if (requestId !== activeRequestId) return;
        isSpeaking = false;
      },
      onStopped: () => {
        if (requestId !== activeRequestId) return;
        isSpeaking = false;
      },
      onError: (err) => {
        if (__DEV__) {
          console.warn('[NaamVoice] error', { requestId, text, error: err });
        }
        if (requestId !== activeRequestId) return;
        isSpeaking = false;
        isStopping = false;
      },
    });
  } catch (err) {
    if (__DEV__) {
      console.warn('[NaamVoice] speak exception', { requestId, text, error: err });
    }
    if (requestId === activeRequestId) {
      isSpeaking = false;
      isStopping = false;
    }
  }
}

export const voiceService = {
  /**
   * Prepare and cache the best available device Hindi/Sanskrit TTS voice once.
   * Safe to call multiple times; never blocks counting.
   */
  prepare(_mantraId?: string): Promise<void> {
    if (prepared) return Promise.resolve();
    if (preparePromise) return preparePromise;

    preparePromise = (async () => {
      try {
        const voices = await Speech.getAvailableVoicesAsync();
        const selected = pickBestVoice(voices);
        cachedVoiceIdentifier = selected.identifier;
        cachedLanguage = selected.language;
        logDev('prepared', { language: cachedLanguage, voice: cachedVoiceIdentifier });
      } catch (err) {
        if (__DEV__) {
          console.warn('[NaamVoice] voice lookup failed, using hi-IN default', err);
        }
        cachedVoiceIdentifier = undefined;
        cachedLanguage = 'hi-IN';
      } finally {
        prepared = true;
        preparePromise = null;
      }
    })();

    return preparePromise;
  },

  /**
   * Safe interrupt-and-replace TTS playback using expo-speech:
   * - Idle: calls Speech.speak() immediately with no prior Speech.stop().
   * - Speaking: invalidates previous requestId, issues at most ONE non-concurrent
   *   Speech.stop(), and speaks ONLY the latest requested Naam after stop settles.
   * - Never maintains a queue, never replays missed taps, never blocks counting.
   */
  speakMantra(
    mantra: MantraOption | null | undefined,
    _timing?: { tapReceivedAt?: number; counterUpdatedAt?: number }
  ): void {
    const text = resolveMantraSpeechText(mantra);
    if (!text) return;

    if (!prepared && !preparePromise) {
      void this.prepare();
    }

    const requestId = ++activeRequestId;
    logDev('request', { requestId, mantraId: mantra?.id, text, isSpeaking, isStopping });

    // Idle path: speak immediately without calling Speech.stop()
    if (!isSpeaking && !isStopping) {
      startUtterance(text, requestId);
      return;
    }

    // Overwrite single latest-interrupt slot (no queue)
    latestInterruptText = text;
    latestInterruptRequestId = requestId;

    if (isStopping) {
      return;
    }

    isStopping = true;
    isSpeaking = false;
    logDev('stop (interrupt)', { nextRequestId: requestId });

    void Promise.resolve()
      .then(() => Speech.stop())
      .catch((err) => {
        if (__DEV__) {
          console.warn('[NaamVoice] stop error', err);
        }
      })
      .finally(() => {
        isStopping = false;
        const nextText = latestInterruptText;
        const nextId = latestInterruptRequestId;
        latestInterruptText = null;
        latestInterruptRequestId = 0;

        if (nextText && nextId === activeRequestId) {
          startUtterance(nextText, nextId);
        }
      });
  },

  /**
   * Immediately stop speech and invalidate any pending interrupt request.
   */
  stop(): void {
    activeRequestId += 1;
    latestInterruptText = null;
    latestInterruptRequestId = 0;
    isSpeaking = false;
    logDev('stop (manual/unmount)');

    if (isStopping) return;

    isStopping = true;
    void Promise.resolve()
      .then(() => Speech.stop())
      .catch((err) => {
        if (__DEV__) {
          console.warn('[NaamVoice] stop error', err);
        }
      })
      .finally(() => {
        isStopping = false;
      });
  },

  /**
   * Cleanup alias for screen unmount.
   */
  dispose(): void {
    this.stop();
  },
};
