/**
 * Environment configuration.
 *
 * Read env vars ONLY here, so it is obvious what the server needs and what is
 * server-only. Nothing in this file may ever be imported by frontend code:
 * DATABASE_URL must never reach the browser bundle.
 */

const nodeEnv = process.env.NODE_ENV ?? 'development';

function requiredInProduction(name: string): string {
  const value = process.env[name];

  if (!value) {
    if (nodeEnv === 'production') {
      throw new Error(`Missing required environment variable: ${name}`);
    }
    return '';
  }

  return value;
}

export const config = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  /** Railway injects PORT; never hard-code a port in production code. */
  port: Number(process.env.PORT ?? 3000),
  /** Neon connection string. Empty in development means "no database yet". */
  databaseUrl: requiredInProduction('DATABASE_URL'),
  /**
   * Only needed when the frontend is served from a different origin.
   * Empty (the default) means same-origin, so no CORS headers are sent.
   */
  corsOrigin: process.env.CORS_ORIGIN ?? '',
} as const;

export const hasDatabase = config.databaseUrl.length > 0;
