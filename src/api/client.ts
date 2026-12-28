/**
 * The single place the frontend talks to the backend.
 *
 * Frontend code never queries the database directly — it calls the API, which
 * owns every SQL statement and the connection string.
 */
import { API_BASE_URL } from '../config';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ErrorBody {
  error?: { message?: string };
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message = (body as ErrorBody | null)?.error?.message ?? `Request failed (${response.status})`;
    throw new ApiError(response.status, message);
  }

  return body as T;
}
