export type CartLineInput = {
  quantity: number;
  unitPrice: number;
};

export type CartTotals = {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingTotal: number;
  grandTotal: number;
};

export function calculateCartTotals(lines: CartLineInput[]): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

  const totals: CartTotals = {
    subtotal,
    discountTotal: 0,
    taxTotal: 0,
    shippingTotal: 0,
    grandTotal: subtotal
  };

  return totals;
}

export function mergeQuantity(currentQuantity: number, incomingQuantity: number): number {
  return currentQuantity + incomingQuantity;
}

export function normalizeQuantity(quantity: number): number {
  return Math.max(1, Math.floor(quantity));
}
