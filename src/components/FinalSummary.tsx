import { CopyIcon, SaveIcon } from './Icons';
import { formatCurrency, formatPercent, formatRateLabel } from '../lib/format';
import type { CurrencyCode, EstimateTotals } from '../types';
import styles from './FinalSummary.module.css';

interface FinalSummaryProps {
  totals: EstimateTotals;
  vatRate: number;
  currency: CurrencyCode;
  /** Unsaved edits exist in the editor. */
  isDirty: boolean;
  /** Short-lived feedback after a save attempt. */
  statusMessage: string | null;
  onSave: () => void;
  onCopy: () => void;
  onReset: () => void;
}

export function FinalSummary({
  totals,
  vatRate,
  currency,
  isDirty,
  statusMessage,
  onSave,
  onCopy,
  onReset,
}: FinalSummaryProps) {
  return (
    <section className={`card ${styles.panel}`} aria-labelledby="final-summary-heading">
      <h2 id="final-summary-heading" className={`cardTitle ${styles.heading}`}>
        Final Summary
      </h2>

      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>Subtotal</dt>
          <dd className={`numeric ${styles.valueStrong}`}>{formatCurrency(totals.subtotal, currency)}</dd>
        </div>
        <div className={styles.row}>
          <dt>VAT ({formatRateLabel(vatRate)})</dt>
          <dd className={`numeric ${styles.valueStrong}`}>{formatCurrency(totals.vat, currency)}</dd>
        </div>

        <div className={styles.divider} role="presentation" />

        <div className={styles.row}>
          <dt>Estimated Cost</dt>
          <dd className="numeric">{formatCurrency(totals.estimatedCost, currency)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Estimated Profit</dt>
          <dd className={`numeric ${styles.valuePositive}`}>
            {formatCurrency(totals.estimatedProfit, currency)}
          </dd>
        </div>
        <div className={styles.row}>
          <dt>Profit Margin</dt>
          <dd>
            <span className={`numeric ${styles.badge}`}>{formatPercent(totals.profitMargin)}</span>
          </dd>
        </div>
      </dl>

      <div className={styles.totalBox}>
        <span className={styles.totalLabel}>Total Amount</span>
        <strong className={`numeric ${styles.totalValue}`}>{formatCurrency(totals.total, currency)}</strong>
      </div>

      <div className={styles.actions}>
        <button type="button" className="button buttonPrimary" onClick={onSave}>
          <SaveIcon size={18} />
          Save Estimate
        </button>
        <button type="button" className="button buttonSecondary" onClick={onCopy}>
          <CopyIcon size={18} />
          Copy Estimate
        </button>
        <button type="button" className="button buttonTertiary" onClick={onReset}>
          Reset
        </button>

        {/* Lightweight feedback — no toast library for one message. */}
        <p className={styles.status} role="status">
          {statusMessage ?? (isDirty ? 'Unsaved changes' : '')}
        </p>
      </div>
    </section>
  );
}
