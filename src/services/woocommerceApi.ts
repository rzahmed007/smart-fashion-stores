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
  import.meta.env?.VITE_WC_STORE_URL || 'https://smartfashionstores.in/backend/wp-json/wc/store/v1'
).replace(/\/+$/, '');

const IS_DEV = Boolean(import.meta.env?.DEV);
const DEFAULT_TIMEOUT_MS = 15000;
const CART_TOKEN_KEY = 'sfs_wc_cart_token';
const LEGACY_STORE_NONCE_KEY = 'sfs_wc_store_nonce';
const NONCE_ERROR_CODES = new Set([
  'woocommerce_rest_missing_nonce',
  'woocommerce_rest_invalid_nonce',
]);

export interface CartSessionSnapshot {
  cartToken: string | null;
}

// Store API Nonce is strictly kept in-memory (never persisted to localStorage).
let storeNonce: string | null = null;
let cartTokenMemory: string | null = null;
let cartTokenHydrated = false;
let sessionGeneration = 0;
let inFlightBootstrap: { generation: number; promise: Promise<string | null> } | null = null;

function clearLegacyNonceStorage(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(LEGACY_STORE_NONCE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

clearLegacyNonceStorage();

function readCartToken(): string | null {
  if (cartTokenHydrated) {
    return cartTokenMemory;
  }
  cartTokenHydrated = true;
  try {
    cartTokenMemory =
      typeof localStorage !== 'undefined' ? localStorage.getItem(CART_TOKEN_KEY) || null : null;
  } catch {
    cartTokenMemory = null;
  }
  return cartTokenMemory;
}

function writeCartToken(value: string | null): void {
  cartTokenHydrated = true;
  cartTokenMemory = value || null;
  try {
    if (typeof localStorage === 'undefined') return;
    if (cartTokenMemory) {
      localStorage.setItem(CART_TOKEN_KEY, cartTokenMemory);
    } else {
      localStorage.removeItem(CART_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function devLog(event: string, meta: Record<string, unknown>): void {
  if (!IS_DEV) return;
  console.debug(`[SFS Store API] ${event}`, meta);
}

function cleanMessageText(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function isNonceFailure(status: number, code?: string, rawMessage?: string): boolean {
  if (code && NONCE_ERROR_CODES.has(code)) {
    return true;
  }
  if ((status === 401 || status === 403) && !code && rawMessage && /\bnonce\b/i.test(rawMessage)) {
    return true;
  }
  return false;
}

function sanitizeApiErrorMessage(status: number, code: string | undefined, rawMessage: string): string {
  if (isNonceFailure(status, code, rawMessage)) {
    return 'Your shopping session expired. Please try again.';
  }
  const cleaned = cleanMessageText(rawMessage);
  if (cleaned && !/^WooCommerce API error/i.test(cleaned)) {
    return cleaned;
  }
  if (status >= 500) {
    return 'Store service is temporarily busy. Please try again in a moment.';
  }
  return `Unable to complete your store request (${status}). Please try again.`;
}

function captureSessionHeaders(headers: Headers, requestGeneration: number): void {
  if (requestGeneration !== sessionGeneration) {
    return;
  }
  const nextCartToken = headers.get('Cart-Token')?.trim() || null;
  const nextNonce =
    headers.get('Nonce')?.trim() || headers.get('X-WC-Store-API-Nonce')?.trim() || null;

  if (nextCartToken) {
    writeCartToken(nextCartToken);
  }
  if (nextNonce) {
    storeNonce = nextNonce;
  }
}

function awaitWithAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(new WCApiError('Request timed out or was cancelled.', 408, 'timeout'));
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => {
      reject(new WCApiError('Request timed out or was cancelled.', 408, 'timeout'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (val) => {
        signal.removeEventListener('abort', onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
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

async function ensureStoreSession(options?: {
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<string | null> {
  const forceRefresh = Boolean(options?.forceRefresh);
  if (forceRefresh) {
    storeNonce = null;
  } else if (storeNonce) {
    return storeNonce;
  }

  if (inFlightBootstrap && inFlightBootstrap.generation === sessionGeneration) {
    return awaitWithAbort(inFlightBootstrap.promise, options?.signal);
  }

  const targetGeneration = sessionGeneration;
  devLog('bootstrap_start', {
    forceRefresh,
    hasCartToken: Boolean(readCartToken()),
    generation: targetGeneration,
  });

  const promise = (async (): Promise<string | null> => {
    await executeRawRequest<WCStoreCart>('/cart', {
      method: 'GET',
      withCartSession: true,
      skipPreBootstrap: true,
      skipNonceRetry: true,
      generation: targetGeneration,
    });
    return targetGeneration === sessionGeneration ? storeNonce : null;
  })();

  inFlightBootstrap = { generation: targetGeneration, promise };
  try {
    return await awaitWithAbort(promise, options?.signal);
  } finally {
    if (inFlightBootstrap?.promise === promise) {
      inFlightBootstrap = null;
    }
  }
}

async function executeRawRequest<T>(
  endpoint: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    withCartSession?: boolean;
    signal?: AbortSignal;
    timeoutMs?: number;
    skipPreBootstrap?: boolean;
    skipNonceRetry?: boolean;
    generation?: number;
  }
): Promise<{ data: T; headers: Headers }> {
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const externalSignal = options?.signal;
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      throw new WCApiError('Request timed out or was cancelled.', 408, 'timeout');
    }
    externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const method = options?.method ?? 'GET';
  const attemptGeneration = options?.generation ?? sessionGeneration;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options?.withCartSession) {
    const cartToken = readCartToken();
    if (cartToken) headers['Cart-Token'] = cartToken;
    if (storeNonce) headers['Nonce'] = storeNonce;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal,
    });

    if (options?.withCartSession) {
      captureSessionHeaders(response.headers, attemptGeneration);
    }

    if (!response.ok) {
      let rawMessage = `WooCommerce API error (${response.status})`;
      let code: string | undefined;
      try {
        const errBody = await response.json();
        if (errBody?.message) rawMessage = String(errBody.message);
        if (errBody?.code) code = String(errBody.code);
      } catch {
        // ignore JSON parse error on error body
      }

      const canRetryNonce =
        Boolean(options?.withCartSession) &&
        !options?.skipNonceRetry &&
        !options?.skipPreBootstrap &&
        attemptGeneration === sessionGeneration &&
        isNonceFailure(response.status, code, rawMessage);

      if (canRetryNonce) {
        devLog('nonce_recovery_refresh', {
          endpoint,
          method,
          status: response.status,
          code,
          hasCartToken: Boolean(readCartToken()),
        });
        clearTimeout(timer);
        await ensureStoreSession({ forceRefresh: true, signal: options?.signal });
        if (attemptGeneration === sessionGeneration && storeNonce) {
          return executeRawRequest<T>(endpoint, {
            ...options,
            skipNonceRetry: true,
            generation: attemptGeneration,
          });
        }
      }

      throw new WCApiError(
        sanitizeApiErrorMessage(response.status, code, rawMessage),
        response.status,
        code
      );
    }

    const data = (await response.json()) as T;
    return { data, headers: response.headers };
  } catch (err) {
    if (err instanceof WCApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new WCApiError('Request timed out or was cancelled.', 408, 'timeout');
    }
    throw new WCApiError(
      'Connection issue while reaching the store. Please check your internet connection and try again.',
      0,
      'network_error'
    );
  } finally {
    clearTimeout(timer);
  }
}

async function request<T>(
  endpoint: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    withCartSession?: boolean;
    signal?: AbortSignal;
    timeoutMs?: number;
  }
): Promise<{ data: T; headers: Headers }> {
  const method = options?.method ?? 'GET';
  const isMutation = method !== 'GET';

  if (options?.withCartSession && isMutation && !storeNonce) {
    devLog('bootstrap_before_mutation', {
      endpoint,
      method,
      hasCartToken: Boolean(readCartToken()),
    });
    await ensureStoreSession({ signal: options.signal });
  }

  return executeRawRequest<T>(endpoint, {
    ...options,
    method,
    generation: sessionGeneration,
  });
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
    return readCartToken();
  },

  hasActiveNonce(): boolean {
    return Boolean(storeNonce);
  },

  snapshotCartSession(): CartSessionSnapshot {
    return { cartToken: readCartToken() };
  },

  clearCartSession(): void {
    sessionGeneration += 1;
    storeNonce = null;
    inFlightBootstrap = null;
    writeCartToken(null);
    clearLegacyNonceStorage();
  },

  restoreCartSession(snapshot: CartSessionSnapshot | null): void {
    sessionGeneration += 1;
    storeNonce = null;
    inFlightBootstrap = null;
    writeCartToken(snapshot?.cartToken ?? null);
  },

  async beginIsolatedCartSession(signal?: AbortSignal): Promise<void> {
    this.clearCartSession();
    await ensureStoreSession({ forceRefresh: true, signal });
  },

  async ensureSession(forceRefresh = false, signal?: AbortSignal): Promise<boolean> {
    const nonce = await ensureStoreSession({ forceRefresh, signal });
    return Boolean(nonce);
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
