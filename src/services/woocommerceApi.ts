import {
  WCApiError,
  type WCPaginatedResponse,
  type WCProductsQueryParams,
  type WCStoreCategory,
  type WCStoreProduct,
} from '@/types/woocommerce';

const BASE_URL = (
  import.meta.env.VITE_WC_STORE_URL || 'https://s.smartfashionstores.in/wp-json/wc/store/v1'
).replace(/\/+$/, '');

const DEFAULT_TIMEOUT_MS = 15000;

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
  options?: { signal?: AbortSignal; timeoutMs?: number }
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

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });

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
};
