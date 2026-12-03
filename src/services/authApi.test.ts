import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { authApi } from './authApi.ts';
import { WCApiError } from '../types/woocommerce.ts';

function mockFetchOnce(status: number, body: unknown) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;
  return () => {
    globalThis.fetch = originalFetch;
  };
}

describe('authApi (mocked fetch)', () => {
  it('logs in and returns sanitized user profile', async () => {
    const restore = mockFetchOnce(200, {
      user: { id: 12, fullName: 'Ayesha Khan', email: 'ayesha@example.com', phone: '9876543210' },
      nonce: 'wp_nonce_abc',
    });
    try {
      const res = await authApi.login({ identifier: 'ayesha@example.com', password: 'secret' });
      assert.equal(res.user.id, 12);
      assert.equal(res.user.email, 'ayesha@example.com');
    } finally {
      restore();
    }
  });

  it('rejects invalid credentials with 401 WCApiError', async () => {
    const restore = mockFetchOnce(401, { code: 'invalid_credentials', message: 'Invalid email or password.' });
    try {
      await assert.rejects(
        () => authApi.login({ identifier: 'a@b.com', password: 'wrong' }),
        (err: unknown) => err instanceof WCApiError && err.status === 401
      );
    } finally {
      restore();
    }
  });

  it('enforces rate limiting (429)', async () => {
    const restore = mockFetchOnce(429, { code: 'rate_limited', message: 'Too many login attempts.' });
    try {
      await assert.rejects(
        () => authApi.login({ identifier: 'a@b.com', password: 'wrong' }),
        (err: unknown) => err instanceof WCApiError && err.status === 429
      );
    } finally {
      restore();
    }
  });

  it('enforces duplicate email validation on register (409)', async () => {
    const restore = mockFetchOnce(409, { code: 'email_exists', message: 'An account with this email already exists.' });
    try {
      await assert.rejects(
        () =>
          authApi.register({
            fullName: 'Ayesha',
            email: 'ayesha@example.com',
            phone: '9876543210',
            password: 'password123',
          }),
        (err: unknown) => err instanceof WCApiError && err.status === 409
      );
    } finally {
      restore();
    }
  });

  it('enforces customer order isolation (403)', async () => {
    const restore = mockFetchOnce(403, { code: 'forbidden', message: 'Order not found or access denied.' });
    try {
      await assert.rejects(
        () => authApi.getOrderById('999'),
        (err: unknown) => err instanceof WCApiError && err.status === 403
      );
    } finally {
      restore();
    }
  });
});
