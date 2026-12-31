import { API_BASE_URL, API_TIMEOUT_MS } from '../utils/constants';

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
      throw new Error(json.error?.message || json.message || `Request failed (${res.status})`);
    }
    return json.data as T;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw new Error(`Connection timed out reaching ${API_BASE_URL}`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
