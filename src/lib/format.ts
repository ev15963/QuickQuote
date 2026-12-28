import type { CurrencyCode } from '../types';

/** Intl already knows each currency's decimals: 2 for USD, 0 for KRW. */
const currencyFormatters = new Map<CurrencyCode, Intl.NumberFormat>();

function currencyFormatter(currency: CurrencyCode): Intl.NumberFormat {
  let formatter = currencyFormatters.get(currency);

  if (!formatter) {
    formatter = new Intl.NumberFormat(currency === 'KRW' ? 'ko-KR' : 'en-US', {
      style: 'currency',
      currency,
    });
    currencyFormatters.set(currency, formatter);
  }

  return formatter;
}

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = { KRW: '\u20a9', USD: '$' };

const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** 12450 -> "$12,450.00" (USD) or "\u20a912,450" (KRW) */
export function formatCurrency(value: number, currency: CurrencyCode = 'USD'): string {
  return currencyFormatter(currency).format(value);
}

/** 0.3333 -> "33.3%" */
export function formatPercent(value: number): string {
  return percentFormatter.format(value);
}

/** 0.1 -> "10%" — used for VAT labels, which never need decimals. */
export function formatRateLabel(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

/** ISO timestamp -> "Aug 23, 4:52 PM". Invalid input degrades to a dash. */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);

  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date);
}
