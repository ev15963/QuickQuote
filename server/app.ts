import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './lib/errors.js';
import { healthRouter } from './routes/health.js';

const here = path.dirname(fileURLToPath(import.meta.url));
/** Vite output — see vite.config.ts (build.outDir). */
const clientDir = path.resolve(here, '../client');

/**
 * Minimal CORS. Not needed in the default single-service setup (the frontend is
 * served from this same origin); only switches on when CORS_ORIGIN is set, and
 * then it allows exactly that origin — never `*`.
 */
function cors(req: Request, res: Response, next: NextFunction): void {
  if (!config.corsOrigin) {
    next();
    return;
  }

  const allowed = config.corsOrigin.split(',').map((origin) => origin.trim());
  const origin = req.headers.origin;

  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  next();
}

/** Method, path and status only — never bodies, query strings or headers (PII). */
function requestLog(req: Request, res: Response, next: NextFunction): void {
  const startedAt = Date.now();
  // originalUrl minus the query string: query values can carry personal data.
  const url = req.originalUrl.split('?')[0];

  res.on('finish', () => {
    console.log(`${req.method} ${url} ${res.statusCode} ${Date.now() - startedAt}ms`);
  });

  next();
}

export function createApp(): Express {
  const app = express();

  // Do not advertise the framework.
  app.disable('x-powered-by');
  app.use(requestLog);
  app.use(cors);
  // Cap the body size: an unbounded JSON parser is a cheap denial-of-service.
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', healthRouter);
  app.use('/api', notFoundHandler);

  if (config.isProduction) {
    // Single-service deployment: this API also serves the built frontend.
    app.use(express.static(clientDir, { index: false }));

    // SPA fallback for everything that is not /api (handled above).
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(clientDir, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
