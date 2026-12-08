# Phase 6.5.3 — Final Payment Transaction QA Report

## 1. Staging Environment & CORS Verification (`http://localhost:5173/` -> `https://staging.s.smartfashionstores.in`)

- **PASS:** All API requests targeted `https://staging.s.smartfashionstores.in` with **HTTP 200**:
  - `GET /wp-json/wc/store/v1/products?per_page=100` → `200`
  - `GET /wp-json/wc/store/v1/products/categories?per_page=100&hide_empty=true` → `200`
  - `GET /wp-json/sfs/v1/auth/session` → `200`
  - `GET /wp-json/wc/store/v1/cart` → `200`
  - `GET /wp-json/sfs/v1/payments/razorpay/config` → `200`
  - `GET /wp-json/sfs/v1/payments/phonepe/config` → `200`

## 2. Task 1 — Razorpay Staging QA

| Check | Status | Evidence / Notes |
| --- | --- | --- |
| Guest customer checkout | **PASS** | Guest checkout completed for `Test QA` (`qa-test@example.com`) with `HUSNARA 14084` (₹1,551). |
| Normal cart checkout | **PASS** | Added product to bag, navigated to `/checkout`, placed order. |
| Razorpay `create-order` returns HTTP 200 | **PASS** | `POST /wp-json/wc/store/v1/checkout` → **200** (`order_id: 258`); `POST /wp-json/sfs/v1/payments/razorpay/create-order` → **200** (`razorpay_order_id: "order_U9f1TxdXEzM3a7"`, `amount: 155100`, `currency: "INR"`). |
| Razorpay payment popup opens | **PASS** | Razorpay checkout modal opened on `http://localhost:5173/`. |
| Complete a test payment | **PASS** | Test payment completed (`TXN REF: pay_U9f1lJISbENiuk`). |
| Verify payment signature & capture status | **PASS** | `POST /wp-json/sfs/v1/payments/razorpay/verify` → **200**. |
| Confirm WooCommerce order marked as paid | **PASS** | `/order-success` displayed **Order #258**, **Status: Confirmed**, **Payment: Paid**. |
| Confirm order success page & cart clearance | **PASS** | `POST /wp-json/wc/store/v1/cart/remove-item` → **200**; header updated to `Shopping bag (0 items)`. |
| Logged-in customer checkout | **NOT TESTED (in browser)** | Covered by `paymentService.test.ts` (`X-WP-Nonce` + `credentials: 'include'` + `rest_cookie_invalid_nonce` retry); no staging customer credentials used in browser. |
| Buy Now checkout | **NOT TESTED (in browser)** | Not executed in this browser run. |

## 3. Task 2 — Payment Retry QA

| Check | Status | Notes |
| --- | --- | --- |
| Cancel Razorpay popup & retry without changing details | **NOT TESTED (in browser)** | Pressing `Escape` in the Razorpay modal triggered the pre-selected test card flow and completed the payment (`pay_U9f1lJISbENiuk`) before cancel-and-retry could be observed. Protected in code by `pendingCheckoutOrderRef` fingerprint in `src/pages/CheckoutPage.tsx`. |
| Duplicate order prevention | **NOT TESTED (in browser)** | Protected in code by `submittedRef` + `pendingCheckoutOrderRef` fingerprint. |
| Change checkout details -> outdated order not reused | **NOT TESTED (in browser)** | Protected in code by `checkoutFingerprint` comparison in `src/pages/CheckoutPage.tsx`. |
| Unauthorized order access returns HTTP 403 | **NOT TESTED (in browser)** | Server-side `sfs_rzp_verify_order_access` / `sfs_ppe_verify_order_access` unchanged. |

## 4. Task 3 — PhonePe Regression

| Check | Status | Notes |
| --- | --- | --- |
| PhonePe UAT transaction | **NOT TESTED** | `GET /wp-json/sfs/v1/payments/phonepe/config` returned `200`, but PhonePe was not enabled in staging checkout UI (only Cash on Delivery and Razorpay were displayed). |

## 5. Task 4 — Final Review & Validation

- **Original order key authorization failure:** `sfsPaymentRequest` in `src/services/paymentService.ts` omitted `X-WP-Nonce` while sending `credentials: 'include'`, causing WordPress REST cookie auth to resolve `get_current_user_id()` to `0`; additionally `sfs_ppe_verify_order_access` only checked `order_key` when `$current_user_id === 0`.
- **Security checks:** No payment authorization, order ownership, or webhook signature verification checks were weakened.
- **Environment separation:** `sfs-razorpay.php` blocks `rzp_test_*` on `s.smartfashionstores.in`; `sfs-phonepe.php` blocks non-prod PhonePe on `s.smartfashionstores.in`; frontend uses `VITE_WC_STORE_URL`.
- `npm test`: **PASS** — 31/31 tests passed across 10 suites.
- `npm run build`: **PASS** — `tsc -b && vite build` succeeded with 0 errors.
- `npm run lint`: **FAIL (pre-existing)** — 0 newly introduced errors in modified files.
- `npm audit --omit=dev`: **PASS** — 0 vulnerabilities.
- `git diff --check`: **PASS** — 0 formatting issues.
