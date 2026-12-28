import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';

/** An error that is safe to show to the client. */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ error: { message: `Not found: ${req.method} ${req.originalUrl}` } });
}

/**
 * Central error handler. Anything that is not an explicit HttpError is treated
 * as an internal failure: the real message and stack are logged server-side but
 * never returned, so database errors cannot leak schema or credentials.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  // Express only treats a 4-arg function as an error handler.
  _next: NextFunction,
): void {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: { message: error.message } });
    return;
  }

  console.error('[error]', error);

  res.status(500).json({
    error: {
      message: config.isProduction ? 'Internal server error' : String(error),
    },
  });
}
