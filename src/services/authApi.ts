import { WCApiError } from '../types/woocommerce.ts';

const WP_BASE_URL = (
  import.meta.env?.VITE_WC_STORE_URL || 'https://s.smartfashionstores.in/wp-json/wc/store/v1'
).replace(/\/wc\/store\/v1\/?$/, '/sfs/v1');

let memoryNonce: string | null = null;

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

async function authRequest<T>(
  endpoint: string,
  options: { method?: 'GET' | 'POST'; body?: unknown } = {}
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

  async getMe(): Promise<AuthResponse> {
    return authRequest<AuthResponse>('/account/me');
  },

  async getOrders(): Promise<CustomerOrderSummary[]> {
    return authRequest<CustomerOrderSummary[]>('/account/orders');
  },

  async getOrderById(orderId: string): Promise<CustomerOrderSummary> {
    return authRequest<CustomerOrderSummary>(`/account/orders/${encodeURIComponent(orderId)}`);
  },
};
