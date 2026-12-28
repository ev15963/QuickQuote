import { TrashIcon } from './Icons';
import { calculateLineItem } from '../lib/calculations';
import { CURRENCY_SYMBOLS, formatCurrency } from '../lib/format';
import type { CurrencyCode, LineItem } from '../types';
import styles from './LineItems.module.css';

interface LineItemRowProps {
  item: LineItem;
  currency: CurrencyCode;
  onChange: <K extends keyof LineItem>(id: string, field: K, value: LineItem[K]) => void;
  onRemove: (id: string) => void;
}

/** Empty or malformed number inputs fall back to 0 so totals never become NaN. */
function toNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function LineItemRow({ item, currency, onChange, onRemove }: LineItemRowProps) {
  const { amount, profit } = calculateLineItem(item);
  const symbol = CURRENCY_SYMBOLS[currency];

  return (
    <tr className={styles.row}>
      <td className={styles.colName}>
        <input
          className={`input ${styles.cellInput}`}
          type="text"
          placeholder="Item name"
          aria-label="Item name"
          value={item.name}
          onChange={(event) => onChange(item.id, 'name', event.target.value)}
        />
      </td>

      <td className={styles.colQty}>
        <input
          className={`input numeric ${styles.cellInput} ${styles.alignRight}`}
          type="number"
          min={0}
          step={1}
          aria-label="Quantity"
          value={item.quantity}
          onChange={(event) => onChange(item.id, 'quantity', toNumber(event.target.value))}
        />
      </td>

      <td className={styles.colInput}>
        <div className={`input ${styles.currencyInput}`}>
          <span className={styles.currencySymbol} aria-hidden="true">
            {symbol}
          </span>
          <input
            className={`numeric ${styles.bareInput}`}
            type="number"
            min={0}
            step="0.01"
            aria-label="Unit price"
            value={item.unitPrice}
            onChange={(event) => onChange(item.id, 'unitPrice', toNumber(event.target.value))}
          />
        </div>
      </td>

      <td className={styles.colInput}>
        <div className={`input ${styles.currencyInput}`}>
          <span className={styles.currencySymbol} aria-hidden="true">
            {symbol}
          </span>
          <input
            className={`numeric ${styles.bareInput}`}
            type="number"
            min={0}
            step="0.01"
            aria-label="Unit cost"
            value={item.unitCost}
            onChange={(event) => onChange(item.id, 'unitCost', toNumber(event.target.value))}
          />
        </div>
      </td>

      <td className={`numeric ${styles.colDerived} ${styles.derivedCell} ${styles.alignRight}`}>
        {formatCurrency(amount, currency)}
      </td>

      <td
        className={`numeric ${styles.colDerived} ${styles.derivedCell} ${styles.alignRight} ${
          profit < 0 ? styles.negative : styles.positive
        }`}
      >
        {formatCurrency(profit, currency)}
      </td>

      <td className={styles.colAction}>
        <button
          type="button"
          className={styles.removeButton}
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name || 'line item'}`}
        >
          <TrashIcon size={18} />
        </button>
      </td>
    </tr>
  );
}
