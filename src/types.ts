/** Currencies the app can quote in. KRW has no minor unit, USD has cents. */
export type CurrencyCode = 'KRW' | 'USD';

/** User preferences, applied to NEW estimates only. Stored in localStorage. */
export interface AppSettings {
  currency: CurrencyCode;
  /** Whether a new estimate starts with VAT included. */
  defaultIncludeVat: boolean;
  /** Text pre-filled into the Notes field of a new estimate. */
  defaultNotes: string;
}

/** A single billable row of an estimate. */
export interface LineItem {
  id: string;
  /** Item name, e.g. "UI Design (Homepage + 5 Pages)". */
  name: string;
  quantity: number;
  /** Price charged to the client, per unit. */
  unitPrice: number;
  /** Internal cost to deliver one unit. */
  unitCost: number;
}

/** Everything the user can edit on the Quick Quote screen. */
export interface Estimate {
  title: string;
  clientName: string;
  notes: string;
  /** Fixed at creation time from the current settings; never rewritten later. */
  currency: CurrencyCode;
  includeVat: boolean;
  /** VAT rate as a fraction, e.g. 0.1 for 10%. */
  vatRate: number;
  items: LineItem[];
}

/**
 * An estimate that has been saved to the session history.
 * Same editable shape as `Estimate` plus identity and timestamps — derived
 * totals are deliberately not stored, they are recomputed from `items`.
 */
export interface SavedEstimate extends Estimate {
  id: string;
  /** ISO 8601. Set once, never changed by an update. */
  createdAt: string;
  /** ISO 8601. Refreshed on every save. */
  updatedAt: string;
}

/** The screens reachable from the sidebar. */
export type ViewId = 'quick-quote' | 'history' | 'settings';

/** Per-row values derived from a LineItem. */
export interface LineItemTotals {
  /** quantity * unitPrice */
  amount: number;
  /** quantity * unitCost */
  cost: number;
  /** amount - cost */
  profit: number;
}

/** Whole-estimate values derived from an Estimate. */
export interface EstimateTotals {
  itemCount: number;
  subtotal: number;
  vat: number;
  total: number;
  estimatedCost: number;
  estimatedProfit: number;
  /** Profit / subtotal as a fraction; 0 when subtotal is 0. */
  profitMargin: number;
}
