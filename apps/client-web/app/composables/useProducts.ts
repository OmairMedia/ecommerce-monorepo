import type { ListProductsParams } from "@packages/api-sdk";

export function useProducts() {
  const api = useApi();

  async function list(params?: ListProductsParams) {
    return api.catalog.listProducts(params);
  }

  async function getBySlug(slug: string) {
    return api.catalog.getProductBySlug(slug);
  }

  async function listCategories() {
    return api.catalog.listCategories();
  }

  return {
    list,
    getBySlug,
    listCategories
  };
}
