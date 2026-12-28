import type { AppSettings, Estimate } from '../types';
import { DEFAULT_SETTINGS } from '../lib/settingsStorage';

export const DEFAULT_VAT_RATE = 0.1;

/**
 * Placeholder data so the UI can be reviewed against the mockup.
 * Swap `sampleEstimate` for `createEmptyEstimate()` in App.tsx to start blank —
 * nothing else imports this file.
 */
export const sampleEstimate: Estimate = {
  title: 'Website Redesign Phase 1',
  clientName: 'Acme Corp',
  notes: 'Includes standard revisions as per contract.',
  currency: 'USD',
  includeVat: true,
  vatRate: DEFAULT_VAT_RATE,
  items: [
    {
      id: 'item-1',
      name: 'UX Research & Discovery',
      quantity: 1,
      unitPrice: 2500,
      unitCost: 1000,
    },
    {
      id: 'item-2',
      name: 'UI Design (Homepage + 5 Pages)',
      quantity: 40,
      unitPrice: 150,
      unitCost: 100,
    },
    {
      id: 'item-3',
      name: 'Frontend Development Setup',
      quantity: 1,
      unitPrice: 3950,
      unitCost: 3300,
    },
  ],
};

/** A blank estimate seeded from the user's settings (currency, VAT, notes). */
export function createEmptyEstimate(settings: AppSettings = DEFAULT_SETTINGS): Estimate {
  return {
    title: '',
    clientName: '',
    notes: settings.defaultNotes,
    currency: settings.currency,
    includeVat: settings.defaultIncludeVat,
    vatRate: DEFAULT_VAT_RATE,
    items: [],
  };
}

/** Sidebar profile placeholder — replaced once accounts exist. */
export const currentUser = {
  name: 'Jane Doe',
  role: 'Consultant',
} as const;
