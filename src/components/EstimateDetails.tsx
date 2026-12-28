import { UserIcon } from './Icons';
import { formatRateLabel } from '../lib/format';
import type { Estimate } from '../types';
import styles from './EstimateDetails.module.css';

interface EstimateDetailsProps {
  estimate: Estimate;
  onChange: <K extends keyof Estimate>(field: K, value: Estimate[K]) => void;
}

export function EstimateDetails({ estimate, onChange }: EstimateDetailsProps) {
  return (
    <section className={`card ${styles.section}`} aria-labelledby="estimate-details-heading">
      <h2 id="estimate-details-heading" className="cardTitle">
        Estimate Details
      </h2>

      <div className={styles.grid}>
        <div className={styles.column}>
          <div className={styles.field}>
            <label className="fieldLabel" htmlFor="estimate-title">
              Estimate Title
            </label>
            <input
              id="estimate-title"
              className="input"
              type="text"
              placeholder="e.g., Website Redesign"
              value={estimate.title}
              onChange={(event) => onChange('title', event.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className="fieldLabel" htmlFor="client-name">
              Client Name
            </label>
            {/* Plain text input — client records / autocomplete are out of scope for now. */}
            <div className={`input ${styles.inputWithIcon}`}>
              <UserIcon size={18} className={styles.inputIcon} />
              <input
                id="client-name"
                className={styles.bareInput}
                type="text"
                placeholder="Type client name"
                value={estimate.clientName}
                onChange={(event) => onChange('clientName', event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className={styles.column}>
          <div className={`${styles.field} ${styles.fieldGrow}`}>
            <label className="fieldLabel" htmlFor="estimate-notes">
              Notes (Optional)
            </label>
            <textarea
              id="estimate-notes"
              className={`input ${styles.textarea}`}
              placeholder="Add any internal or external notes here..."
              value={estimate.notes}
              onChange={(event) => onChange('notes', event.target.value)}
            />
          </div>

          <label className={styles.toggleRow}>
            <input
              className={styles.toggleInput}
              type="checkbox"
              checked={estimate.includeVat}
              onChange={(event) => onChange('includeVat', event.target.checked)}
            />
            <span className={styles.toggleTrack} aria-hidden="true" />
            <span className={styles.toggleLabel}>
              Include VAT ({formatRateLabel(estimate.vatRate)})
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}
