import { create } from 'zustand';
import type { ColorVariant, Product } from '@/types';

export interface OpenQuickShopOptions {
  initialColor?: ColorVariant | null;
  triggerEl?: HTMLElement | null;
}

interface UIState {
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  quickShopProduct: Product | null;
  quickShopInitialColor: ColorVariant | null;
  quickShopTriggerEl: HTMLElement | null;
  openCart: () => void;
  closeCart: () => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickShop: (product: Product, options?: OpenQuickShopOptions) => void;
  closeQuickShop: () => void;
  clearQuickShopTrigger: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isCartOpen: false,
  isMobileMenuOpen: false,
  isSearchOpen: false,
  quickShopProduct: null,
  quickShopInitialColor: null,
  quickShopTriggerEl: null,
  openCart: () => set({ isCartOpen: true, isMobileMenuOpen: false, isSearchOpen: false }),
  closeCart: () => set({ isCartOpen: false }),
  openMobileMenu: () => set({ isMobileMenuOpen: true, isCartOpen: false, isSearchOpen: false }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  openSearch: () => set({ isSearchOpen: true, isCartOpen: false, isMobileMenuOpen: false }),
  closeSearch: () => set({ isSearchOpen: false }),
  openQuickShop: (product, options) => {
    const activeFallback =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    set({
      quickShopProduct: product,
      quickShopInitialColor: options?.initialColor ?? null,
      quickShopTriggerEl: options?.triggerEl ?? activeFallback,
    });
  },
  closeQuickShop: () => set({ quickShopProduct: null, quickShopInitialColor: null }),
  clearQuickShopTrigger: () => set({ quickShopTriggerEl: null }),
}));
