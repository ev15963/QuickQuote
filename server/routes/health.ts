import { Router } from 'express';
import { hasDatabase } from '../config.js';
import { checkDatabase } from '../db/pool.js';

export const healthRouter: Router = Router();

/**
 * Liveness probe — used by Railway's health check.
 * Deliberately does NOT touch the database, so it stays fast and cannot fail
 * a deploy because of a transient database hiccup.
 */
healthRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

/**
 * Readiness probe — verifies the database is reachable.
 * The underlying check is cached for 10s (see checkDatabase).
 */
healthRouter.get('/health/db', async (_req, res) => {
  if (!hasDatabase) {
    res.status(503).json({ status: 'not_configured', database: 'DATABASE_URL is not set' });
    return;
  }

  const health = await checkDatabase();

  res.status(health.ok ? 200 : 503).json({
    status: health.ok ? 'ok' : 'error',
    latencyMs: health.latencyMs,
    checkedAt: health.checkedAt,
    cached: health.cached,
  });
});
