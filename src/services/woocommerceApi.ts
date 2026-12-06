import {
  WCApiError,
  type WCPaginatedResponse,
  type WCProductsQueryParams,
  type WCStoreAddress,
  type WCStoreCart,
  type WCStoreCategory,
  type WCStoreCheckoutPayload,
  type WCStoreCheckoutResponse,
  type WCStoreProduct,
} from '../types/woocommerce.ts';

const BASE_URL = (
  import.meta.env?.VITE_WC_STORE_URL || 'https://s.smartfashionstores.in/wp-json/wc/store/v1'
).replace(/\/+$/, '');

const DEFAULT_TIMEOUT_MS = 15000;
const CART_TOKEN_KEY = 'sfs_wc_cart_token';
const STORE_NONCE_KEY = 'sfs_wc_store_nonce';

function getStoredHeader(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function setStoredHeader(key: string, value: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      if (value.length > 0) {
        searchParams.set(key, value.join(','));
      }
    } else {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

async function request<T>(
  endpoint: string,
  options?: {
    method?: 'GET' | 'POST';
    body?: unknown;
    withCartSession?: boolean;
    signal?: AbortSignal;
    timeoutMs?: number;
  }
): Promise<{ data: T; headers: Headers }> {
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const externalSignal = options?.signal;
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const method = options?.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options?.withCartSession) {
    const cartToken = getStoredHeader(CART_TOKEN_KEY);
    const nonce = getStoredHeader(STORE_NONCE_KEY);
    if (cartToken) headers['Cart-Token'] = cartToken;
    if (nonce) headers['Nonce'] = nonce;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
      signal: controller.signal,
    });

    if (options?.withCartSession) {
      const nextCartToken = response.headers.get('Cart-Token');
      const nextNonce = response.headers.get('Nonce') ?? response.headers.get('X-WC-Store-API-Nonce');
      if (nextCartToken) setStoredHeader(CART_TOKEN_KEY, nextCartToken);
      if (nextNonce) setStoredHeader(STORE_NONCE_KEY, nextNonce);
    }

    if (!response.ok) {
      let message = `WooCommerce API error (${response.status})`;
      let code: string | undefined;
      try {
        const errBody = await response.json();
        if (errBody?.message) message = String(errBody.message);
        if (errBody?.code) code = String(errBody.code);
      } catch {
        // ignore JSON parse error on error body
      }
      throw new WCApiError(message, response.status, code);
    }

    const data = (await response.json()) as T;
    return { data, headers: response.headers };
  } catch (err) {
    if (err instanceof WCApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new WCApiError('Request timed out or was cancelled.', 408, 'timeout');
    }
    throw new WCApiError(
      err instanceof Error ? err.message : 'Unable to connect to WooCommerce store.',
      0,
      'network_error'
    );
  } finally {
    clearTimeout(timer);
  }
}

export const woocommerceApi = {
  async getProducts(
    params: WCProductsQueryParams = {},
    signal?: AbortSignal
  ): Promise<WCPaginatedResponse<WCStoreProduct>> {
    const qs = buildQueryString(params as Record<string, unknown>);
    const { data, headers } = await request<WCStoreProduct[]>(`/products${qs}`, { signal });
    const total = Number(headers.get('X-WP-Total') ?? data.length) || data.length;
    const totalPages = Number(headers.get('X-WP-TotalPages') ?? 1) || 1;
    return { data, total, totalPages };
  },

  async getProductById(id: number, signal?: AbortSignal): Promise<WCStoreProduct> {
    const { data } = await request<WCStoreProduct>(`/products/${id}`, { signal });
    return data;
  },

  async getProductBySlug(slug: string, signal?: AbortSignal): Promise<WCStoreProduct | null> {
    const qs = buildQueryString({ slug, per_page: 1 });
    const { data } = await request<WCStoreProduct[]>(`/products${qs}`, { signal });
    return data[0] ?? null;
  },

  async getCategories(
    params: { page?: number; per_page?: number; hide_empty?: boolean } = { per_page: 100 },
    signal?: AbortSignal
  ): Promise<WCStoreCategory[]> {
    const qs = buildQueryString(params as Record<string, unknown>);
    const { data } = await request<WCStoreCategory[]>(`/products/categories${qs}`, { signal });
    return data;
  },

  getCartToken(): string | null {
    return getStoredHeader(CART_TOKEN_KEY);
  },

  clearCartSession(): void {
    setStoredHeader(CART_TOKEN_KEY, null);
    setStoredHeader(STORE_NONCE_KEY, null);
  },

  async getCart(signal?: AbortSignal): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart', {
      withCartSession: true,
      signal,
    });
    return data;
  },

  async addToCart(
    id: number,
    quantity = 1,
    variation?: { attribute: string; value: string }[],
    signal?: AbortSignal
  ): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/add-item', {
      method: 'POST',
      body: variation && variation.length > 0 ? { id, quantity, variation } : { id, quantity },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async updateCartItem(key: string, quantity: number, signal?: AbortSignal): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/update-item', {
      method: 'POST',
      body: { key, quantity },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async removeCartItem(key: string, signal?: AbortSignal): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/remove-item', {
      method: 'POST',
      body: { key },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async applyCoupon(code: string, signal?: AbortSignal): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/apply-coupon', {
      method: 'POST',
      body: { code },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async removeCoupon(code: string, signal?: AbortSignal): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/remove-coupon', {
      method: 'POST',
      body: { code },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async selectShippingRate(
    packageId: number,
    rateId: string,
    signal?: AbortSignal
  ): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/select-shipping-rate', {
      method: 'POST',
      body: { package_id: packageId, rate_id: rateId },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async updateCustomer(
    billing_address: Partial<WCStoreAddress>,
    shipping_address?: Partial<WCStoreAddress>,
    signal?: AbortSignal
  ): Promise<WCStoreCart> {
    const { data } = await request<WCStoreCart>('/cart/update-customer', {
      method: 'POST',
      body: shipping_address ? { billing_address, shipping_address } : { billing_address },
      withCartSession: true,
      signal,
    });
    return data;
  },

  async submitCheckout(
    payload: WCStoreCheckoutPayload,
    signal?: AbortSignal
  ): Promise<WCStoreCheckoutResponse> {
    const { data } = await request<WCStoreCheckoutResponse>('/checkout', {
      method: 'POST',
      body: payload,
      withCartSession: true,
      signal,
    });
    return data;
  },
};
