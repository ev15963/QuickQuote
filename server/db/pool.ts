/**
 * PostgreSQL access (Neon).
 *
 * Driver choice: node-postgres (`pg`) with a small client-side pool. This
 * server is a long-running process, which is exactly the case where Neon
 * recommends the DIRECT connection string plus your own pool — the serverless
 * driver targets serverless/edge runtimes with short-lived connections.
 *
 * Every query MUST go through `query()` with parameters ($1, $2, ...).
 * Never build SQL by string concatenation — that is the SQL injection door.
 */
import pg from 'pg';
import { config, hasDatabase } from '../config.js';

const { Pool, types } = pg;

// int8/BIGINT arrives as a string to protect precision. Money is stored in
// minor units (see the migrations), which stays far below Number.MAX_SAFE_INTEGER,
// so parsing to a number here is safe and keeps the JSON responses clean.
types.setTypeParser(types.builtins.INT8, (value) => Number(value));

/**
 * TLS is mandatory for Neon and any other remote database: `rejectUnauthorized`
 * keeps the certificate actually verified. It is turned off only for a local
 * database (localhost) or an explicit `sslmode=disable`, which is what local
 * Docker Postgres in development needs.
 */
function sslOption(connectionString: string): pg.PoolConfig['ssl'] {
  const { hostname, searchParams } = new URL(connectionString);
  const sslMode = searchParams.get('sslmode');

  if (sslMode === 'disable') {
    return false;
  }

  const isLocal = ['localhost', '127.0.0.1', '::1'].includes(hostname);

  return sslMode || !isLocal ? { rejectUnauthorized: true } : false;
}

let pool: pg.Pool | undefined;

/** Lazily created so the server can boot (and serve /api/health) without a DB. */
export function getPool(): pg.Pool {
  if (!hasDatabase) {
    throw new Error('DATABASE_URL is not set');
  }

  pool ??= new Pool({
    connectionString: config.databaseUrl,
    ssl: sslOption(config.databaseUrl),
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  return pool;
}

/** Parameterized query helper — the only way the app should talk to Postgres. */
export async function query<Row extends pg.QueryResultRow>(
  text: string,
  params: readonly unknown[] = [],
): Promise<pg.QueryResult<Row>> {
  return getPool().query<Row>(text, params as unknown[]);
}

export async function closePool(): Promise<void> {
  await pool?.end();
  pool = undefined;
}

/* ------------------------------------------------------------------ */
/* Cached health probe                                                 */
/* ------------------------------------------------------------------ */

export interface DatabaseHealth {
  ok: boolean;
  latencyMs: number;
  checkedAt: string;
}

const HEALTH_CACHE_MS = 10_000;

let cached: { result: DatabaseHealth; expiresAt: number } | undefined;
let inFlight: Promise<DatabaseHealth> | undefined;

async function probe(): Promise<DatabaseHealth> {
  const startedAt = Date.now();

  try {
    await query('select 1');
    return { ok: true, latencyMs: Date.now() - startedAt, checkedAt: new Date().toISOString() };
  } catch (error) {
    // Log the detail; the endpoint only reports ok/not ok.
    console.error('[db] health probe failed:', error);
    return { ok: false, latencyMs: Date.now() - startedAt, checkedAt: new Date().toISOString() };
  }
}

/**
 * Database connectivity, cached for 10s and de-duplicated across concurrent
 * callers, so hitting the endpoint in a loop cannot hammer the database.
 */
export async function checkDatabase(): Promise<DatabaseHealth & { cached: boolean }> {
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.result, cached: true };
  }

  inFlight ??= probe().finally(() => {
    inFlight = undefined;
  });

  const result = await inFlight;
  cached = { result, expiresAt: Date.now() + HEALTH_CACHE_MS };

  return { ...result, cached: false };
}
