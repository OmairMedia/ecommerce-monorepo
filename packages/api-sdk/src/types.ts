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

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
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
