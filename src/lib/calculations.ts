import type { Estimate, EstimateTotals, LineItem, LineItemTotals } from '../types';

/** Amount, cost and profit for a single line item. */
export function calculateLineItem(item: LineItem): LineItemTotals {
  const amount = item.quantity * item.unitPrice;
  const cost = item.quantity * item.unitCost;

  return { amount, cost, profit: amount - cost };
}

/** Roll every line item up into the totals shown in the summary cards and panel. */
export function calculateEstimate(estimate: Estimate): EstimateTotals {
  let subtotal = 0;
  let estimatedCost = 0;

  for (const item of estimate.items) {
    const totals = calculateLineItem(item);
    subtotal += totals.amount;
    estimatedCost += totals.cost;
  }

  const vat = estimate.includeVat ? subtotal * estimate.vatRate : 0;
  const estimatedProfit = subtotal - estimatedCost;

  return {
    itemCount: estimate.items.length,
    subtotal,
    vat,
    total: subtotal + vat,
    estimatedCost,
    estimatedProfit,
    profitMargin: subtotal === 0 ? 0 : estimatedProfit / subtotal,
  };
}
