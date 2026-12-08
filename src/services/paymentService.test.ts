import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { authApi } from './authApi.ts';
import { razorpayApi, phonepeApi, paymentService, isPhonePeCheckoutEnabled } from './paymentService.ts';

describe('paymentService regression tests', () => {
  it('sends X-WP-Nonce and credentials: include for logged-in Razorpay and PhonePe requests', async () => {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ url: string; headers: Record<string, string>; credentials?: RequestCredentials }> = [];

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = (init?.headers as Record<string, string>) || {};
      calls.push({ url, headers, credentials: init?.credentials });

      if (url.endsWith('/auth/session')) {
        return new Response(
          JSON.stringify({
            authenticated: true,
            user: { id: 42, fullName: 'Test User', email: 'test@example.com', phone: '9999999999' },
            nonce: 'nonce_logged_in_123',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          key_id: 'rzp_test_123',
          razorpay_order_id: 'order_rzp_1',
          amount: 10000,
          currency: 'INR',
          order_id: 101,
          merchant_order_id: 'SFS_101',
          redirect_url: 'https://sandbox.phonepe.com/pay',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    try {
      await authApi.bootstrapSession();

      await razorpayApi.createOrder({ order_id: 101, order_key: 'wc_order_abc' });
      await phonepeApi.initiate({
        order_id: 101,
        order_key: 'wc_order_abc',
        redirect_url: 'https://smartfashionstores.in/order-success',
      });

      const rzpCall = calls.find((c) => c.url.includes('/payments/razorpay/create-order'));
      const ppeCall = calls.find((c) => c.url.includes('/payments/phonepe/initiate'));

      assert.ok(rzpCall, 'Expected Razorpay create-order call');
      assert.equal(rzpCall.credentials, 'include');
      assert.equal(rzpCall.headers['X-WP-Nonce'], 'nonce_logged_in_123');

      assert.ok(ppeCall, 'Expected PhonePe initiate call');
      assert.equal(ppeCall.credentials, 'include');
      assert.equal(ppeCall.headers['X-WP-Nonce'], 'nonce_logged_in_123');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('omits X-WP-Nonce for guest checkout while preserving credentials: include', async () => {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ url: string; headers: Record<string, string>; credentials?: RequestCredentials }> = [];

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = (init?.headers as Record<string, string>) || {};
      calls.push({ url, headers, credentials: init?.credentials });

      if (url.endsWith('/auth/session')) {
        return new Response(
          JSON.stringify({ authenticated: false, user: null, nonce: null }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          key_id: 'rzp_test_123',
          razorpay_order_id: 'order_rzp_guest',
          amount: 5000,
          currency: 'INR',
          order_id: 202,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    try {
      await authApi.bootstrapSession();
      await razorpayApi.createOrder({ order_id: 202, order_key: 'wc_order_guest' });

      const rzpCall = calls.find((c) => c.url.includes('/payments/razorpay/create-order'));
      assert.ok(rzpCall);
      assert.equal(rzpCall.credentials, 'include');
      assert.equal(rzpCall.headers['X-WP-Nonce'], undefined);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('recovers once on rest_cookie_invalid_nonce by refreshing session and retrying', async () => {
    const originalFetch = globalThis.fetch;
    let createOrderAttempts = 0;
    const noncesSent: Array<string | undefined> = [];

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = (init?.headers as Record<string, string>) || {};

      if (url.endsWith('/auth/session')) {
        return new Response(
          JSON.stringify({
            authenticated: true,
            user: { id: 42, fullName: 'Test User', email: 'test@example.com', phone: '9999999999' },
            nonce: 'nonce_refreshed_999',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.includes('/payments/razorpay/create-order')) {
        createOrderAttempts += 1;
        noncesSent.push(headers['X-WP-Nonce']);
        if (createOrderAttempts === 1) {
          return new Response(
            JSON.stringify({ code: 'rest_cookie_invalid_nonce', message: 'Cookie nonce is invalid' }),
            { status: 403, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({
            key_id: 'rzp_test_123',
            razorpay_order_id: 'order_rzp_retry',
            amount: 10000,
            currency: 'INR',
            order_id: 303,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response('{}', { status: 404 });
    }) as typeof fetch;

    try {
      const res = await razorpayApi.createOrder({ order_id: 303, order_key: 'wc_order_303' });
      assert.equal(res.order_id, 303);
      assert.equal(createOrderAttempts, 2);
      assert.equal(noncesSent[1], 'nonce_refreshed_999');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('rejects invalid order_id or empty order_key before making network calls', async () => {
    const originalFetch = globalThis.fetch;
    let fetchCalled = false;
    globalThis.fetch = (async () => {
      fetchCalled = true;
      return new Response('{}', { status: 200 });
    }) as typeof fetch;

    try {
      assert.throws(
        () => razorpayApi.createOrder({ order_id: 0, order_key: 'wc_order_valid' }),
        /Invalid order ID/
      );
      assert.throws(
        () => phonepeApi.initiate({ order_id: 101, order_key: '   ', redirect_url: 'https://example.com' }),
        /Missing order authorization key/
      );
      assert.equal(fetchCalled, false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('enables PhonePe in staging/dev and disables it in production by default', () => {
    assert.equal(isPhonePeCheckoutEnabled({ PROD: false }), true);
    assert.equal(isPhonePeCheckoutEnabled({ PROD: false, VITE_ENABLE_PHONEPE_CHECKOUT: 'true' }), true);
    assert.equal(isPhonePeCheckoutEnabled({ PROD: true }), false);
    assert.equal(isPhonePeCheckoutEnabled({ PROD: true, VITE_ENABLE_PHONEPE_CHECKOUT: 'false' }), false);
    assert.equal(isPhonePeCheckoutEnabled({ PROD: true, VITE_ENABLE_PHONEPE_CHECKOUT: 'true' }), true);
  });

  it('preserves backend gateway availability validation for PhonePe alongside COD and Razorpay', () => {
    const wcMethods = ['cod', 'sfs_razorpay', 'sfs_phonepe'];

    const stagingMethods = paymentService.getAvailableMethods(wcMethods, true, true);
    assert.deepEqual(
      stagingMethods.map((m) => m.id),
      ['cod', 'sfs_razorpay', 'sfs_phonepe']
    );

    const prodMethods = paymentService.getAvailableMethods(wcMethods, true, false);
    assert.deepEqual(
      prodMethods.map((m) => m.id),
      ['cod', 'sfs_razorpay']
    );
  });

  it('supports all WooCommerce gateway combinations without duplicate official/headless gateways', () => {
    // Razorpay only (+ COD)
    assert.deepEqual(
      paymentService.getAvailableMethods(['cod', 'sfs_razorpay'], true, false).map((m) => m.id),
      ['cod', 'sfs_razorpay']
    );

    // PhonePe only (+ COD)
    assert.deepEqual(
      paymentService.getAvailableMethods(['cod', 'sfs_phonepe'], false, true).map((m) => m.id),
      ['cod', 'sfs_phonepe']
    );

    // Both gateways (+ COD)
    assert.deepEqual(
      paymentService.getAvailableMethods(['cod', 'sfs_razorpay', 'sfs_phonepe'], true, true).map((m) => m.id),
      ['cod', 'sfs_razorpay', 'sfs_phonepe']
    );

    // COD only
    assert.deepEqual(
      paymentService.getAvailableMethods(['cod'], false, false).map((m) => m.id),
      ['cod']
    );

    // Duplicate official + headless IDs in WooCommerce payment_methods must not duplicate UI options
    assert.deepEqual(
      paymentService
        .getAvailableMethods(['cod', 'razorpay', 'sfs_razorpay', 'phonepe', 'sfs_phonepe'], true, true)
        .map((m) => m.id),
      ['cod', 'sfs_razorpay', 'sfs_phonepe']
    );
  });
});
