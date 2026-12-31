import type { GoogleAuthPayload } from './googleAuth';
import { API_BASE_URL, API_TIMEOUT_MS } from '../utils/constants';

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  mobileVerified?: boolean;
  role: 'user' | 'admin';
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: { code: string; message: string };
}

async function requestJson<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers || {}),
      },
    });

    const json = (await res.json().catch(() => ({}))) as Partial<ApiEnvelope<T>>;
    if (!res.ok || !json.success) {
      const err = new Error(
        json.error?.message || json.message || `Request failed (${res.status})`
      );
      (err as Error & { status?: number }).status = res.status;
      throw err;
    }
    return json.data as T;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw new Error(
        `Connection timed out reaching ${API_BASE_URL}. Please check your internet connection and try again.`
      );
    }
    if ((err as Error & { status?: number })?.status) {
      throw err;
    }
    throw new Error(
      `Cannot connect to server at ${API_BASE_URL}. Please check your internet connection and try again.`
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export const authService = {
  register(name: string, email: string, password: string) {
    return requestJson<{ user: AuthUser; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  login(email: string, password: string) {
    return requestJson<{ user: AuthUser; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  googleAuth(payload: GoogleAuthPayload) {
    return requestJson<{ user: AuthUser; token: string }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me(token: string) {
    return requestJson<{ user: AuthUser }>('/auth/me', {
      method: 'GET',
      token,
    });
  },

  sendOtp(mobileNumber: string) {
    return requestJson<{ mobileNumber: string }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ mobileNumber }),
    });
  },

  resendOtp(mobileNumber: string) {
    return requestJson<{ mobileNumber: string }>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ mobileNumber }),
    });
  },

  verifyOtp(mobileNumber: string, otp: string) {
    return requestJson<{ user: AuthUser; token: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ mobileNumber, otp }),
    });
  },

  syncJapEvents(
    token: string,
    events: Array<{ eventId: string; mantraId: string; delta: number; timestamp: string }>
  ) {
    return requestJson<{ addedCount: number; duplicateCount: number }>('/jap/sync', {
      method: 'POST',
      token,
      body: JSON.stringify({ events }),
    });
  },
};
