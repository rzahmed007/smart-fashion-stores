import { create } from 'zustand';
import {
  authApi,
  type AuthUser,
  type CustomerOrderDetail,
  type CustomerOrderSummary,
} from '@/services/authApi';

export interface CustomerAddress {
  first_name: string;
  last_name: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  phone: string;
}

const EMPTY_ADDRESS: CustomerAddress = {
  first_name: '',
  last_name: '',
  address_1: '',
  address_2: '',
  city: '',
  state: '',
  postcode: '',
  country: 'IN',
  phone: '',
};

interface CustomerState {
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  isLoading: boolean;
  error: string | null;
  profile: AuthUser | null;
  billingAddress: CustomerAddress;
  shippingAddress: CustomerAddress;
  orders: CustomerOrderSummary[];
  ordersTotal: number;
  ordersTotalPages: number;
  selectedOrder: CustomerOrderDetail | null;
  bootstrapSession: () => Promise<void>;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (payload: { fullName: string; phone: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  fetchAddresses: () => Promise<void>;
  saveAddress: (type: 'billing' | 'shipping', address: CustomerAddress) => Promise<void>;
  fetchOrders: (page?: number, perPage?: number) => Promise<void>;
  fetchOrderById: (orderId: string) => Promise<CustomerOrderDetail | null>;
  clearError: () => void;
}

function normalizeAddress(raw?: Record<string, string>): CustomerAddress {
  return {
    first_name: raw?.first_name ?? '',
    last_name: raw?.last_name ?? '',
    address_1: raw?.address_1 ?? '',
    address_2: raw?.address_2 ?? '',
    city: raw?.city ?? '',
    state: raw?.state ?? '',
    postcode: raw?.postcode ?? '',
    country: raw?.country || 'IN',
    phone: raw?.phone ?? '',
  };
}

let bootstrapPromise: Promise<void> | null = null;

export const useCustomerStore = create<CustomerState>((set, get) => ({
  isAuthenticated: false,
  isBootstrapping: true,
  isLoading: false,
  error: null,
  profile: null,
  billingAddress: EMPTY_ADDRESS,
  shippingAddress: EMPTY_ADDRESS,
  orders: [],
  ordersTotal: 0,
  ordersTotalPages: 1,
  selectedOrder: null,

  clearError: () => set({ error: null }),

  bootstrapSession: async () => {
    if (bootstrapPromise) return bootstrapPromise;
    set({ isBootstrapping: true });
    bootstrapPromise = (async () => {
      try {
        const res = await authApi.bootstrapSession();
        if (res.authenticated && res.user) {
          set({
            isAuthenticated: true,
            profile: res.user,
            isBootstrapping: false,
          });
        } else {
          set({
            isAuthenticated: false,
            profile: null,
            isBootstrapping: false,
          });
        }
      } catch {
        set({
          isAuthenticated: false,
          profile: null,
          isBootstrapping: false,
        });
      } finally {
        bootstrapPromise = null;
      }
    })();
    return bootstrapPromise;
  },

  login: async (identifier, password, rememberMe = true) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.login({ identifier, password, rememberMe });
      set({
        isAuthenticated: true,
        profile: res.user,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.register(payload);
      set({
        isAuthenticated: true,
        profile: res.user,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to create account.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await authApi.logout();
    } finally {
      set({
        isAuthenticated: false,
        profile: null,
        billingAddress: EMPTY_ADDRESS,
        shippingAddress: EMPTY_ADDRESS,
        orders: [],
        ordersTotal: 0,
        ordersTotalPages: 1,
        selectedOrder: null,
        isLoading: false,
        error: null,
      });
    }
  },

  updateProfile: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.updateProfile(payload);
      set({ profile: res.user, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update profile.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      set({ isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to change password.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  fetchAddresses: async () => {
    if (!get().isAuthenticated) return;
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.getAddresses();
      set({
        billingAddress: normalizeAddress(res.billing),
        shippingAddress: normalizeAddress(res.shipping),
        isLoading: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load addresses.';
      set({ isLoading: false, error: message });
    }
  },

  saveAddress: async (type, address) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.updateAddress(type, address as unknown as Record<string, string>);
      set((state) => ({
        billingAddress: type === 'billing' ? address : state.billingAddress,
        shippingAddress: type === 'shipping' ? address : state.shippingAddress,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save address.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  fetchOrders: async (page = 1, perPage = 10) => {
    if (!get().isAuthenticated) return;
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.getOrders(page, perPage);
      set({
        orders: res.orders,
        ordersTotal: res.total,
        ordersTotalPages: res.totalPages,
        isLoading: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load orders.';
      set({ isLoading: false, error: message });
    }
  },

  fetchOrderById: async (orderId) => {
    if (!get().isAuthenticated) return null;
    set({ isLoading: true, error: null });
    try {
      const detail = await authApi.getOrderById(orderId);
      set({ selectedOrder: detail, isLoading: false });
      return detail;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load order details.';
      set({ selectedOrder: null, isLoading: false, error: message });
      return null;
    }
  },
}));
