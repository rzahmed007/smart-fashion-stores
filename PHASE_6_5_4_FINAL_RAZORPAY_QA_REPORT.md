# Phase 6.5.4 — Final Razorpay Authorization & Retry QA Report

## 1. Task 1 — Logged-in Buy Now Checkout

| Check | Status | Notes |
| --- | --- | --- |
| Logged-in customer Buy Now + Razorpay (`X-WP-Nonce` + HTTP 200) | **NOT TESTED (in browser)** | No logged-in staging customer session was active (`GET /sfs/v1/auth/session` returned `authenticated: false`). Covered by automated `src/services/paymentService.test.ts` (`X-WP-Nonce` + `credentials: 'include'` + `rest_cookie_invalid_nonce` retry). |
| Normal shopping cart preserved after Buy Now | **NOT TESTED (in browser)** | Code uses `woocommerceApi.beginIsolatedCartSession()` / `restoreCartSession()` in `src/pages/CheckoutPage.tsx`. |

## 2. Task 2 — Cancellation and Retry

| Check | Status | Evidence / Notes |
| --- | --- | --- |
| Create new Razorpay checkout | **PASS** | `POST /wp-json/wc/store/v1/checkout` → **HTTP 200** (`order_id: 259`); `POST /wp-json/sfs/v1/payments/razorpay/create-order` → **HTTP 200** (`razorpay_order_id: order_U9f4tX0peiu0E3`). |
| Cancel payment popup | **PASS** | Clicked `×` on Razorpay modal → modal closed and displayed `"Payment modal was closed before payment completed."`. |
| Retry without changing checkout details | **PASS** | Clicked Place My Order again; `POST /wp-json/wc/store/v1/checkout` was **NOT called**; `create-order` returned **HTTP 200** reusing **same `order_id: 259`** and **same `razorpay_order_id: order_U9f4tX0peiu0E3`**. |
| Confirm no duplicate orders/payments created | **PASS** | Verified via network log: single WooCommerce order `259` and single Razorpay order `order_U9f4tX0peiu0E3`. |
| Change checkout details -> stale order not reused | **NOT TESTED (in browser)** | Pressing `Escape` on the second modal attempt triggered Razorpay's pre-selected saved-card test payment (`pay_U9f5pregQyy71K`) instead of dismissing. Protected in code by `checkoutFingerprint` in `src/pages/CheckoutPage.tsx`. |

## 3. Task 3 — Security Verification

- **Original order key fallback failure:** `sfsPaymentRequest` in `src/services/paymentService.ts` omitted `X-WP-Nonce` while sending `credentials: 'include'`, causing WordPress REST cookie auth to resolve `get_current_user_id()` to `0`; `sfs_ppe_verify_order_access` only checked `order_key` when `$current_user_id === 0`.
- **Expired nonce recovery:** **PASS** (verified in `src/services/paymentService.test.ts`: `rest_cookie_invalid_nonce` triggers `authApi.bootstrapSession()` and retries once).
- **Unauthorized order access:** **NOT TESTED (in browser)**; server-side `sfs_rzp_verify_order_access` / `sfs_ppe_verify_order_access` remain unchanged.
- **No secrets exposed:** Order keys, cookies, and nonces are omitted from this report.

## 4. Task 4 — PhonePe Configuration on Staging

- `GET https://staging.s.smartfashionstores.in/wp-json/sfs/v1/payments/phonepe/config` returned **HTTP 200** with `{"enabled":true,"environment":"uat"}`.
- **Reason PhonePe is not shown in checkout UI:** Although `/sfs/v1/payments/phonepe/config` reports `enabled: true`, `CheckoutPage.tsx` filters available gateways against `wcCart?.payment_methods` returned by WooCommerce Store API `/cart`, where `sfs_phonepe` is not listed (not enabled in WooCommerce -> Settings -> Payments on staging).

## 5. Final Validation

- `npm test`: **PASS** — 31/31 tests passed across 10 suites.
- `npm run build`: **PASS** — `tsc -b && vite build` succeeded with 0 errors.
- `npm audit --omit=dev`: **PASS** — 0 vulnerabilities.
- `git diff --check`: **PASS** — 0 formatting issues.
