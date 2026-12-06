import { COLLECTIONS } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import type { CategorySlug, OccasionType, Product, ProductSize } from '@/types';

export type SortOption =
  | 'featured'
  | 'newest'
  | 'bestseller'
  | 'price-asc'
  | 'price-desc'
  | 'rating';

export type AvailabilityFilter = 'all' | 'in-stock' | 'out-of-stock';

export interface ProductFilterCriteria {
  query?: string;
  categories?: CategorySlug[];
  collections?: string[];
  minPrice?: number;
  maxPrice?: number;
  sizes?: ProductSize[];
  colors?: string[];
  fabrics?: string[];
  occasions?: OccasionType[];
  inStockOnly?: boolean;
  availability?: AvailabilityFilter;
  newArrivalsOnly?: boolean;
  sort?: SortOption;
}

function isProductInStock(product: Product): boolean {
  if (!product.sizes || product.sizes.length === 0) return true;
  return product.sizes.some((s) => s.inStock && s.stockCount > 0);
}

const FABRIC_FAMILIES = ['Chanderi', 'Cotton', 'Silk', 'Linen', 'Banarasi', 'Velvet'] as const;

export const catalogService = {
  getAllProducts(): Product[] {
    return useCatalogStore.getState().products;
  },

  getNewArrivals(limit = 4): Product[] {
    const products = useCatalogStore.getState().products;
    return products.filter((p) => p.isNewArrival).slice(0, limit);
  },

  getBestSellers(limit = 4): Product[] {
    const products = useCatalogStore.getState().products;
    return products.filter((p) => p.isBestSeller).slice(0, limit);
  },

  /**
   * Returns a curated selection of products for the interactive hero clothing rail,
   * prioritizing distinct primary garment imagery across categories.
   * Designed to be backed by dynamic WooCommerce API queries in production.
   */
  getHeroRailProducts(limit = 7): Product[] {
    const preferredOrder = [
      'sfs-002', // Aaranya Ivory Botanical Kurti Set
      'sfs-003', // Veda Moss Mandarin Collar Kurta Set
      'sfs-004', // Noor Emerald Banarasi Zari Sharara Set
      'sfs-001', // Maharani Emerald Chanderi Anarkali Set (initial center showcase)
      'sfs-005', // Kaveri Olive Pintuck Linen Set
      'sfs-007', // Ira Olive Velvet & Tissue Ensemble
      'sfs-008', // Meera Sage Embroidered Chanderi Kurti
    ];

    const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
    const selected: Product[] = [];
    const seenImages = new Set<string>();

    for (const id of preferredOrder) {
      const product = byId.get(id);
      if (product && product.images[0] && !seenImages.has(product.images[0])) {
        selected.push(product);
        seenImages.add(product.images[0]);
      }
    }

    // Fill dynamically from remaining catalog items if preferred items are unavailable (e.g., WooCommerce feed)
    for (const product of PRODUCTS) {
      if (selected.length >= limit) break;
      const primaryImg = product.images[0];
      if (primaryImg && !seenImages.has(primaryImg) && !selected.some((s) => s.id === product.id)) {
        selected.push(product);
        seenImages.add(primaryImg);
      }
    }

    return selected.slice(0, limit);
  },

  getProductsByCategory(slug: CategorySlug): Product[] {
    return useCatalogStore.getState().products.filter((p) => p.categorySlug === slug);
  },

  getProductBySlug(slug: string): Product | undefined {
    return useCatalogStore.getState().products.find((p) => p.slug === slug);
  },

  getProductsByIds(ids: string[]): Product[] {
    const products = useCatalogStore.getState().products;
    const map = new Map(products.map((p) => [p.id, p]));
    return ids.map((id) => map.get(id)).filter((p): p is Product => Boolean(p));
  },

  getRelatedProducts(product: Product, limit = 4): Product[] {
    const products = useCatalogStore.getState().products;
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.categorySlug === product.categorySlug
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
    );
    return [...sameCategory, ...others].slice(0, limit);
  },

  getCategories() {
    return useCatalogStore.getState().categories;
  },

  getCategoryBySlug(slug: string) {
    return useCatalogStore.getState().categories.find((c) => c.slug === slug);
  },

  getCollections() {
    return COLLECTIONS;
  },

  getCollectionBySlug(slug: string) {
    return COLLECTIONS.find((c) => c.slug === slug);
  },

  getFilterFacets() {
    const products = useCatalogStore.getState().products;
    const categories = useCatalogStore.getState().categories;
    const colorMap = new Map<string, string>();
    const sizeSet = new Set<ProductSize>();
    const fabricSet = new Set<string>();
    const occasionSet = new Set<OccasionType>();
    const categoryCountMap = new Map<string, number>();
    let minPrice = Infinity;
    let maxPrice = 0;
    let inStockCount = 0;
    let outOfStockCount = 0;
    let hasRatings = false;
    let hasBestSellers = false;

<<<<<<< HEAD
    for (const p of products) {
      for (const c of p.colors) {
=======
    for (const p of PRODUCTS) {
      if (typeof p.price === 'number') {
        if (p.price < minPrice) minPrice = p.price;
        if (p.price > maxPrice) maxPrice = p.price;
      }
      if (p.rating > 0) hasRatings = true;
      if (p.isBestSeller) hasBestSellers = true;
      if (isProductInStock(p)) inStockCount += 1;
      else outOfStockCount += 1;

      if (p.categorySlug) {
        categoryCountMap.set(p.categorySlug, (categoryCountMap.get(p.categorySlug) ?? 0) + 1);
      }
      if (p.fabric?.trim()) {
        // Group cleanly by primary fabric keyword if available, else full label
        const matchedFamily = FABRIC_FAMILIES.find((fam) =>
          p.fabric.toLowerCase().includes(fam.toLowerCase())
        );
        fabricSet.add(matchedFamily ?? p.fabric.trim());
      }
      for (const occ of p.occasion ?? []) {
        occasionSet.add(occ);
      }
      for (const c of p.colors ?? []) {
>>>>>>> origin/Juned
        if (!colorMap.has(c.name)) colorMap.set(c.name, c.hex);
      }
      for (const s of p.sizes ?? []) {
        sizeSet.add(s.size);
      }
    }

<<<<<<< HEAD
    const orderedSizes: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'];
    return {
      categories,
=======
    const orderedSizes: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
    const safeMin = Number.isFinite(minPrice) ? Math.floor(minPrice / 100) * 100 : 0;
    const safeMax = maxPrice > 0 ? Math.ceil(maxPrice / 100) * 100 : 15000;

    return {
      categories: CATEGORIES.map((c) => ({
        ...c,
        actualCount: categoryCountMap.get(c.slug) ?? 0,
      })),
>>>>>>> origin/Juned
      collections: COLLECTIONS,
      colors: Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex })),
      sizes: orderedSizes.filter((s) => sizeSet.has(s)),
      fabrics: Array.from(fabricSet),
      occasions: Array.from(occasionSet),
      priceBounds: { min: safeMin, max: Math.max(safeMin + 500, safeMax) },
      availability: {
        inStockCount,
        outOfStockCount,
        hasOutOfStock: outOfStockCount > 0,
      },
      hasRatings,
      hasBestSellers,
    };
  },

  filterProducts(criteria: ProductFilterCriteria): Product[] {
    let result = [...useCatalogStore.getState().products];

    if (criteria.newArrivalsOnly) {
      result = result.filter((p) => p.isNewArrival);
    }

    if (criteria.query?.trim()) {
      const q = criteria.query.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortSubtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.occasion.some((o) => o.toLowerCase().includes(q))
      );
    }

    if (criteria.categories && criteria.categories.length > 0) {
      result = result.filter((p) => criteria.categories!.includes(p.categorySlug));
    }

    if (criteria.collections && criteria.collections.length > 0) {
      result = result.filter(
        (p) => p.collectionSlug && criteria.collections!.includes(p.collectionSlug)
      );
    }

    if (typeof criteria.minPrice === 'number') {
      result = result.filter((p) => p.price >= criteria.minPrice!);
    }

    if (typeof criteria.maxPrice === 'number') {
      result = result.filter((p) => p.price <= criteria.maxPrice!);
    }

    if (criteria.sizes && criteria.sizes.length > 0) {
      result = result.filter((p) =>
        p.sizes.some((s) => s.inStock && criteria.sizes!.includes(s.size))
      );
    }

    if (criteria.colors && criteria.colors.length > 0) {
      result = result.filter((p) =>
        p.colors.some((c) => criteria.colors!.includes(c.name))
      );
    }

    if (criteria.fabrics && criteria.fabrics.length > 0) {
      result = result.filter((p) =>
        criteria.fabrics!.some((fab) => p.fabric.toLowerCase().includes(fab.toLowerCase()))
      );
    }

    if (criteria.occasions && criteria.occasions.length > 0) {
      result = result.filter((p) =>
        p.occasion.some((occ) => criteria.occasions!.includes(occ))
      );
    }

    if (criteria.availability === 'in-stock' || criteria.inStockOnly) {
      result = result.filter((p) => isProductInStock(p));
    } else if (criteria.availability === 'out-of-stock') {
      result = result.filter((p) => !isProductInStock(p));
    }

    switch (criteria.sort) {
      case 'newest':
        result.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
        break;
      case 'bestseller':
        result.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'featured':
      default:
        break;
    }

    return result;
  },
};
