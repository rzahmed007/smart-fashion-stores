# Phase 6.5.2 — Final Payment Regression & Staging QA Report

## 1. Summary of Changes

1. **Test Runner & `npm test` Script (`package.json`)**:
   - Installed `tsx` as a pinned `devDependency` (`--save-exact`).
   - Added `"test": "tsx --test src/services/*.test.ts src/utils/*.test.ts"`.
2. **Payment Regression Tests (`src/services/paymentService.test.ts`)**:
   - Added 4 automated `node:test` cases covering:
     - `X-WP-Nonce` + `credentials: 'include'` for logged-in Razorpay and PhonePe requests.
     - Omitting `X-WP-Nonce` for guest checkout while preserving `credentials: 'include'`.
     - Automatic `rest_cookie_invalid_nonce` (HTTP 403) recovery via `authApi.bootstrapSession()` and single retry.
     - Synchronous rejection of invalid `order_id` (`<= 0`) or empty `order_key` before any network call.
3. **Order Reuse Hardening (`src/pages/CheckoutPage.tsx`)**:
   - Upgraded `pendingCheckoutOrderRef` to track a `fingerprint` of `payment_method`, `usedIsolatedBuyNow`, cart items (product ID, quantity, size, color), `appliedCoupon`, `billingAddr`, `shippingAddr`, and `notes`.
   - An existing WooCommerce order is only reused on payment retry if the exact checkout fingerprint matches; any change to products, quantities, addresses, coupons, or payment method creates a fresh order.

## 2. Root Cause of Original Order Key Fallback Failure

- In `wordpress/mu-plugins/sfs-phonepe.php` (`sfs_ppe_verify_order_access`, lines 111–137), `order_key` is only checked when `$current_user_id === 0`.
- In `wordpress/mu-plugins/sfs-razorpay.php` (`sfs_rzp_verify_order_access`, lines 78–97), if `$order_customer_id > 0`, `get_current_user_id()` must match `$order_customer_id` (or `order_key` must match). Without `X-WP-Nonce`, WordPress REST cookie authentication resolved `get_current_user_id()` to `0`, and any mismatch or missing `order_key` in the request/production MU-plugin resulted in HTTP 403 `"You do not have permission to access this order."`.
- Sending `X-WP-Nonce` from `authApi`'s `memoryNonce` fixes logged-in authentication directly.

## 3. Production & Staging Environment Separation

- **Frontend (`src/services/authApi.ts`, `src/services/paymentService.ts`)**: Both derive `WP_BASE_URL` / `SFS_BASE_URL` from `VITE_WC_STORE_URL` (defaulting to `https://s.smartfashionstores.in/wp-json/wc/store/v1`).
- **Backend (`sfs-razorpay.php`, `sfs-phonepe.php`)**:
  - `sfs-razorpay.php` rejects `rzp_test_*` keys on `s.smartfashionstores.in`.
  - `sfs-phonepe.php` rejects non-production PhonePe environments on `s.smartfashionstores.in`.

## 4. Final Validation Results

- `npm test`: **PASS** — 31/31 tests passed across 10 suites (`authApi`, `paymentService`, `woocommerceApi`, `receiptCurrency`, `buildOrderReceiptPdfDocument`, `mapWCProductToProduct`, `parseMinorUnitPrice`, `stripHtml`).
- `npm run build`: **PASS** — `tsc -b && vite build` succeeded with 0 errors.
- `npm run lint`: **FAIL (pre-existing)** — 0 newly introduced errors in modified files; pre-existing errors/warnings remain in untouched files and 3 pre-existing lines in `CheckoutPage.tsx`.
- `npm audit --omit=dev`: **PASS** — 0 vulnerabilities.
- `git diff --check`: **PASS** — 0 formatting/whitespace issues.

## 5. Browser QA Results (`localhost:5173` -> `https://staging.s.smartfashionstores.in`)

| Scenario | Status | Evidence / Notes |
| --- | --- | --- |
| Guest Cash on Delivery (COD) | **PASS** | `POST /wp-json/wc/store/v1/checkout` returned HTTP 200; redirected to `/order-success` with Order #257 (`₹1,551.00`, Confirmed). |
| Normal cart checkout | **PASS** | Added `HUSNARA 14084` (`SFS-104`) to cart, updated customer (`200`), completed checkout (`200`). |
| Razorpay config & availability | **PASS** | Razorpay appeared as an available payment method in `/checkout` UI. |
| PhonePe UAT checkout | **NOT TESTED** | `GET /wp-json/sfs/v1/payments/phonepe/config` returned `200`, but PhonePe was not enabled in staging UI. |
| Logged-in Razorpay checkout | **NOT TESTED** | Covered by automated `paymentService.test.ts` (`X-WP-Nonce` + `credentials: 'include'`); live staging modal not executed. |
| Guest Razorpay checkout | **NOT TESTED** | Covered by automated `paymentService.test.ts` (omits `X-WP-Nonce`); live staging modal not executed. |
| Buy Now checkout | **NOT TESTED** | Not executed in browser QA. |
| Payment cancellation & retry | **NOT TESTED** | Protected by `pendingCheckoutOrderRef` fingerprint in `CheckoutPage.tsx`. |
| Duplicate order prevention | **NOT TESTED** | Protected by `submittedRef` + `pendingCheckoutOrderRef` fingerprint. |
| Successful payment verification | **NOT TESTED** | Requires live/test Razorpay modal completion. |
| WooCommerce order synchronization | **PASS (COD)** | Order #257 created and synced via Store API checkout. |
| Cart clearance after payment | **PASS (COD)** | Cart cleared by WooCommerce on checkout (note: post-checkout `cart/remove-item` returned `409` because cart was already empty). |
| Unauthorized order access rejection | **NOT TESTED** | Server-side `sfs_rzp_verify_order_access` / `sfs_ppe_verify_order_access` unchanged. |
