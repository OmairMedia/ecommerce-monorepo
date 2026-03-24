export type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
  };
};

export type ProductStatus = "draft" | "published";

export type Category = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProductVariant = {
  id: string;
  sku: string;
  title: string;
  price: string;
  stockOnHand: number;
  stockReserved: number;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
  variants: ProductVariant[];
  categories: Array<{
    categoryId: string;
    category: Category;
  }>;
};

export type CartStatus = "active" | "converted" | "abandoned";

export type CartItem = {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
  unitPrice: string;
  variant: ProductVariant & {
    product: Product;
  };
};

export type Cart = {
  id: string;
  token: string;
  status: CartStatus;
  currency: string;
  items: CartItem[];
};

export type CartTotals = {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingTotal: number;
  grandTotal: number;
};

export type CartPayload = {
  cartToken: string;
  cart: Cart;
  totals: CartTotals;
};

export type AddressInput = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type CheckoutSession = {
  id: string;
  cartId: string;
  status: "started" | "completed" | "cancelled";
  shippingMethod: "standard" | "anonymous";
  email: string | null;
  shippingAddress: AddressInput | null;
  billingAddress: AddressInput | null;
  subtotal: string;
  discountTotal: string;
  taxTotal: string;
  shippingTotal: string;
  grandTotal: string;
  currency: string;
  inventoryReservedAt?: string | null;
};

export type PaymentIntentStatus =
  | "requires_payment_method"
  | "processing"
  | "succeeded"
  | "failed";

export type PaymentIntent = {
  id: string;
  checkoutSessionId: string;
  provider: string;
  providerIntentId: string;
  clientSecret?: string | null;
  status: PaymentIntentStatus;
  amount: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
};

export type OrderItem = {
  id: string;
  variantId: string | null;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
};

export type ShipmentEvent = {
  id: string;
  orderId: string;
  type: "packed" | "out_for_delivery" | "delivered";
  note: string | null;
  createdAt: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  shippingMethod: "standard" | "anonymous";
  status: "pending" | "paid" | "fulfilled" | "cancelled";
  paymentStatus: "unpaid" | "paid" | "failed";
  fulfillmentStatus: "unfulfilled" | "fulfilled";
  customerEmail: string | null;
  subtotal: string;
  discountTotal: string;
  taxTotal: string;
  shippingTotal: string;
  grandTotal: string;
  currency: string;
  createdAt: string;
  items: OrderItem[];
  shipmentEvents?: ShipmentEvent[];
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    permissions: string[];
  };
};

export type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
};

export type ListProductsParams = {
  q?: string;
  category?: string;
  status?: ProductStatus;
};

export type CreateCategoryInput = {
  name: string;
  slug: string;
  parentId?: string | null;
};

export type UpdateCategoryInput = {
  name?: string;
  slug?: string;
  parentId?: string | null;
};

export type CreateProductInput = {
  name: string;
  slug: string;
  description: string;
  status?: ProductStatus;
  categoryIds?: string[];
  variants: Array<{
    sku: string;
    title: string;
    price: number;
  }>;
};

export type CreateCheckoutSessionInput = {
  cartToken: string;
  shippingMethod?: "standard" | "anonymous";
  email: string;
  shippingAddress?: AddressInput;
  billingAddress?: AddressInput;
};
