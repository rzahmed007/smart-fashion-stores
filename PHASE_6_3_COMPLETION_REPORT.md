# Phase 6.3 — Domain, Hostinger & Production Configuration Report

**Date:** 2026-12-08  
**Branch:** `ahmed/integrate-wordpress` (uncommitted local changes; not committed/pushed/deployed)

---

## 1. Domain Investigation Results

| Domain | DNS A Records (`dig +short A`) | Status | Notes |
|---|---|---|---|
| `smartfashionstore.in` | *(none)* | **FAIL** | Not yet pointed to Hostinger. |
| `www.smartfashionstore.in` | *(none)* | **FAIL** | Not yet pointed to Hostinger. |
| `smartfashionstores.in` | `93.127.173.111`, `147.79.69.115` | **PASS** | Live on Hostinger (`hcdn`). |
| `s.smartfashionstores.in` | `147.79.69.158`, `88.222.243.26` | **PASS** | Production WordPress + WooCommerce backend. |

---

## 2. Production Environment Configuration

- **`.env.production`:** `VITE_WC_STORE_URL=https://s.smartfashionstores.in/wp-json/wc/store/v1` (**PASS** — targets production WordPress backend; no private credentials in frontend env or bundle).
- **Frontend Domain References:** `woocommerceApi.ts`, `authApi.ts`, and `paymentService.ts` all derive their base URL from `VITE_WC_STORE_URL` (defaulting to `https://s.smartfashionstores.in/wp-json/wc/store/v1`). No hardcoded `localhost` URLs exist in production code paths.

---

## 3. Files Modified / Created

- `wordpress/mu-plugins/sfs-store-api-cors.php` — Added `https://smartfashionstore.in` and `https://www.smartfashionstore.in` to `$allowed_origins` while preserving `https://smartfashionstores.in` and `https://www.smartfashionstores.in`.
- `wordpress/mu-plugins/sfs-customer-auth.php` — Added `https://smartfashionstore.in` and `https://www.smartfashionstore.in` to `sfs_allowed_origins()`.
- `public/.htaccess` *(new)* — Hostinger Apache SPA rewrite rules (preserves existing files/directories, returns 404 for missing static assets, routes all other paths to `index.html`).
- `public/robots.txt` *(new)* — Allows storefront crawling, disallows `/cart`, `/checkout`, `/order-success`, `/account`, `/orders`, `/login`, `/register`, `/forgot-password`, and points to `https://smartfashionstore.in/sitemap.xml`.
- `public/sitemap.xml` *(new)* — Generated from live WooCommerce Store API product slugs (9 products) and category slugs (3 categories) on `https://smartfashionstore.in`.

---

## 4. WordPress CORS & Authentication Compatibility

- **CORS:** `sfs-store-api-cors.php` and `sfs-customer-auth.php` now explicitly whitelist `https://smartfashionstore.in` and `https://www.smartfashionstore.in` (no wildcard `*` with credentials).
- **Cross-Site Cookies:** `sfs-customer-auth.php` already sets `'samesite' => 'None'` with `Secure` cookies, which is required for cross-site requests between `smartfashionstore.in` and `s.smartfashionstores.in`.
- **Upload Status:** **NOT TESTED** (prepared locally; requires manual upload to `wp-content/mu-plugins/` on `s.smartfashionstores.in`).

---

## 5. Payment URL Preparation

- `sfs-razorpay.php` and `sfs-phonepe.php` remain anchored to `https://s.smartfashionstores.in` for backend webhooks and API endpoints.
- Live payment gateways remain **disabled** on production (`enabled: false`), as required.

---

## 6. Build & Validation Results

- **`npm run build` (`tsc -b && vite build`):** **PASS** (exit code `0`, `3.15s`).
- **`dist/` Deployment Files:** **PASS** — `dist/.htaccess`, `dist/robots.txt`, and `dist/sitemap.xml` verified present.
- **Unit Tests (`node --experimental-strip-types --test ...`):** **PASS** — **27/27** tests passed.
- **`git diff --check`:** **PASS** — clean.
- **`npm audit`:** **PASS** — `0 vulnerabilities` (from Phase 6.2.1).
- **`npm run lint`:** **PARTIAL** — 0 genuine TS/unused-var errors; 17 React 19 Compiler compatibility errors and 14 warnings (from Phase 6.2.1).

---

## 7. Manual Hostinger Deployment Guide

1. **Assign Domain in Hostinger hPanel:** Add `smartfashionstore.in` (and `www.smartfashionstore.in`) to your hosting plan with a separate document root (e.g., `domains/smartfashionstore.in/public_html`) so `smartfashionstores.in` is not overwritten.
2. **Configure DNS:** In your domain registrar / Hostinger DNS Zone for `smartfashionstore.in`, point the `A` record (`@` and `www`) to the exact IPv4 address shown in Hostinger hPanel **Plan Details** (do not guess).
3. **Enable SSL:** In hPanel → **Security → SSL**, install/force Let's Encrypt SSL for `smartfashionstore.in` and `www.smartfashionstore.in`.
4. **Backup Existing Files:** Before any changes, create a full backup of `s.smartfashionstores.in` (`wp-content/mu-plugins/`) and `smartfashionstores.in` in hPanel.
5. **Upload Frontend (`dist/`):** Upload the **contents** of local `dist/` into `domains/smartfashionstore.in/public_html/` (ensure `.htaccess`, `robots.txt`, `sitemap.xml`, `index.html`, and `assets/` are present).
6. **Upload WordPress MU-Plugins:** Upload updated `wordpress/mu-plugins/sfs-store-api-cors.php` and `wordpress/mu-plugins/sfs-customer-auth.php` to `s.smartfashionstores.in/wp-content/mu-plugins/`.
7. **LiteSpeed Cache Exclusions:** In `s.smartfashionstores.in` LiteSpeed Cache → **Excludes → Do Not Cache URIs**, ensure `/wp-json/wc/store/v1/` and `/wp-json/sfs/v1/` are excluded.
8. **Verify Connectivity:** Open `https://smartfashionstore.in`, test `/shop`, `/product/zohra`, `/cart`, and login/CORS headers in DevTools.
9. **Rollback Plan:** If deployment fails, restore the previous `wp-content/mu-plugins/` backup on `s.smartfashionstores.in` and clear `domains/smartfashionstore.in/public_html/`.

---

## 8. Recommended Git Commit (When Approved)

- **Suggested Commit Message:** `chore(prod): prepare smartfashionstore.in CORS, SPA .htaccess, robots.txt, and sitemap`
- **Files:** `wordpress/mu-plugins/sfs-store-api-cors.php`, `wordpress/mu-plugins/sfs-customer-auth.php`, `public/.htaccess`, `public/robots.txt`, `public/sitemap.xml` (plus Phase 6.2/6.2.1 files if committing together).

---

## 9. Readiness for Phase 6.4

**Ready for manual Hostinger/DNS setup and Phase 6.4** (live domain verification & payment gateway activation) once you approve and complete the manual Hostinger steps above.
