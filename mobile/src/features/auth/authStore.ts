import { secureStorage } from '../../services/secureStorage';
import { create } from 'zustand';
import { japRepository } from '../../database/japRepository';
import { authService, type AuthUser } from '../../services/authService';
import type { GoogleAuthPayload } from '../../services/googleAuth';
import { useJapStore } from '../jap/japStore';

const TOKEN_KEY = 'radha_naam_auth_token';
const AUTH_MODE_KEY = 'auth_mode';
export const LOGIN_REMINDER_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'unauthenticated';

interface AuthStoreState {
  status: AuthStatus;
  user: AuthUser | null;
  token: string | null;
  submitting: boolean;
  error: string | null;
  syncMessage: string | null;
  reminderDismissedForSession: boolean;
  reminderNextShowAt: number | null;

  restoreSession: () => Promise<void>;
  dismissLoginReminder: () => void;
  continueAsGuest: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: (payload: GoogleAuthPayload) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  sendOtp: (mobileNumber: string) => Promise<string | null>;
  resendOtp: (mobileNumber: string) => Promise<boolean>;
  verifyOtp: (mobileNumber: string, otp: string) => Promise<boolean>;
  logout: () => Promise<void>;
  syncCurrentJapToAccount: () => Promise<{ ok: boolean; message: string }>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  status: 'loading',
  user: null,
  token: null,
  submitting: false,
  error: null,
  syncMessage: null,
  reminderDismissedForSession: false,
  reminderNextShowAt: null,

  clearError: () => set({ error: null }),
  dismissLoginReminder: () =>
    set({
      reminderDismissedForSession: true,
      reminderNextShowAt: Date.now() + LOGIN_REMINDER_INTERVAL_MS,
    }),

  restoreSession: async () => {
    try {
      const token = await secureStorage.getItem(TOKEN_KEY);
      if (token) {
        try {
          const { user } = await authService.me(token);
          set({ status: 'authenticated', user, token, error: null });
          return;
        } catch (err) {
          const status = (err as Error & { status?: number }).status;
          if (status === 401 || status === 403) {
            await secureStorage.deleteItem(TOKEN_KEY);
            await japRepository.setPreference(AUTH_MODE_KEY, 'unauthenticated');
            set({ status: 'unauthenticated', user: null, token: null });
            return;
          }
          // Network offline: keep token and allow authenticated offline use
          set({ status: 'authenticated', token, error: null });
          return;
        }
      }

      const mode = await japRepository.getPreference(AUTH_MODE_KEY);
      if (mode === 'guest') {
        set({ status: 'guest', user: null, token: null });
      } else {
        set({ status: 'unauthenticated', user: null, token: null });
      }
    } catch {
      set({ status: 'unauthenticated', user: null, token: null });
    }
  },

  continueAsGuest: async () => {
    await japRepository.setPreference(AUTH_MODE_KEY, 'guest');
    set({
      status: 'guest',
      user: null,
      token: null,
      error: null,
      reminderDismissedForSession: true,
      reminderNextShowAt: Date.now() + LOGIN_REMINDER_INTERVAL_MS,
    });
  },

  login: async (email, password) => {
    set({ submitting: true, error: null });
    try {
      const { user, token } = await authService.login(email.trim(), password);
      await secureStorage.setItem(TOKEN_KEY, token);
      await japRepository.setPreference(AUTH_MODE_KEY, 'authenticated');
      set({
        status: 'authenticated',
        user,
        token,
        submitting: false,
        error: null,
        reminderDismissedForSession: false,
        reminderNextShowAt: null,
      });
      void get().syncCurrentJapToAccount();
      return true;
    } catch (err) {
      set({
        submitting: false,
        error: err instanceof Error ? err.message : 'Unable to sign in',
      });
      return false;
    }
  },

  loginWithGoogle: async (payload) => {
    set({ submitting: true, error: null });
    try {
      const { user, token } = await authService.googleAuth(payload);
      await secureStorage.setItem(TOKEN_KEY, token);
      await japRepository.setPreference(AUTH_MODE_KEY, 'authenticated');
      set({ status: 'authenticated', user, token, submitting: false, error: null });
      void get().syncCurrentJapToAccount();
      return true;
    } catch (err) {
      set({
        submitting: false,
        error: err instanceof Error ? err.message : 'Unable to sign in with Google',
      });
      return false;
    }
  },

  register: async (name, email, password) => {
    set({ submitting: true, error: null });
    try {
      const { user, token } = await authService.register(name.trim(), email.trim(), password);
      await secureStorage.setItem(TOKEN_KEY, token);
      await japRepository.setPreference(AUTH_MODE_KEY, 'authenticated');
      set({
        status: 'authenticated',
        user,
        token,
        submitting: false,
        error: null,
        reminderDismissedForSession: false,
        reminderNextShowAt: null,
      });
      void get().syncCurrentJapToAccount();
      return true;
    } catch (err) {
      set({
        submitting: false,
        error: err instanceof Error ? err.message : 'Unable to create account',
      });
      return false;
    }
  },

  sendOtp: async (mobileNumber) => {
    set({ submitting: true, error: null });
    try {
      const res = await authService.sendOtp(mobileNumber);
      set({ submitting: false, error: null });
      return res.mobileNumber;
    } catch (err) {
      set({
        submitting: false,
        error: err instanceof Error ? err.message : 'Failed to send OTP',
      });
      return null;
    }
  },

  resendOtp: async (mobileNumber) => {
    set({ submitting: true, error: null });
    try {
      await authService.resendOtp(mobileNumber);
      set({ submitting: false, error: null });
      return true;
    } catch (err) {
      set({
        submitting: false,
        error: err instanceof Error ? err.message : 'Failed to resend OTP',
      });
      return false;
    }
  },

  verifyOtp: async (mobileNumber, otp) => {
    set({ submitting: true, error: null });
    try {
      const { user, token } = await authService.verifyOtp(mobileNumber, otp);
      await secureStorage.setItem(TOKEN_KEY, token);
      await japRepository.setPreference(AUTH_MODE_KEY, 'authenticated');
      set({
        status: 'authenticated',
        user,
        token,
        submitting: false,
        error: null,
        reminderDismissedForSession: false,
        reminderNextShowAt: null,
      });
      void get().syncCurrentJapToAccount();
      return true;
    } catch (err) {
      set({
        submitting: false,
        error: err instanceof Error ? err.message : 'Invalid or expired OTP',
      });
      return false;
    }
  },

  logout: async () => {
    await secureStorage.deleteItem(TOKEN_KEY);
    await japRepository.setPreference(AUTH_MODE_KEY, 'unauthenticated');
    set({
      status: 'unauthenticated',
      user: null,
      token: null,
      error: null,
      syncMessage: null,
      reminderDismissedForSession: true,
      reminderNextShowAt: Date.now() + LOGIN_REMINDER_INTERVAL_MS,
    });
  },

  syncCurrentJapToAccount: async () => {
    const { token, status } = get();
    if (status !== 'authenticated' || !token) {
      return { ok: false, message: 'Sign in required to save records online.' };
    }
    const jap = useJapStore.getState();
    if (jap.japCount <= 0) {
      return { ok: true, message: 'Account is up to date.' };
    }
    try {
      const res = await authService.syncJapEvents(token, [
        {
          eventId: `sync-${jap.sessionId || 'local'}-${jap.japCount}`,
          mantraId: jap.mantraId,
          delta: jap.japCount,
          timestamp: jap.lastUpdatedTime || new Date().toISOString(),
        },
      ]);
      const msg =
        res.addedCount > 0
          ? `Saved ${jap.japCount} Jap counts to your account.`
          : 'Your Jap records are already synced.';
      set({ syncMessage: msg });
      return { ok: true, message: msg };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sync failed; local data is safe.';
      set({ syncMessage: msg });
      return { ok: false, message: msg };
    }
  },
}));
