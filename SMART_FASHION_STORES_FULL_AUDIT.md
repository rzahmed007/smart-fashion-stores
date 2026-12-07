# Smart Fashion Stores — Complete Website Investigation & QA Audit

**Date:** 2026-12-08  
**Branch:** `ahmed/integrate-wordpress` (clean working tree, up to date with `origin/ahmed/integrate-wordpress`)  
**Scope:** Read-only code, configuration, build, automated test, and non-destructive live endpoint audit. No code was modified, no real payments were initiated, and no dashboard-only settings were altered.

---

## A. Executive Summary

- **Overall Project Status:** Core React + TypeScript + Vite storefront, WooCommerce Store API integration, customer authentication, and COD checkout are implemented and build cleanly. However, **online payment gateways (Razorpay and PhonePe) are disabled on production**, **WhatsApp subscription is a stub**, **ESLint is not installed**, and **critical/high-priority SEO, security, and production readiness items** remain incomplete.
- **Production Readiness Status:** **NOT READY FOR PRODUCTION** (for full online-payment e-commerce launch; COD-only/catalog browsing is partially live).
- **Summary of Checks Performed:**
  - **Passed:** Production TypeScript/Vite build (`npm run build`), 27/27 unit tests (mocked fetch), Production & Staging WooCommerce Store API connectivity (`HTTP 200`), Production storefront (`https://smartfashionstores.in` `HTTP 200`), Staging Razorpay Test & PhonePe UAT config endpoints, zero `TODO`/`FIXME`/`console.log` in `src/`.
  - **Failed:**
    - `https://smartfashionstore.in` (domain without `s` listed in prompt) did not respond to `curl -sI`; live domain is `https://smartfashionstores.in`.
    - Production Razorpay config (`https://s.smartfashionstores.in/wp-json/sfs/v1/payments/razorpay/config`) returns `{"enabled":false,"key_id":null}`.
    - Production PhonePe config (`https://s.smartfashionstores.in/wp-json/sfs/v1/payments/phonepe/config`) returns `{"enabled":false,"environment":"production"}`.
    - `npm run lint` fails (`sh: eslint: command not found`).
    - `npm audit` reports a **critical** vulnerability in `swiper` (`>=6.5.1 <12.1.2`, Prototype Pollution `GHSA-hmx5-qpq5-p643`).
    - WhatsApp subscription (`src/services/subscriptionService.ts`) returns a hardcoded "not yet connected" error.
    - Missing `public/robots.txt`, `public/sitemap.xml`, and `public/.htaccess` (for Hostinger SPA routing).
    - Main JS bundle chunk (`dist/assets/index-ByZIovw-.js`) is **981.79 kB** (319.19 kB gzip), exceeding Vite's 500 kB warning threshold.
  - **Not Tested:** Live browser E2E payment/checkout flows, Lighthouse scores, cross-browser/responsive visual rendering, Hostinger/WordPress/Razorpay/PhonePe admin dashboards, email delivery, and live webhook callbacks.
- **Critical Blockers:**
  1. Razorpay and PhonePe are disabled in production (`enabled: false`).
  2. `swiper` critical prototype pollution vulnerability (`GHSA-hmx5-qpq5-p643`).
  3. Missing `robots.txt`, `sitemap.xml`, and SPA `.htaccess` in `public/`.
  4. Domain discrepancy (`smartfashionstore.in` vs `smartfashionstores.in`).

---

## B. Module-Wise Audit

| Module | Feature | Status | Evidence | Pending Work |
|---|---|---|---|---|
| **Frontend Core** | Routing & Pages (`AppRouter.tsx`) | PASS | All routes (`/`, `/shop`, `/new-arrivals`, `/category/:slug`, `/collection/:slug`, `/product/:slug`, `/search`, `/wishlist`, `/cart`, `/checkout`, `/order-success`, `/login`, `/register`, `/forgot-password`, `/account`, `/orders`, `/orders/:orderId`, `/track-order`, `/about`, `/contact`, `/faq`, policies, `*` 404) are lazy-loaded and build cleanly. | Verify live SPA fallback on Hostinger (`.htaccess`). |
| **Frontend Core** | WhatsApp Subscription | NOT IMPLEMENTED | `src/services/subscriptionService.ts` returns `{ success: false, message: 'WhatsApp subscription service is not yet connected...' }`. | Integrate backend/WhatsApp API or remove/hide form until ready. |
| **WooCommerce** | Store API & Session/Nonce | PASS | `src/services/woocommerceApi.ts` keeps Store API Nonce in memory only (never `localStorage`), bootstraps `GET /cart`, deduplicates concurrent bootstraps, and passes 5 unit tests in `woocommerceSession.test.ts`. | Run live E2E cart/checkout test against staging/production. |
| **WooCommerce** | CORS & Caching Headers | PASS | `wordpress/mu-plugins/sfs-store-api-cors.php` whitelists `smartfashionstores.in`, `www.smartfashionstores.in`, `localhost:5173`, `127.0.0.1:5173` and sets `no-store, no-cache` on `/cart` and `/checkout`. | Verify MU-plugin is active in production WordPress. |
| **Payments** | Cash on Delivery (COD) | PARTIAL | Enabled in `paymentService.ts` and `CheckoutPage.tsx`; mocked checkout tested in `woocommerceApi.test.ts`. | Live E2E COD order placement & email verification. |
| **Payments** | Razorpay | FAIL | Staging returns `{"enabled":true,"key_id":"rzp_test_U84NAcuk7Msywc"}`, but **Production** returns `{"enabled":false,"key_id":null}`. | Enable Razorpay live keys in production WP & test live webhook. |
| **Payments** | PhonePe | FAIL | Staging returns `{"enabled":true,"environment":"uat"}`, but **Production** returns `{"enabled":false,"environment":"production"}`. | Enable PhonePe production credentials & test live callback. |
| **Security** | Dependency Vulnerabilities | FAIL | `npm audit` reports 1 **critical** vulnerability in `swiper` (`GHSA-hmx5-qpq5-p643`). | Upgrade `swiper` to `>=12.1.2` (or `14.5.0` per npm audit) and re-test. |
| **Performance** | Bundle Size & Code Splitting | PARTIAL | `npm run build` succeeds, but `index-ByZIovw-.js` is `981.79 kB` (`> 500 kB` warning). | Configure `manualChunks` in `vite.config.ts` and lazy-load heavy libs (`jspdf`, `html2canvas`, `gsap`). |
| **SEO** | `robots.txt`, `sitemap.xml`, `.htaccess` | FAIL | `ls -la public` shows only `favicon.svg` and `images/`. | Add `robots.txt`, `sitemap.xml`, and `.htaccess` for SPA routing. |
| **Code Quality** | TypeScript & Build | PASS | `npm run build` (`tsc -b && vite build`) exited with code `0` in `2.93s`. | None. |
| **Code Quality** | ESLint | FAIL | `npm run lint` failed: `sh: eslint: command not found`. | Install `eslint` + config or remove/fix script. |
| **E2E / Browser** | Responsive, Cross-Browser, Lighthouse | NOT TESTED | Not executed in this read-only CLI/code audit. | Run browser QA across 320px–1920px and Lighthouse audit. |

---

## C. Complete Bug Report

| Bug ID | Module | Issue | Severity | Reproduction Steps | File Path | Recommended Fix |
|---|---|---|---|---|---|---|
| BUG-01 | Payments (Prod) | Razorpay is disabled in production (`enabled: false, key_id: null`). | Critical (P0) | `curl https://s.smartfashionstores.in/wp-json/sfs/v1/payments/razorpay/config` | `wordpress/mu-plugins/sfs-razorpay.php` (server config) | Configure live Razorpay Key ID & Secret in production WordPress/wp-config. |
| BUG-02 | Payments (Prod) | PhonePe is disabled in production (`enabled: false`). | Critical (P0) | `curl https://s.smartfashionstores.in/wp-json/sfs/v1/payments/phonepe/config` | `wordpress/mu-plugins/sfs-phonepe.php` (server config) | Configure live PhonePe merchant credentials in production WordPress/wp-config. |
| BUG-03 | Security | Critical Prototype Pollution vulnerability in `swiper` (`GHSA-hmx5-qpq5-p643`). | Critical (P0) | Run `npm audit` | `package.json` (`"swiper": "^11.2.0"`) | Upgrade `swiper` to `>=12.1.2` and verify slider components. |
| BUG-04 | Hosting / SEO | Missing `robots.txt`, `sitemap.xml`, and SPA `.htaccess` in `public/`. | High (P1) | `ls -la public` | `public/` | Add `robots.txt`, `sitemap.xml`, and Hostinger SPA `.htaccess` rewrite rules. |
| BUG-05 | Domain / DNS | `https://smartfashionstore.in` (singular) did not respond; live site is `https://smartfashionstores.in` (plural). | High (P1) | `curl -sI https://smartfashionstore.in` | DNS / Domain config | Confirm primary domain with client; set up 301 redirect if both domains are owned. |
| BUG-06 | Frontend | WhatsApp subscription service is a stub returning an error message. | Medium (P2) | Inspect `subscriptionService.ts` | `src/services/subscriptionService.ts` | Connect to WhatsApp/newsletter backend or hide UI until ready. |
| BUG-07 | Tooling | `npm run lint` fails because `eslint` is not installed. | Medium (P2) | Run `npm run lint` | `package.json` | Install `eslint` and configure rules, or update script. |
| BUG-08 | Performance | Main JS bundle is `981.79 kB` (`> 500 kB` Vite warning). | Medium (P2) | Run `npm run build` | `vite.config.ts` | Add `build.rollupOptions.output.manualChunks` to split vendor chunks. |

---

## D. Pending Work List

| Task ID | Pending Task | Priority | Dependency | Estimated Hours |
|---|---|---|---|---|
| T-01 | Enable & configure live Razorpay and PhonePe credentials on production WordPress | P0 | Razorpay & PhonePe live merchant accounts | 2h |
| T-02 | Upgrade `swiper` to fix critical `GHSA-hmx5-qpq5-p643` vulnerability & test carousels | P0 | None | 1h |
| T-03 | Add `public/.htaccess` (SPA routing), `public/robots.txt`, and `public/sitemap.xml` | P1 | Final domain confirmation | 1.5h |
| T-04 | Execute full E2E customer journey tests (COD, Razorpay, PhonePe, coupons, stock, auth) | P1 | T-01 | 4h |
| T-05 | Run responsive (320px–1920px), cross-browser, and Lighthouse performance/a11y audit | P1 | None | 3h |
| T-06 | Split Vite bundle (`manualChunks`) to eliminate >500 kB chunk warning | P2 | None | 1.5h |
| T-07 | Install & configure ESLint (`npm run lint`) | P2 | None | 1h |
| T-08 | Connect or remove WhatsApp subscription stub (`subscriptionService.ts`) | P3 | Client decision | 2h |

---

## E. Environment Comparison

| Aspect | Localhost (`vite`) | Staging (`staging.s.smartfashionstores.in`) | Production (`smartfashionstores.in` / `s.smartfashionstores.in`) |
|---|---|---|---|
| **Frontend URL** | `http://localhost:5173` | N/A (backend only) | `https://smartfashionstores.in` (`HTTP 200` on Hostinger `hcdn`) |
| **WooCommerce Store API** | Proxied `/wp-json` -> `s.smartfashionstores.in` | `HTTP 200`, `x-wp-total: 9`, `x-robots-tag: noindex` | `HTTP 200`, `x-wp-total: 9`, `x-robots-tag: noindex` |
| **Razorpay Config** | Depends on target backend | `enabled: true`, `key_id: rzp_test_U84NAcuk7Msywc` | `enabled: false`, `key_id: null` |
| **PhonePe Config** | Depends on target backend | `enabled: true`, `environment: uat` | `enabled: false`, `environment: production` |

---

## F. Automated Test Results

1. **`npm run build` (`tsc -b && vite build`)**: **PASS** (exit code `0`, `2.93s`, 2399 modules transformed). Warning: `dist/assets/index-ByZIovw-.js` is `981.79 kB` (`> 500 kB`).
2. **Unit Tests (`node --experimental-strip-types --test ...`)**: **PASS** — **27/27 tests passed** across 9 suites (`authApi.test.ts`, `woocommerceApi.test.ts`, `woocommerceMapper.test.ts`, `woocommerceSession.test.ts`, `receiptCurrency.test.ts`). *Note: API tests use mocked `fetch`.*
3. **`npm run lint`**: **FAIL** (exit code `127`, `sh: eslint: command not found`).
4. **`npm audit`**: **FAIL** — 1 **critical** vulnerability (`swiper` `6.5.1 - 12.1.1`, `GHSA-hmx5-qpq5-p643`).

---

## G. Manual Verification Required

- **Hostinger:** Verify `.htaccess` SPA rewrite rules, SSL/HTTPS redirect, LiteSpeed cache exclusions for `/wp-json/wc/store/v1/*` and `/wp-json/sfs/v1/*`, and backup schedule.
- **WordPress Admin:** Verify MU-plugins (`sfs-customer-auth.php`, `sfs-phonepe.php`, `sfs-razorpay.php`, `sfs-store-api-cors.php`) are active, transactional emails (order confirmation, password reset) send via SMTP, and stock reduction works on order creation.
- **Razorpay & PhonePe Dashboards:** Configure live API keys/secrets in production, set production webhook URLs, and verify webhook signature secrets.
- **Domain DNS:** Confirm whether `smartfashionstore.in` (singular) should redirect to `smartfashionstores.in` (plural).
- **Client Business Confirmation:** Confirm GST/invoice requirements, shipping/return policy details, and whether WhatsApp subscription should be connected or removed.

---

## H. Final Development Roadmap

1. **Phase 1 — Security & Dependencies (Day 1):** Upgrade `swiper` (`GHSA-hmx5-qpq5-p643`), install ESLint, and configure Vite `manualChunks`.
2. **Phase 2 — Production Payment & Hosting Config (Day 1–2):** Enable live Razorpay & PhonePe credentials in production WordPress, add `robots.txt`, `sitemap.xml`, and `.htaccess`.
3. **Phase 3 — E2E & Cross-Browser QA (Day 2–3):** Execute all 16 customer journey scenarios, responsive checks (320px–1920px), and Lighthouse audit.
4. **Phase 4 — Go-Live Sign-Off (Day 3):** Final smoke test on production with ₹1/test-safe verification, then launch.

---

## I. Final Production Verdict

**Verdict: NOT READY FOR PRODUCTION**

**Justification:** While the frontend codebase builds cleanly (`tsc -b && vite build` passes) and all 27 mocked unit tests pass, **both online payment gateways (Razorpay and PhonePe) are disabled in production** (`enabled: false`), `npm audit` reports a **critical** prototype pollution vulnerability in `swiper`, `public/` is missing `robots.txt`, `sitemap.xml`, and `.htaccess`, and live E2E/browser/Lighthouse QA has not yet been completed.
