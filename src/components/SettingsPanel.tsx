import { useState } from 'react';
import { saveSettings } from '../lib/settingsStorage';
import { formatRateLabel } from '../lib/format';
import { DEFAULT_VAT_RATE } from '../data/sampleEstimate';
import type { AppSettings, CurrencyCode } from '../types';
import styles from './SettingsPanel.module.css';

const CURRENCY_OPTIONS: { value: CurrencyCode; label: string }[] = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'KRW', label: 'KRW (₩)' },
];

interface SettingsPanelProps {
  settings: AppSettings;
  onSaved: (settings: AppSettings) => void;
}

export function SettingsPanel({ settings, onSaved }: SettingsPanelProps) {
  const [form, setForm] = useState<AppSettings>(settings);
  const [status, setStatus] = useState<string | null>(null);

  function update<K extends keyof AppSettings>(field: K, value: AppSettings[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setStatus(null);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();

    try {
      saveSettings(form);
      onSaved(form);
      setStatus('Settings saved');
    } catch (error) {
      console.error('[settings] could not save:', error);
      setStatus('Could not save — storage unavailable');
    }
  }

  return (
    <form className={`card ${styles.panel}`} onSubmit={submit} aria-labelledby="settings-heading">
      <div>
        <h2 id="settings-heading" className="cardTitle">
          Estimate Defaults
        </h2>
        <p className={styles.subtitle}>
          Applied to new estimates. Estimates already saved keep the values they were created with.
        </p>
      </div>

      <div className={styles.field}>
        <label className="fieldLabel" htmlFor="setting-currency">
          Currency
        </label>
        <select
          id="setting-currency"
          className={`input ${styles.select}`}
          value={form.currency}
          onChange={(event) => update('currency', event.target.value as CurrencyCode)}
        >
          {CURRENCY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <span className="fieldLabel">Default VAT</span>
        <label className={styles.toggleRow}>
          <input
            className={styles.toggleInput}
            type="checkbox"
            checked={form.defaultIncludeVat}
            onChange={(event) => update('defaultIncludeVat', event.target.checked)}
          />
          <span className={styles.toggleTrack} aria-hidden="true" />
          <span className={styles.toggleLabel}>
            Include VAT ({formatRateLabel(DEFAULT_VAT_RATE)}) on new estimates
          </span>
        </label>
      </div>

      <div className={styles.field}>
        <label className="fieldLabel" htmlFor="setting-notes">
          Default Notes
        </label>
        <textarea
          id="setting-notes"
          className={`input ${styles.textarea}`}
          placeholder="Text pre-filled into the Notes field of a new estimate"
          value={form.defaultNotes}
          onChange={(event) => update('defaultNotes', event.target.value)}
        />
      </div>

      <div className={styles.actions}>
        <button type="submit" className="button buttonPrimary">
          Save Settings
        </button>
        <p className={styles.status} role="status">
          {status ?? ''}
        </p>
      </div>
    </form>
  );
}
