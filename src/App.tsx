import { useEffect, useMemo, useState } from 'react';
import { EstimateDetails } from './components/EstimateDetails';
import { EstimateHistory } from './components/EstimateHistory';
import { FinalSummary } from './components/FinalSummary';
import { Header } from './components/Header';
import { LineItems } from './components/LineItems';
import { SettingsPanel } from './components/SettingsPanel';
import { Sidebar } from './components/Sidebar';
import { SummaryCards } from './components/SummaryCards';
import { calculateEstimate } from './lib/calculations';
import { getEstimate, saveEstimate, toDraft } from './lib/estimateStorage';
import { loadSettings } from './lib/settingsStorage';
import { createEmptyEstimate, sampleEstimate } from './data/sampleEstimate';
import type { AppSettings, Estimate, LineItem, ViewId } from './types';
import styles from './App.module.css';

const STATUS_MESSAGE_MS = 2500;

function createLineItem(): LineItem {
  return {
    id: crypto.randomUUID(),
    name: '',
    quantity: 1,
    unitPrice: 0,
    unitCost: 0,
  };
}

/** Comparable snapshot of the editor, used to detect unsaved changes. */
function snapshot(estimate: Estimate): string {
  return JSON.stringify(estimate);
}

export default function App() {
  const [view, setView] = useState<ViewId>('quick-quote');
  /** Read from localStorage once; re-read is unnecessary since we own the writes. */
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  // Seeded with sample data for review; swap for createEmptyEstimate() to start blank.
  const [estimate, setEstimate] = useState<Estimate>(sampleEstimate);
  /** Id of the history entry this draft belongs to; null for an unsaved estimate. */
  const [currentId, setCurrentId] = useState<string | null>(null);
  /** Snapshot of the draft as it was last saved or loaded. */
  const [baseline, setBaseline] = useState(() => snapshot(sampleEstimate));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const totals = useMemo(() => calculateEstimate(estimate), [estimate]);
  const isDirty = snapshot(estimate) !== baseline;

  useEffect(() => {
    if (statusMessage === null) {
      return;
    }

    const timer = setTimeout(() => setStatusMessage(null), STATUS_MESSAGE_MS);

    return () => clearTimeout(timer);
  }, [statusMessage]);

  /** Replace whatever is in the editor, keeping the dirty tracking in sync. */
  function loadDraft(draft: Estimate, id: string | null) {
    setEstimate(draft);
    setCurrentId(id);
    setBaseline(snapshot(draft));
    setView('quick-quote');
  }

  /** Simple guard instead of a modal system — only asked when work would be lost. */
  function confirmDiscard(): boolean {
    return !isDirty || window.confirm('You have unsaved changes. Discard them?');
  }

  function updateField<K extends keyof Estimate>(field: K, value: Estimate[K]) {
    setEstimate((current) => ({ ...current, [field]: value }));
  }

  function updateItem<K extends keyof LineItem>(id: string, field: K, value: LineItem[K]) {
    setEstimate((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  }

  function removeItem(id: string) {
    setEstimate((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== id),
    }));
  }

  function addItem() {
    setEstimate((current) => ({ ...current, items: [...current.items, createLineItem()] }));
  }

  /** Create on first save, update in place afterwards — never a duplicate entry. */
  function saveCurrentEstimate() {
    try {
      const saved = saveEstimate(estimate, currentId);
      setCurrentId(saved.id);
      setBaseline(snapshot(estimate));
      setStatusMessage('Estimate saved');
    } catch (error) {
      console.error('[app] could not save the estimate:', error);
      setStatusMessage('Could not save — storage unavailable');
    }
  }

  /**
   * Start a blank draft. Both "New Estimate" (header) and "Reset" (summary
   * panel) use this: clearing the fields must also clear `currentId`, otherwise
   * the editor keeps the identity of the estimate that was open and the next
   * save overwrites that history entry instead of appending a new one.
   *
   * The saved history itself is never touched.
   */
  function startBlankEstimate() {
    if (!confirmDiscard()) {
      return;
    }

    loadDraft(createEmptyEstimate(settings), null);
  }

  function openSavedEstimate(id: string) {
    if (id !== currentId && !confirmDiscard()) {
      return;
    }

    const saved = getEstimate(id);

    if (saved === null) {
      setStatusMessage('That estimate is no longer available');
      return;
    }

    loadDraft(toDraft(saved), saved.id);
  }

  function copyEstimate() {
    // TODO: export the estimate as shareable text once the output format is decided.
  }

  const HEADER_COPY: Record<ViewId, { title: string; subtitle: string }> = {
    'quick-quote': { title: 'Estimates', subtitle: 'Create and manage your project estimates' },
    history: { title: 'Estimate History', subtitle: 'Estimates saved in this browser session' },
    settings: { title: 'Settings', subtitle: 'Defaults applied when you create a new estimate' },
  };

  return (
    <div className={styles.app}>
      <Sidebar activeItem={view} onNavigate={setView} />

      <div className={styles.main}>
        <Header
          title={HEADER_COPY[view].title}
          subtitle={HEADER_COPY[view].subtitle}
          onNewEstimate={startBlankEstimate}
        />

        <main className={styles.content}>
          {view === 'history' && (
            <EstimateHistory currentId={currentId} onOpen={openSavedEstimate} />
          )}

          {view === 'settings' && <SettingsPanel settings={settings} onSaved={setSettings} />}

          {view === 'quick-quote' && (
            <>
              <SummaryCards
                totals={totals}
                vatRate={estimate.vatRate}
                currency={estimate.currency}
              />

              <div className={styles.columns}>
                <div className={styles.primaryColumn}>
                  <EstimateDetails estimate={estimate} onChange={updateField} />
                  <LineItems
                    items={estimate.items}
                    currency={estimate.currency}
                    onItemChange={updateItem}
                    onRemoveItem={removeItem}
                    onAddItem={addItem}
                  />
                </div>

                <aside className={styles.sideColumn}>
                  <div className={styles.sticky}>
                    <FinalSummary
                      totals={totals}
                      vatRate={estimate.vatRate}
                      currency={estimate.currency}
                      isDirty={isDirty}
                      statusMessage={statusMessage}
                      onSave={saveCurrentEstimate}
                      onCopy={copyEstimate}
                      onReset={startBlankEstimate}
                    />
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
