import { create } from 'zustand';
import type { Category, Product } from '@/types';
import { woocommerceApi } from '@/services/woocommerceApi';
import { mapWCCategoryToCategory, mapWCProductToProduct } from '@/services/woocommerceMapper';

interface CatalogState {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  fetchCatalog: (force?: boolean) => Promise<void>;
  getProductBySlug: (slug: string) => Product | undefined;
  getCategoryBySlug: (slug: string) => Category | undefined;
}

let inFlightPromise: Promise<void> | null = null;

export const useCatalogStore = create<CatalogState>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  fetchCatalog: async (force = false) => {
    const { hasLoaded } = get();
    if (hasLoaded && !force) return;
    if (inFlightPromise && !force) return inFlightPromise;

    set({ isLoading: true, error: null });

    inFlightPromise = (async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          woocommerceApi.getProducts({ per_page: 100 }),
          woocommerceApi.getCategories({ per_page: 100, hide_empty: true }),
        ]);

        const products = productsRes.data.map(mapWCProductToProduct);
        const categories = categoriesRes.map(mapWCCategoryToCategory);

        set({
          products,
          categories,
          isLoading: false,
          hasLoaded: true,
          error: null,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to load products from WooCommerce.';
        set({
          isLoading: false,
          error: message,
        });
      } finally {
        inFlightPromise = null;
      }
    })();

    return inFlightPromise;
  },

  getProductBySlug: (slug) => get().products.find((p) => p.slug === slug),
  getCategoryBySlug: (slug) => get().categories.find((c) => c.slug === slug),
}));
