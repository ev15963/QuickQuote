/**
 * User settings, stored in localStorage.
 *
 * Deliberately separate from estimateStorage: settings persist across sessions
 * (localStorage), the estimate history does not (sessionStorage). Neither
 * module reads the other's key.
 */
import type { AppSettings, CurrencyCode } from '../types';

export const SETTINGS_STORAGE_KEY = 'quickquote_settings';

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  defaultIncludeVat: true,
  defaultNotes: '',
};

const CURRENCIES: CurrencyCode[] = ['KRW', 'USD'];

/** Anything unreadable or unexpected falls back to the defaults. */
export function loadSettings(): AppSettings {
  let raw: string | null = null;

  try {
    raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
  } catch (error) {
    console.warn('[settings] localStorage is unavailable:', error);
    return DEFAULT_SETTINGS;
  }

  if (!raw) {
    return DEFAULT_SETTINGS;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_SETTINGS;
    }

    const value = parsed as Record<string, unknown>;
    const currency = value.currency;

    return {
      currency: CURRENCIES.includes(currency as CurrencyCode)
        ? (currency as CurrencyCode)
        : DEFAULT_SETTINGS.currency,
      defaultIncludeVat:
        typeof value.defaultIncludeVat === 'boolean'
          ? value.defaultIncludeVat
          : DEFAULT_SETTINGS.defaultIncludeVat,
      defaultNotes:
        typeof value.defaultNotes === 'string' ? value.defaultNotes : DEFAULT_SETTINGS.defaultNotes,
    };
  } catch (error) {
    console.warn('[settings] ignoring unreadable settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/** Throws if localStorage refuses the write; the caller reports it. */
export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}
