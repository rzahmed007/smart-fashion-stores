import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { woocommerceApi } from './woocommerceApi.ts';
import { paymentService } from './paymentService.ts';
import { WCApiError } from '../types/woocommerce.ts';

function mockFetchOnce(status: number, body: unknown, headers: Record<string, string> = {}) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    })) as typeof fetch;

  return () => {
    globalThis.fetch = originalFetch;
  };
}

describe('woocommerceApi cart & checkout (mocked fetch)', () => {
  it('fetches cart and returns server-calculated totals', async () => {
    const restore = mockFetchOnce(
      200,
      {
        items: [{ key: 'abc', id: 157, quantity: 1, name: 'SENISA' }],
        items_count: 1,
        totals: { total_price: '229900', currency_minor_unit: 2 },
        payment_methods: ['cod'],
      },
      { 'Cart-Token': 'tok_123', Nonce: 'non_456' }
    );

    try {
      const cart = await woocommerceApi.getCart();
      assert.equal(cart.items_count, 1);
      assert.equal(cart.totals.total_price, '229900');
    } finally {
      restore();
    }
  });

  it('adds, updates, and removes cart items', async () => {
    let restore = mockFetchOnce(200, { items: [{ key: 'k1', id: 157, quantity: 1 }], items_count: 1 });
    try {
      const added = await woocommerceApi.addToCart(157, 1);
      assert.equal(added.items_count, 1);
    } finally {
      restore();
    }

    restore = mockFetchOnce(200, { items: [{ key: 'k1', id: 157, quantity: 2 }], items_count: 2 });
    try {
      const updated = await woocommerceApi.updateCartItem('k1', 2);
      assert.equal(updated.items_count, 2);
    } finally {
      restore();
    }

    restore = mockFetchOnce(200, { items: [], items_count: 0 });
    try {
      const removed = await woocommerceApi.removeCartItem('k1');
      assert.equal(removed.items_count, 0);
    } finally {
      restore();
    }
  });

  it('throws WCApiError on invalid coupon', async () => {
    const restore = mockFetchOnce(400, {
      code: 'woocommerce_rest_cart_coupon_error',
      message: 'Coupon "BADCODE" does not exist!',
    });

    try {
      await assert.rejects(
        () => woocommerceApi.applyCoupon('BADCODE'),
        (err: unknown) => err instanceof WCApiError && err.status === 400
      );
    } finally {
      restore();
    }
  });

  it('submits checkout and returns WooCommerce order_id and status', async () => {
    const restore = mockFetchOnce(200, {
      order_id: 238,
      status: 'processing',
      order_key: 'wc_order_xyz',
      payment_method: 'cod',
      payment_result: { payment_status: 'success', payment_details: [], redirect_url: '' },
    });

    try {
      const res = await woocommerceApi.submitCheckout({
        billing_address: {
          first_name: 'Test',
          last_name: 'User',
          address_1: '123 Main St',
          city: 'Mumbai',
          state: 'MH',
          postcode: '400001',
          country: 'IN',
          email: 'test@example.com',
          phone: '9876543210',
        },
        shipping_address: {
          first_name: 'Test',
          last_name: 'User',
          address_1: '123 Main St',
          city: 'Mumbai',
          state: 'MH',
          postcode: '400001',
          country: 'IN',
        },
        payment_method: 'cod',
      });
      assert.equal(res.order_id, 238);
      assert.equal(res.status, 'processing');
    } finally {
      restore();
    }
  });
});

describe('paymentService', () => {
  it('enables only configured payment gateways (cod) and keeps Razorpay/PhonePe modular', () => {
    const methods = paymentService.getAvailableMethods(['cod', 'razorpay', 'phonepe']);
    assert.equal(methods.length, 1);
    assert.equal(methods[0].id, 'cod');
  });
});
