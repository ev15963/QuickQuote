/**
 * Frontend configuration.
 *
 * Only VITE_* variables exist here and they are PUBLIC — Vite inlines them into
 * the browser bundle. Never read a secret (DATABASE_URL, API keys, ...) in
 * frontend code; those live on the server only.
 */

/**
 * Empty string = same origin. That is the default setup: one Railway service
 * serves both the built frontend and the API, and Vite proxies /api in dev.
 * Set VITE_API_BASE_URL only when the API runs on a different origin.
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';
