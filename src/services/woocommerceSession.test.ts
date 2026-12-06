import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { woocommerceApi } from './woocommerceApi.ts';
import { WCApiError } from '../types/woocommerce.ts';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function makeCartBody(items: Array<{ id: number; key: string; quantity: number }>) {
  return {
    coupons: [],
    shipping_rates: [],
    shipping_address: {},
    billing_address: {},
    items: items.map((it) => ({
      ...it,
      name: `Product ${it.id}`,
      sku: `SKU-${it.id}`,
      permalink: `https://staging.s.smartfashionstores.in/product/${it.id}/`,
      images: [],
      variation: [],
      prices: {
        price: '129900',
        regular_price: '159900',
        sale_price: '129900',
        price_range: null,
        currency_code: 'INR',
        currency_symbol: '₹',
        currency_minor_unit: 2,
        currency_decimal_separator: '.',
        currency_thousand_separator: ',',
        currency_prefix: '₹',
        currency_suffix: '',
      },
      totals: {
        line_subtotal: String(129900 * it.quantity),
        line_subtotal_tax: '0',
        line_total: String(129900 * it.quantity),
        line_total_tax: '0',
        currency_code: 'INR',
        currency_symbol: '₹',
        currency_minor_unit: 2,
      },
    })),
    items_count: items.reduce((s, i) => s + i.quantity, 0),
    items_weight: 0,
    cross_sells: [],
    needs_payment: true,
    needs_shipping: true,
    has_calculated_shipping: false,
    totals: {
      total_items: String(items.reduce((s, i) => s + 129900 * i.quantity, 0)),
      total_items_tax: '0',
      total_fees: '0',
      total_fees_tax: '0',
      total_discount: '0',
      total_discount_tax: '0',
      total_shipping: '0',
      total_shipping_tax: '0',
      total_price: String(items.reduce((s, i) => s + 129900 * i.quantity, 0)),
      total_tax: '0',
      tax_lines: [],
      currency_code: 'INR',
      currency_symbol: '₹',
      currency_minor_unit: 2,
    },
    payment_methods: ['cod'],
    errors: [],
  };
}

describe('woocommerceApi Store API session & nonce lifecycle', () => {
  const originalFetch = globalThis.fetch;
  const originalStorage = (globalThis as { localStorage?: Storage }).localStorage;

  beforeEach(() => {
    (globalThis as { localStorage?: Storage }).localStorage = createMemoryStorage();
    woocommerceApi.clearCartSession();
  });

  afterEach(() => {
    woocommerceApi.clearCartSession();
    globalThis.fetch = originalFetch;
    if (originalStorage) {
      (globalThis as { localStorage?: Storage }).localStorage = originalStorage;
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  });

  it('bootstraps GET /cart before POST /cart/add-item on a fresh session and keeps Nonce out of localStorage', async () => {
    const calls: Array<{ url: string; method: string; headers: Record<string, string>; credentials?: RequestCredentials }> = [];

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      const headerObj: Record<string, string> = {};
      headers.forEach((v, k) => {
        headerObj[k] = v;
      });
      calls.push({
        url: String(input),
        method: init?.method ?? 'GET',
        headers: headerObj,
        credentials: init?.credentials,
      });

      if (String(input).endsWith('/cart')) {
        return new Response(JSON.stringify(makeCartBody([])), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cart-Token': 'jwt-fresh-cart',
            Nonce: 'nonce-fresh-1',
          },
        });
      }

      if (String(input).endsWith('/cart/add-item')) {
        assert.equal(headerObj['nonce'], 'nonce-fresh-1');
        assert.equal(headerObj['cart-token'], 'jwt-fresh-cart');
        assert.equal(headerObj['x-wp-nonce'], undefined);
        return new Response(JSON.stringify(makeCartBody([{ id: 157, key: 'k157', quantity: 1 }])), {
          status: 201,
          headers: {
            'Content-Type': 'application/json',
            'Cart-Token': 'jwt-fresh-cart',
            Nonce: 'nonce-fresh-2',
          },
        });
      }

      throw new Error(`Unexpected endpoint: ${input}`);
    }) as typeof fetch;

    const cart = await woocommerceApi.addToCart(157, 1);
    assert.equal(cart.items.length, 1);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].method, 'GET');
    assert.ok(calls[0].url.endsWith('/cart'));
    assert.equal(calls[1].method, 'POST');
    assert.ok(calls[1].url.endsWith('/cart/add-item'));
    assert.equal(calls[0].credentials, 'include');
    assert.equal(calls[1].credentials, 'include');

    // Store API nonce must NEVER be persisted in localStorage
    assert.equal(localStorage.getItem('sfs_wc_store_nonce'), null);
    assert.equal(localStorage.getItem('sfs_wc_cart_token'), 'jwt-fresh-cart');
    assert.equal(woocommerceApi.hasActiveNonce(), true);
  });

  it('recovers once on 401 woocommerce_rest_missing_nonce and 403 woocommerce_rest_invalid_nonce without duplicate retries', async () => {
    let addCalls = 0;
    let bootstrapCalls = 0;

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      const url = String(input);

      if (url.endsWith('/cart')) {
        bootstrapCalls += 1;
        return new Response(JSON.stringify(makeCartBody([])), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cart-Token': 'jwt-session-1',
            Nonce: `nonce-boot-${bootstrapCalls}`,
          },
        });
      }

      if (url.endsWith('/cart/add-item')) {
        addCalls += 1;
        const sentNonce = headers.get('Nonce');
        if (addCalls === 1) {
          assert.equal(sentNonce, 'nonce-boot-1');
          return new Response(
            JSON.stringify({
              code: 'woocommerce_rest_invalid_nonce',
              message: 'Nonce is invalid.',
              data: { status: 403 },
            }),
            { status: 403, headers: { 'Content-Type': 'application/json' } }
          );
        }
        assert.equal(sentNonce, 'nonce-boot-2');
        return new Response(JSON.stringify(makeCartBody([{ id: 157, key: 'k1', quantity: 2 }])), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cart-Token': 'jwt-session-1',
            Nonce: 'nonce-boot-3',
          },
        });
      }

      throw new Error(`Unexpected endpoint: ${url}`);
    }) as typeof fetch;

    const result = await woocommerceApi.addToCart(157, 2);
    assert.equal(result.items[0].quantity, 2);
    assert.equal(bootstrapCalls, 2);
    assert.equal(addCalls, 2);
  });

  it('stops after at most one nonce retry and sanitizes the user-facing error', async () => {
    let addCalls = 0;
    let bootstrapCalls = 0;

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/cart')) {
        bootstrapCalls += 1;
        return new Response(JSON.stringify(makeCartBody([])), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cart-Token': 'jwt-stuck',
            Nonce: `nonce-try-${bootstrapCalls}`,
          },
        });
      }

      if (url.endsWith('/cart/add-item')) {
        addCalls += 1;
        return new Response(
          JSON.stringify({
            code: 'woocommerce_rest_missing_nonce',
            message: 'Missing the Nonce header. This endpoint requires a valid nonce.',
            data: { status: 401 },
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }

      throw new Error(`Unexpected endpoint: ${url}`);
    }) as typeof fetch;

    await assert.rejects(
      () => woocommerceApi.addToCart(157, 1),
      (err: unknown) => {
        assert.ok(err instanceof WCApiError);
        assert.equal(err.status, 401);
        assert.equal(err.code, 'woocommerce_rest_missing_nonce');
        assert.equal(err.message, 'Your shopping session expired. Please try again.');
        return true;
      }
    );

    assert.equal(addCalls, 2);
    assert.equal(bootstrapCalls, 2);
  });

  it('never retries non-nonce domain errors such as out-of-stock 400 or generic 403/500', async () => {
    let addCalls = 0;
    let bootstrapCalls = 0;

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/cart')) {
        bootstrapCalls += 1;
        return new Response(JSON.stringify(makeCartBody([])), {
          status: 200,
          headers: { 'Content-Type': 'application/json', Nonce: 'nonce-ok' },
        });
      }
      if (url.endsWith('/cart/add-item')) {
        addCalls += 1;
        return new Response(
          JSON.stringify({
            code: 'woocommerce_rest_product_out_of_stock',
            message: 'Sorry, this product is out of stock.',
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Unexpected endpoint: ${url}`);
    }) as typeof fetch;

    await assert.rejects(
      () => woocommerceApi.addToCart(157, 1),
      (err: unknown) => {
        assert.ok(err instanceof WCApiError);
        assert.equal(err.status, 400);
        assert.equal(err.message, 'Sorry, this product is out of stock.');
        return true;
      }
    );

    assert.equal(bootstrapCalls, 1);
    assert.equal(addCalls, 1);
  });

  it('deduplicates concurrent bootstrap refreshes and prevents stale responses from clobbering isolated Buy Now session', async () => {
    let bootstrapCount = 0;
    const deferred: { resolveSlowCart?: (res: Response) => void } = {};

    globalThis.fetch = ((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/cart')) {
        bootstrapCount += 1;
        if (bootstrapCount === 1) {
          return new Promise<Response>((resolve) => {
            deferred.resolveSlowCart = resolve;
          });
        }
        return Promise.resolve(
          new Response(JSON.stringify(makeCartBody([])), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Cart-Token': 'jwt-buy-now',
              Nonce: 'nonce-buy-now',
            },
          })
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify(makeCartBody([{ id: 91, key: 'k91', quantity: 1 }])), {
          status: 201,
          headers: {
            'Content-Type': 'application/json',
            'Cart-Token': 'jwt-buy-now',
            Nonce: 'nonce-buy-now-2',
          },
        })
      );
    }) as typeof fetch;

    // Two concurrent ensureSession calls share a single GET /cart
    const p1 = woocommerceApi.ensureSession();
    const p2 = woocommerceApi.ensureSession();
    assert.equal(bootstrapCount, 1);

    // Meanwhile Buy Now starts an isolated session (bumps generation)
    const snapshot = woocommerceApi.snapshotCartSession();
    const isolatedPromise = woocommerceApi.beginIsolatedCartSession();
    assert.equal(bootstrapCount, 2);
    await isolatedPromise;
    assert.equal(woocommerceApi.getCartToken(), 'jwt-buy-now');

    // Now the older generation GET /cart resolves late with stale tokens — must NOT overwrite jwt-buy-now
    deferred.resolveSlowCart?.(
      new Response(JSON.stringify(makeCartBody([])), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cart-Token': 'jwt-stale-old',
          Nonce: 'nonce-stale-old',
        },
      })
    );
    await Promise.all([p1, p2]);
    assert.equal(woocommerceApi.getCartToken(), 'jwt-buy-now');

    // Restoring original cart session resets active nonce cleanly so next request fetches fresh bound nonce
    woocommerceApi.restoreCartSession(snapshot);
    assert.equal(woocommerceApi.hasActiveNonce(), false);
  });
});
