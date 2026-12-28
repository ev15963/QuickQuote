import { apiFetch } from './client';

export interface HealthResponse {
  status: 'ok';
  uptimeSeconds: number;
  timestamp: string;
}

export interface DatabaseHealthResponse {
  status: 'ok' | 'error' | 'not_configured';
  latencyMs?: number;
  checkedAt?: string;
  cached?: boolean;
}

export function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/api/health');
}

export function getDatabaseHealth(): Promise<DatabaseHealthResponse> {
  return apiFetch<DatabaseHealthResponse>('/api/health/db');
}
