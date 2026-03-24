export type CartItemSnapshot = {
  variantId: string;
  quantity: number;
  unitPrice: number;
  productName: string;
  sku: string;
};

export function generateOrderNumber(now = new Date()): string {
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ORD-${stamp}-${random}`;
}

export function buildOrderItems(items: CartItemSnapshot[]) {
  return items.map((item) => ({
    variantId: item.variantId,
    productName: item.productName,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.quantity * item.unitPrice
  }));
}
