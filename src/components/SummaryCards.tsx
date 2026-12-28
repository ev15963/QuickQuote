import type { ComponentType } from 'react';
import {
  BanknoteIcon,
  PackageIcon,
  ReceiptIcon,
  TrendingUpIcon,
  WalletIcon,
} from './Icons';
import { formatCurrency, formatRateLabel } from '../lib/format';
import type { CurrencyCode, EstimateTotals } from '../types';
import styles from './SummaryCards.module.css';

type CardTone = 'default' | 'positive' | 'total';

interface SummaryCard {
  id: string;
  label: string;
  value: string;
  tone: CardTone;
  Icon: ComponentType<{ size?: number }>;
}

interface SummaryCardsProps {
  totals: EstimateTotals;
  vatRate: number;
  currency: CurrencyCode;
}

export function SummaryCards({ totals, vatRate, currency }: SummaryCardsProps) {
  const cards: SummaryCard[] = [
    {
      id: 'items',
      label: 'Items',
      value: String(totals.itemCount),
      tone: 'default',
      Icon: PackageIcon,
    },
    {
      id: 'subtotal',
      label: 'Subtotal',
      value: formatCurrency(totals.subtotal, currency),
      tone: 'default',
      Icon: BanknoteIcon,
    },
    {
      id: 'vat',
      label: `VAT (${formatRateLabel(vatRate)})`,
      value: formatCurrency(totals.vat, currency),
      tone: 'default',
      Icon: ReceiptIcon,
    },
    {
      id: 'profit',
      label: 'Profit',
      value: formatCurrency(totals.estimatedProfit, currency),
      tone: 'positive',
      Icon: TrendingUpIcon,
    },
    {
      id: 'total',
      label: 'Total',
      value: formatCurrency(totals.total, currency),
      tone: 'total',
      Icon: WalletIcon,
    },
  ];

  return (
    <section className={styles.grid} aria-label="Estimate summary">
      {cards.map(({ id, label, value, tone, Icon }) => (
        <article
          key={id}
          className={tone === 'total' ? `card ${styles.card} ${styles.cardTotal}` : `card ${styles.card}`}
        >
          <div className={styles.cardHead}>
            <span className="fieldLabel">{label}</span>
            <span className={styles.cardIcon}>
              <Icon size={20} />
            </span>
          </div>
          <p className={`numeric ${styles.value} ${styles[tone]}`}>{value}</p>
        </article>
      ))}
    </section>
  );
}
