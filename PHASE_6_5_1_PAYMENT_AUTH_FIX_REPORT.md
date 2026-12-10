# Phase 6.5.1 — Production Payment Authorization Investigation & Fix Report

## 1. Confirmed Root Cause & Evidence

- **Symptom:** Logged-in customers selecting Razorpay on production (`https://smartfashionstores.in` -> `https://s.smartfashionstores.in`) received HTTP 403: `"You do not have permission to access this order."` when calling `/wp-json/sfs/v1/payments/razorpay/create-order`.
- **Root Cause:**
  1. `src/services/paymentService.ts` (`sfsPaymentRequest`) sent `credentials: 'include'` (forwarding the WordPress `wordpress_logged_in_*` cookie) **without** sending the `X-WP-Nonce` header.
  2. In WordPress REST API cookie authentication, a request carrying a logged-in cookie without a valid `X-WP-Nonce` is treated as unauthenticated (`get_current_user_id() === 0`).
  3. Meanwhile, `src/services/authApi.ts` already maintained `memoryNonce` (populated by `/auth/session`, `/auth/login`, `/auth/register`) and handled `rest_cookie_invalid_nonce` retries, but `memoryNonce` was module-private and not exposed to `paymentService.ts`.
  4. Additionally, `CheckoutPage.tsx` did not cache the created WooCommerce order (`order_id`, `order_key`) across payment retries, risking duplicate WooCommerce orders if payment initialization failed or was dismissed and retried.

## 2. Files Modified

- `src/services/authApi.ts`: Exported `getAuthNonce(): string | null` to share the existing `memoryNonce` with `paymentService.ts`.
- `src/services/paymentService.ts`:
  - Attached `X-WP-Nonce` from `getAuthNonce()` to `sfsPaymentRequest` while preserving `credentials: 'include'`.
  - Added automatic `rest_cookie_invalid_nonce` (HTTP 403) recovery via `authApi.bootstrapSession()` with a single retry (`retryOnNonce: false`).
  - Added `assertValidOrderCredentials(orderId, orderKey)` to validate `order_id` (positive integer) and `order_key` (non-empty string) before calling Razorpay or PhonePe endpoints.
- `src/pages/CheckoutPage.tsx`:
  - Added `pendingCheckoutOrderRef` to reuse the existing WooCommerce `order_id` and `order_key` when retrying payment for the same `payment_method`, preventing duplicate WooCommerce orders.
  - Cleared `pendingCheckoutOrderRef.current` on `finalizeOrderSuccess`.

No MU-plugin PHP files were modified.

## 3. Before & After Behavior

- **Before:** `sfsPaymentRequest` sent `credentials: 'include'` without `X-WP-Nonce`. WordPress REST API resolved `get_current_user_id()` to `0`, causing `sfs_rzp_verify_order_access` / `sfs_ppe_verify_order_access` to reject logged-in customer orders with HTTP 403. Retrying after payment failure/dismissal also re-called `woocommerceApi.submitCheckout`, creating duplicate orders.
- **After:** `sfsPaymentRequest` attaches `X-WP-Nonce` when `memoryNonce` is present, refreshes expired nonces once via `authApi.bootstrapSession()`, validates `order_id` and `order_key` client-side before payment calls, and reuses the pending WooCommerce order on payment retry.

## 4. Security Impact

- **Order ownership & guest authorization:** Preserved intact. Server-side `sfs_rzp_verify_order_access` and `sfs_ppe_verify_order_access` remain unchanged.
- **Webhook signature verification:** Unchanged.
- **Nonce separation:** `X-WP-Nonce` (WordPress REST cookie auth) is kept strictly separate from WooCommerce Store API `Nonce` / `Cart-Token`.
- **No secret/PII logging:** No order keys, cookies, API secrets, or customer data are logged.

## 5. Validation & Regression Checklist

### Build, Lint & Diff Checks
- `npm run build` (`tsc -b && vite build`): **PASS** (0 errors, built in 2.13s).
- `git diff --check`: **PASS** (0 whitespace/conflict issues).
- `npm test`: **NOT TESTED** (no `"test"` script defined in `package.json`).
- `npm run lint`: **FAIL (pre-existing)** — 31 problems (17 errors, 14 warnings) across existing files; **0 newly introduced errors** in `src/services/authApi.ts`, `src/services/paymentService.ts`, or our edits in `src/pages/CheckoutPage.tsx` (3 pre-existing errors at lines 245, 295, 319).
- `npm audit`: **NOT TESTED** (blocked in offline sandbox: `ENOTFOUND registry.npmjs.org`).
- PHP syntax validation: **NOT APPLICABLE** (no MU-plugins modified).

### Functional Regression Checklist
- [ ] **NOT TESTED (requires live/staging browser):** Logged-in customer Razorpay checkout
- [ ] **NOT TESTED (requires live/staging browser):** Guest customer Razorpay checkout
- [ ] **NOT TESTED (requires live/staging browser):** Buy Now checkout
- [ ] **NOT TESTED (requires live/staging browser):** Normal cart checkout
- [ ] **NOT TESTED (requires live/staging browser):** Cash on Delivery
- [ ] **NOT TESTED (requires staging browser):** PhonePe staging checkout
- [ ] **NOT TESTED (requires live/staging browser):** Expired authentication nonce auto-refresh & retry
- [ ] **PASS (by inspection + build):** Invalid or missing order key rejected by `assertValidOrderCredentials`
- [ ] **NOT TESTED (requires live/staging browser):** Unauthorized access to another customer's order (HTTP 403)
- [ ] **NOT TESTED (requires live/staging browser):** Payment cancellation and retry without duplicate WC order
- [ ] **NOT TESTED (requires live/staging browser):** Duplicate payment prevention
- [ ] **NOT TESTED (requires live/staging browser):** Successful payment verification and order synchronization
- [ ] **NOT TESTED (requires live/staging browser):** Cart clearance only after verified payment

## 6. Deployment & Rollback

- **Hostinger MU-plugin uploads:** None required (no PHP files modified).
- **Frontend redeployment:** Required. Rebuild (`npm run build`) and deploy `dist/` to `https://smartfashionstores.in` after approval.
- **Rollback instructions:** Revert the three modified frontend files (`src/services/authApi.ts`, `src/services/paymentService.ts`, `src/pages/CheckoutPage.tsx`) and redeploy the previous `dist/` build.
- **Remaining production verification tasks:**
  1. Deploy updated frontend to `https://smartfashionstores.in`.
  2. Test logged-in customer Razorpay checkout (verify `X-WP-Nonce` is sent and `create-order` returns HTTP 200).
  3. Test guest customer Razorpay checkout and Buy Now checkout.
  4. Test payment modal dismissal + retry to confirm no duplicate WooCommerce order is created.
