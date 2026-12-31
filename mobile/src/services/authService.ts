import type { GoogleAuthPayload } from './googleAuth';
import { API_BASE_URL } from '../utils/constants';

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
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
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  const json = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !json.success) {
    const err = new Error(json.error?.message || json.message || `Request failed (${res.status})`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return json.data;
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
