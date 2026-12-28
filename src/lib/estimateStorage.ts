/**
 * Estimate history, stored in sessionStorage.
 *
 * Session-scoped on purpose: the history survives a reload but disappears when
 * the tab closes. This is the only module that touches sessionStorage — UI
 * components go through these functions.
 *
 * Everything read back from storage is treated as untrusted: a corrupted or
 * hand-edited entry is dropped rather than allowed to crash the app.
 */
import type { CurrencyCode, Estimate, LineItem, SavedEstimate } from '../types';
import { DEFAULT_VAT_RATE } from '../data/sampleEstimate';

export const STORAGE_KEY = 'quickquote_estimates';

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function parseLineItem(value: unknown): LineItem | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    id: asString(value.id) || crypto.randomUUID(),
    name: asString(value.name),
    quantity: asNumber(value.quantity),
    unitPrice: asNumber(value.unitPrice),
    unitCost: asNumber(value.unitCost),
  };
}

function parseSavedEstimate(value: unknown): SavedEstimate | null {
  if (!isRecord(value) || typeof value.id !== 'string' || value.id.length === 0) {
    return null;
  }

  const now = new Date().toISOString();
  const items = Array.isArray(value.items)
    ? value.items.map(parseLineItem).filter((item): item is LineItem => item !== null)
    : [];

  return {
    id: value.id,
    title: asString(value.title),
    clientName: asString(value.clientName),
    notes: asString(value.notes),
    // Entries saved before currencies existed are USD.
    currency: value.currency === 'KRW' ? ('KRW' as CurrencyCode) : ('USD' as CurrencyCode),
    includeVat: asBoolean(value.includeVat, true),
    vatRate: asNumber(value.vatRate, DEFAULT_VAT_RATE),
    items,
    createdAt: asString(value.createdAt, now),
    updatedAt: asString(value.updatedAt, asString(value.createdAt, now)),
  };
}

/* ------------------------------------------------------------------ */
/* Storage access                                                      */
/* ------------------------------------------------------------------ */

/**
 * sessionStorage can throw (private mode, disabled storage) and can hold
 * anything at all, so every read is guarded and returns a usable value.
 */
function readAll(): SavedEstimate[] {
  let raw: string | null = null;

  try {
    raw = sessionStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn('[storage] sessionStorage is unavailable:', error);
    return [];
  }

  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(parseSavedEstimate)
      .filter((estimate): estimate is SavedEstimate => estimate !== null);
  } catch (error) {
    console.warn('[storage] ignoring unreadable estimate history:', error);
    return [];
  }
}

function writeAll(estimates: SavedEstimate[]): void {
  // Let the caller handle a failed write (quota exceeded, storage disabled).
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(estimates));
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/** Every saved estimate, most recently updated first. */
export function listEstimates(): SavedEstimate[] {
  return readAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getEstimate(id: string): SavedEstimate | null {
  return readAll().find((estimate) => estimate.id === id) ?? null;
}

/**
 * Create or update an estimate.
 *
 * Passing the id of an existing entry updates it in place — same id, original
 * createdAt, new updatedAt — so re-saving never produces a duplicate row.
 * Throws if sessionStorage refuses the write.
 */
export function saveEstimate(draft: Estimate, id: string | null): SavedEstimate {
  // Always read the whole array back first — a save must never replace the
  // stored list with a single estimate.
  const estimates = readAll();
  const now = new Date().toISOString();
  const existing = id === null ? -1 : estimates.findIndex((estimate) => estimate.id === id);

  if (existing >= 0) {
    // Known id: update that entry in place. Same id, original createdAt.
    const saved: SavedEstimate = {
      ...structuredClone(draft),
      id: estimates[existing].id,
      createdAt: estimates[existing].createdAt,
      updatedAt: now,
    };
    estimates[existing] = saved;
    writeAll(estimates);

    return saved;
  }

  // No id (or an id that is no longer stored): this is a new estimate.
  const saved: SavedEstimate = {
    ...structuredClone(draft),
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  estimates.push(saved);
  writeAll(estimates);

  return saved;
}

/** Strip the history fields — what the editor works with. */
export function toDraft(saved: SavedEstimate): Estimate {
  const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...draft } = saved;

  return structuredClone(draft);
}
