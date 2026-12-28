import { PlusIcon } from './Icons';
import { LineItemRow } from './LineItemRow';
import type { CurrencyCode, LineItem } from '../types';
import styles from './LineItems.module.css';

interface LineItemsProps {
  items: LineItem[];
  currency: CurrencyCode;
  onItemChange: <K extends keyof LineItem>(id: string, field: K, value: LineItem[K]) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: () => void;
}

export function LineItems({
  items,
  currency,
  onItemChange,
  onRemoveItem,
  onAddItem,
}: LineItemsProps) {
  return (
    <section className={`card ${styles.section}`} aria-labelledby="line-items-heading">
      <div className={styles.header}>
        <h2 id="line-items-heading" className="cardTitle">
          Line Items
        </h2>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className={styles.colName}>
                Item Name
              </th>
              <th scope="col" className={`${styles.colQty} ${styles.alignRight}`}>
                Qty
              </th>
              <th scope="col" className={`${styles.colInput} ${styles.alignRight}`}>
                Unit Price
              </th>
              <th scope="col" className={`${styles.colInput} ${styles.alignRight}`}>
                Cost
              </th>
              <th scope="col" className={`${styles.colDerived} ${styles.alignRight}`}>
                Amount
              </th>
              <th scope="col" className={`${styles.colDerived} ${styles.alignRight}`}>
                Profit
              </th>
              <th scope="col" className={styles.colAction}>
                <span className={styles.srOnly}>Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <LineItemRow
                key={item.id}
                item={item}
                currency={currency}
                onChange={onItemChange}
                onRemove={onRemoveItem}
              />
            ))}
            {items.length === 0 && (
              <tr>
                <td className={styles.emptyState} colSpan={7}>
                  No line items yet. Add your first item to start the estimate.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <button type="button" className={styles.addButton} onClick={onAddItem}>
          <PlusIcon size={18} />
          Add Item
        </button>
      </div>
    </section>
  );
}
