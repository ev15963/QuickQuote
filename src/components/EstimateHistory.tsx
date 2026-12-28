import { useState } from 'react';
import { calculateEstimate } from '../lib/calculations';
import { listEstimates } from '../lib/estimateStorage';
import { formatCurrency, formatDateTime } from '../lib/format';
import styles from './EstimateHistory.module.css';

interface EstimateHistoryProps {
  /** Id of the estimate currently open in the editor, if any. */
  currentId: string | null;
  onOpen: (id: string) => void;
}

export function EstimateHistory({ currentId, onOpen }: EstimateHistoryProps) {
  // Read from sessionStorage on mount — the component remounts on every visit,
  // so the list is always the stored truth, not a stale copy in React state.
  const [estimates] = useState(() => listEstimates());

  return (
    <section className={`card ${styles.panel}`} aria-labelledby="history-heading">
      <div className={styles.header}>
        <h2 id="history-heading" className="cardTitle">
          Saved Estimates
        </h2>
        <span className={styles.count}>
          {estimates.length === 1 ? '1 estimate' : `${estimates.length} estimates`} in this session
        </span>
      </div>

      {estimates.length === 0 ? (
        <p className={styles.empty}>
          No estimates saved in this session yet.
          <br />
          Create an estimate and save it to see it here.
        </p>
      ) : (
        <ul className={styles.list}>
          {estimates.map((estimate) => {
            const totals = calculateEstimate(estimate);
            const isOpen = estimate.id === currentId;

            return (
              <li key={estimate.id}>
                <button
                  type="button"
                  className={isOpen ? `${styles.row} ${styles.rowOpen}` : styles.row}
                  onClick={() => onOpen(estimate.id)}
                >
                  <span className={styles.identity}>
                    <span className={styles.title}>
                      {estimate.title || 'Untitled estimate'}
                      {isOpen && <span className={styles.badge}>Open</span>}
                    </span>
                    <span className={styles.client}>{estimate.clientName || 'No client'}</span>
                  </span>

                  <span className={styles.meta}>
                    <span className={`numeric ${styles.total}`}>
                      {formatCurrency(totals.total, estimate.currency)}
                    </span>
                    <span className={styles.updated}>
                      Updated {formatDateTime(estimate.updatedAt)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
