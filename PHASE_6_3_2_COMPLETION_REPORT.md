# Phase 6.3.2 — Final Domain Correction & Deployment Preparation Report

**Date:** 2026-12-08  
**Branch:** `ahmed/integrate-wordpress` (uncommitted local changes; not committed/pushed/deployed)  
**Confirmed Architecture:**
- **Production Frontend:** `https://smartfashionstores.in`
- **Production WordPress Backend:** `https://s.smartfashionstores.in`
- **Staging WordPress Backend:** `https://staging.s.smartfashionstores.in`

---

## 1. Domain Correction Summary

- **Singular Domain (`smartfashionstore.in`) Removed:**
  - `wordpress/mu-plugins/sfs-store-api-cors.php` — Removed `https://smartfashionstore.in` and `https://www.smartfashionstore.in` from `$allowed_origins`; preserved `https://smartfashionstores.in` and `https://www.smartfashionstores.in`.
  - `wordpress/mu-plugins/sfs-customer-auth.php` — Removed `https://smartfashionstore.in` and `https://www.smartfashionstore.in` from `sfs_allowed_origins()`, AND fixed a pre-existing singular-domain bug on line 267 (`$reset_url = 'https://smartfashionstores.in/forgot-password?...'`).
  - `public/robots.txt` — Updated `Sitemap:` to `https://smartfashionstores.in/sitemap.xml`.
  - `public/sitemap.xml` — Updated all 22 `<loc>` URLs to `https://smartfashionstores.in/...`.
- **Same-Site Subdomain Cookies:** `sfs-customer-auth.php` uses `SameSite=None; Secure` cookies, which works seamlessly across `smartfashionstores.in` and `s.smartfashionstores.in`.
- **SPA `.htaccess`:** `public/.htaccess` is in place and copied to `dist/.htaccess`.

---

## 2. Validation Results

- **`npm run build` (`tsc -b && vite build`):** **PASS** (exit code `0`, `2.74s`; `dist/.htaccess`, `dist/robots.txt`, `dist/sitemap.xml` present).
- **Unit Tests (`node --experimental-strip-types --test ...`):** **PASS** — **27/27** tests passed across 9 suites.
- **`npm audit`:** **PASS** — `0 vulnerabilities` (from Phase 6.2.1).
- **`npm run lint`:** **PARTIAL** — 0 genuine TS/unused-var errors; 17 React 19 Compiler compatibility errors and 14 warnings (2 `react-hooks/exhaustive-deps` in `ShopPage.tsx` and `ProductImageGallery.tsx`, 12 `react-refresh/only-export-components`) left untouched to avoid unnecessary refactoring.
- **`git diff --check`:** **PASS** — clean; no credentials or `.env` secrets modified/staged.

---

## 3. Deliverables

### A. Production-Ready `dist/` Folder
Built cleanly at `dist/` (`index.html`, `assets/`, `.htaccess`, `robots.txt`, `sitemap.xml`, `images/`, `favicon.svg`).

### B. WordPress MU-Plugins Requiring Deployment
Upload to `s.smartfashionstores.in/wp-content/mu-plugins/`:
1. `wordpress/mu-plugins/sfs-customer-auth.php` (includes password-reset URL fix to `smartfashionstores.in`)
2. `wordpress/mu-plugins/sfs-store-api-cors.php`

### C. Recommended Git Commit Message
`chore(prod): upgrade swiper, add eslint & code splitting, hide stub whatsapp form, add SPA/SEO config for smartfashionstores.in`

### D. Deployment Instructions for Teammate
1. Back up `smartfashionstores.in/public_html` and `s.smartfashionstores.in/wp-content/mu-plugins/` in Hostinger hPanel.
2. Upload the **contents** of `dist/` to `smartfashionstores.in/public_html/` (confirm `.htaccess`, `robots.txt`, and `sitemap.xml` are present).
3. Upload `wordpress/mu-plugins/sfs-customer-auth.php` and `wordpress/mu-plugins/sfs-store-api-cors.php` to `s.smartfashionstores.in/wp-content/mu-plugins/`.
4. Verify LiteSpeed Cache excludes `/wp-json/wc/store/v1/` and `/wp-json/sfs/v1/`.

### E. Remaining Backend & QA Tasks
1. Enable live Razorpay and PhonePe credentials on `s.smartfashionstores.in` when ready.
2. Run live E2E checkout, password-reset email, and Lighthouse QA on `https://smartfashionstores.in`.
