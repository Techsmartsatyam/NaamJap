import { API_BASE_URL } from '../utils/constants';

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: { code: string; message: string };
}

export async function apiFetch<T>(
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
    throw new Error(json.error?.message || json.message || `Request failed (${res.status})`);
  }
  return json.data;
}
