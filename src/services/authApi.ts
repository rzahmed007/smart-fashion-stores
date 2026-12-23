import { WCApiError } from '../types/woocommerce.ts';

const WP_BASE_URL = (
  import.meta.env?.VITE_WC_STORE_URL || 'https://smartfashionstores.in/backend/wp-json/wc/store/v1'
).replace(/\/wc\/store\/v1\/?$/, '/sfs/v1');

let memoryNonce: string | null = null;

export function getAuthNonce(): string | null {
  return memoryNonce;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
}

export interface AuthResponse {
  user: AuthUser;
  nonce: string;
}

export interface CustomerOrderSummary {
  orderId: string;
  createdAt: string;
  status: string;
  total: number;
  paymentMethod: string;
}

export interface CustomerOrderItem {
  name: string;
  quantity: number;
  total: number;
}

export interface CustomerOrderDetail extends CustomerOrderSummary {
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  items: CustomerOrderItem[];
}

export interface CustomerOrdersResponse {
  orders: CustomerOrderSummary[];
  total: number;
  totalPages: number;
}

export interface SessionBootstrapResponse {
  authenticated: boolean;
  user: AuthUser | null;
  nonce: string | null;
}

async function authRequest<T>(
  endpoint: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; retryOnNonce?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryNonce) {
    headers['X-WP-Nonce'] = memoryNonce;
  }

  const response = await fetch(`${WP_BASE_URL}${endpoint}`, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Authentication error (${response.status})`;
    let code: string | undefined;
    try {
      const err = await response.json();
      if (err?.message) message = String(err.message);
      if (err?.code) code = String(err.code);
    } catch {
      // ignore
    }
    if (code === 'rest_cookie_invalid_nonce' && options.retryOnNonce !== false) {
      const refreshed = await authApi.bootstrapSession();
      if (refreshed.authenticated && refreshed.nonce) {
        return authRequest<T>(endpoint, { ...options, retryOnNonce: false });
      }
    }
    throw new WCApiError(message, response.status, code);
  }

  const data = (await response.json()) as T;
  if (data && typeof data === 'object' && 'nonce' in data) {
    const maybeNonce = (data as { nonce?: unknown }).nonce;
    if (typeof maybeNonce === 'string') {
      memoryNonce = maybeNonce;
    }
  }
  return data;
}

export const authApi = {
  async bootstrapSession(): Promise<SessionBootstrapResponse> {
    const res = await authRequest<SessionBootstrapResponse>('/auth/session', { retryOnNonce: false });
    memoryNonce = res.authenticated && res.nonce ? res.nonce : null;
    return res;
  },

  async register(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    return authRequest<AuthResponse>('/auth/register', { method: 'POST', body: payload });
  },

  async login(payload: {
    identifier: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<AuthResponse> {
    return authRequest<AuthResponse>('/auth/login', { method: 'POST', body: payload });
  },

  async logout(): Promise<void> {
    await authRequest<{ success: boolean }>('/auth/logout', { method: 'POST' });
    memoryNonce = null;
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    return authRequest<{ success: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  },

  async resetPassword(payload: {
    key: string;
    login: string;
    newPassword: string;
  }): Promise<{ success: boolean }> {
    return authRequest<{ success: boolean }>('/auth/reset-password', {
      method: 'POST',
      body: payload,
    });
  },

  async getMe(): Promise<AuthResponse> {
    return authRequest<AuthResponse>('/account/me');
  },

  async updateProfile(payload: { fullName: string; phone: string }): Promise<{ user: AuthUser }> {
    return authRequest<{ user: AuthUser }>('/account/me', {
      method: 'POST',
      body: payload,
    });
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ success: boolean; nonce: string }> {
    return authRequest<{ success: boolean; nonce: string }>('/account/password', {
      method: 'POST',
      body: payload,
    });
  },

  async getAddresses(): Promise<{
    billing: Record<string, string>;
    shipping: Record<string, string>;
  }> {
    return authRequest('/account/addresses');
  },

  async updateAddress(
    type: 'billing' | 'shipping',
    address: Record<string, string>
  ): Promise<{ success: boolean }> {
    return authRequest('/account/addresses', {
      method: 'POST',
      body: { type, address },
    });
  },

  async getOrders(page = 1, perPage = 10): Promise<CustomerOrdersResponse> {
    return authRequest<CustomerOrdersResponse>(`/account/orders?page=${page}&per_page=${perPage}`);
  },

  async getOrderById(orderId: string): Promise<CustomerOrderDetail> {
    return authRequest<CustomerOrderDetail>(`/account/orders/${encodeURIComponent(orderId)}`);
  },
};
