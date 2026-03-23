import type { ApiFetch } from "../client";
import type {
  ApiEnvelope,
  Category,
  CreateCategoryInput,
  CreateProductInput,
  ListProductsParams,
  Product,
  UpdateCategoryInput
} from "../types";

export function createCatalogApi(request: ApiFetch) {
  return {
    listProducts(params?: ListProductsParams) {
      return request<ApiEnvelope<Product[]>>("/products", {
        query: params
      });
    },

    getProductBySlug(slug: string) {
      return request<ApiEnvelope<Product>>(`/products/${slug}`);
    },

    listCategories() {
      return request<ApiEnvelope<Category[]>>("/categories");
    },

    adminListCategories() {
      return request<ApiEnvelope<Category[]>>("/admin/categories");
    },

    adminCreateCategory(input: CreateCategoryInput) {
      return request<ApiEnvelope<Category>>("/admin/categories", {
        method: "POST",
        body: input
      });
    },

    adminUpdateCategory(id: string, input: UpdateCategoryInput) {
      return request<ApiEnvelope<Category>>(`/admin/categories/${id}`, {
        method: "PUT",
        body: input
      });
    },

    adminDeleteCategory(id: string) {
      return request<ApiEnvelope<{ id: string }>>(`/admin/categories/${id}`, {
        method: "DELETE"
      });
    },

    adminCreateProduct(input: CreateProductInput) {
      return request<ApiEnvelope<Product>>("/admin/products", {
        method: "POST",
        body: input
      });
    },

    adminPublishProduct(id: string) {
      return request<ApiEnvelope<Product>>(`/admin/products/${id}/publish`, {
        method: "POST"
      });
    }
  };
}
