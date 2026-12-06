import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, ColorVariant, OrderSummary, Product, ProductSize } from '@/types';
import type { WCStoreAddress, WCStoreCart, WCStoreCartItem } from '@/types/woocommerce';
import { woocommerceApi } from '@/services/woocommerceApi';
import { decodeHtmlEntities, parseMinorUnitPrice } from '@/services/woocommerceMapper';

interface CartState {
  items: CartItem[];
  wcCart: WCStoreCart | null;
  isSyncing: boolean;
  cartError: string | null;
  buyNowItem: CartItem | null;
  lastOrder: OrderSummary | null;
  recentlyViewedIds: string[];

  syncCart: () => Promise<void>;
  clearCartError: () => void;
  addItem: (
    product: Product,
    selectedColor: ColorVariant,
    selectedSize: ProductSize,
    quantity?: number
  ) => Promise<boolean>;
  setBuyNowItem: (
    product: Product,
    selectedColor: ColorVariant,
    selectedSize: ProductSize,
    quantity?: number
  ) => void;
  clearBuyNowItem: () => void;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateVariant: (
    itemId: string,
    newColor: ColorVariant,
    newSize: ProductSize,
    maxStock?: number
  ) => void;
  removeItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: (code: string) => Promise<void>;
  selectShippingRate: (packageId: number, rateId: string) => Promise<void>;
  updateCustomer: (
    billing: Partial<WCStoreAddress>,
    shipping?: Partial<WCStoreAddress>
  ) => Promise<void>;
  clearCart: () => void;
  setLastOrder: (order: OrderSummary) => void;
  addRecentlyViewed: (productId: string) => void;
}

function mapWCItemToCartItem(wcItem: WCStoreCartItem, existing?: CartItem): CartItem {
  const minorUnit = wcItem.prices?.currency_minor_unit ?? 2;
  const price = parseMinorUnitPrice(wcItem.prices?.price, minorUnit);
  const regularPrice = parseMinorUnitPrice(wcItem.prices?.regular_price, minorUnit);
  const originalPrice = regularPrice > price ? regularPrice : undefined;

  const sizeVar = wcItem.variation?.find((v) => v.attribute.toLowerCase().includes('size'));
  const colorVar = wcItem.variation?.find(
    (v) => v.attribute.toLowerCase().includes('color') || v.attribute.toLowerCase().includes('colour')
  );

  return {
    id: wcItem.key,
    productId: String(wcItem.id),
    sku: wcItem.sku || existing?.sku,
    slug: existing?.slug ?? wcItem.permalink.split('/').filter(Boolean).pop() ?? String(wcItem.id),
    name: decodeHtmlEntities(wcItem.name),
    image: wcItem.images?.[0]?.src || existing?.image || '/images/salwar-suit-emerald.jpg',
    price,
    originalPrice,
    selectedColor: existing?.selectedColor ?? {
      name: colorVar?.value || 'Signature',
      hex: '#263F12',
    },
    selectedSize: (sizeVar?.value as ProductSize) ?? existing?.selectedSize ?? 'Free Size',
    quantity: wcItem.quantity,
    fabric: existing?.fabric ?? 'Artisanal Weave',
  };
}

function buildCartItem(
  product: Product,
  selectedColor: ColorVariant,
  selectedSize: ProductSize,
  quantity: number
): CartItem {
  return {
    id: `${product.id}__${selectedColor.name}__${selectedSize}`,
    productId: product.id,
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    image: selectedColor.image || product.images[0],
    price: product.price,
    originalPrice: product.originalPrice,
    selectedColor,
    selectedSize,
    quantity,
    fabric: product.fabric,
  };
}

let cartQueueTail: Promise<unknown> = Promise.resolve();
let activeSyncPromise: Promise<void> | null = null;

function enqueueCartOperation<T>(operation: () => Promise<T>): Promise<T> {
  const next = cartQueueTail.then(operation, operation);
  cartQueueTail = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      wcCart: null,
      isSyncing: false,
      cartError: null,
      buyNowItem: null,
      lastOrder: null,
      recentlyViewedIds: [],

      clearCartError: () => set({ cartError: null }),

      syncCart: () => {
        if (activeSyncPromise) {
          return activeSyncPromise;
        }
        const promise = enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.getCart();
            const prevItems = get().items;
            const mapped = wcCart.items.map((wcItem) => {
              const match = prevItems.find(
                (p) => p.id === wcItem.key || p.productId === String(wcItem.id)
              );
              return mapWCItemToCartItem(wcItem, match);
            });
            set({ wcCart, items: mapped, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to sync cart with WooCommerce.',
            });
          }
        }).finally(() => {
          if (activeSyncPromise === promise) {
            activeSyncPromise = null;
          }
        });
        activeSyncPromise = promise;
        return promise;
      },

      addItem: (product, selectedColor, selectedSize, quantity = 1) => {
        const numericId = Number(product.id);
        if (!Number.isFinite(numericId) || numericId <= 0) {
          set({ cartError: 'Invalid product ID.' });
          return Promise.resolve(false);
        }
        const safeQty = Math.max(1, Math.floor(quantity));
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.addToCart(numericId, safeQty);
            const prevItems = get().items;
            const mapped = wcCart.items.map((wcItem) => {
              const match = prevItems.find((p) => p.id === wcItem.key);
              if (String(wcItem.id) === product.id && !match) {
                return mapWCItemToCartItem(wcItem, {
                  ...buildCartItem(product, selectedColor, selectedSize, wcItem.quantity),
                  id: wcItem.key,
                });
              }
              return mapWCItemToCartItem(wcItem, match);
            });
            set({ wcCart, items: mapped, isSyncing: false });
            return true;
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to add item to cart.',
            });
            return false;
          }
        });
      },

      setBuyNowItem: (product, selectedColor, selectedSize, quantity = 1) => {
        const sizeInfo = product.sizes.find((s) => s.size === selectedSize);
        const maxStock = sizeInfo?.stockCount ?? 10;
        const clampedQty = Math.min(maxStock, Math.max(1, quantity));
        set({
          buyNowItem: buildCartItem(product, selectedColor, selectedSize, clampedQty),
        });
      },

      clearBuyNowItem: () => set({ buyNowItem: null }),

      updateQuantity: async (itemId, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(itemId);
          return;
        }
        const safeQty = Math.max(1, Math.floor(quantity));
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.updateCartItem(itemId, safeQty);
            const prevItems = get().items;
            const mapped = wcCart.items.map((wcItem) => {
              const match = prevItems.find((p) => p.id === wcItem.key);
              return mapWCItemToCartItem(wcItem, match);
            });
            set({ wcCart, items: mapped, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to update item quantity.',
            });
          }
        });
      },

      updateVariant: (itemId, newColor, newSize, maxStock = 10) => {
        set((state) => {
          const target = state.items.find((i) => i.id === itemId);
          if (!target) return state;
          const nextImage = newColor.image || target.image;
          return {
            items: state.items.map((i) =>
              i.id === itemId
                ? {
                    ...i,
                    selectedColor: newColor,
                    selectedSize: newSize,
                    image: nextImage,
                    quantity: Math.min(maxStock, i.quantity),
                  }
                : i
            ),
          };
        });
      },

      removeItem: (itemId) => {
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.removeCartItem(itemId);
            const prevItems = get().items;
            const mapped = wcCart.items.map((wcItem) => {
              const match = prevItems.find((p) => p.id === wcItem.key);
              return mapWCItemToCartItem(wcItem, match);
            });
            set({ wcCart, items: mapped, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to remove item.',
            });
          }
        });
      },

      applyCoupon: (code) => {
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.applyCoupon(code.trim());
            set({ wcCart, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Invalid or expired coupon.',
            });
            throw err;
          }
        });
      },

      removeCoupon: (code) => {
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.removeCoupon(code);
            set({ wcCart, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to remove coupon.',
            });
          }
        });
      },

      selectShippingRate: (packageId, rateId) => {
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.selectShippingRate(packageId, rateId);
            set({ wcCart, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to update shipping method.',
            });
          }
        });
      },

      updateCustomer: (billing, shipping) => {
        return enqueueCartOperation(async () => {
          set({ isSyncing: true, cartError: null });
          try {
            const wcCart = await woocommerceApi.updateCustomer(billing, shipping);
            set({ wcCart, isSyncing: false });
          } catch (err) {
            set({
              isSyncing: false,
              cartError: err instanceof Error ? err.message : 'Unable to update customer address.',
            });
          }
        });
      },

      clearCart: () => {
        const currentWcItems = get().wcCart?.items ?? [];
        set({ items: [], wcCart: null, cartError: null });
        void (async () => {
          try {
            let serverKeys = currentWcItems.map((item) => item.key).filter(Boolean);
            if (serverKeys.length === 0) {
              const serverCart = await woocommerceApi.getCart();
              serverKeys = (serverCart.items ?? []).map((item) => item.key).filter(Boolean);
            }
            if (serverKeys.length > 0) {
              await Promise.allSettled(
                serverKeys.map((key) => woocommerceApi.removeCartItem(key))
              );
            }
          } catch {
            // Preserve cleared local state even if server sync fails
          } finally {
            woocommerceApi.clearCartSession();
          }
        })();
      },

      setLastOrder: (order) => set({ lastOrder: order }),

      addRecentlyViewed: (productId) =>
        set((state) => {
          const filtered = state.recentlyViewedIds.filter((id) => id !== productId);
          return { recentlyViewedIds: [productId, ...filtered].slice(0, 8) };
        }),
    }),
    {
      name: 'smart-fashion-cart',
      partialize: (state) => ({
        items: state.items,
        lastOrder: state.lastOrder,
        recentlyViewedIds: state.recentlyViewedIds,
      }),
    }
  )
);
