# Phase 6.4.1 — WordPress Production Backend Preparation Report

**Date:** 2026-12-08  
**Backend:** `https://s.smartfashionstores.in`  
**Frontend:** `https://smartfashionstores.in`

---

## 1. PHP Syntax Validation (`php -l`)

| MU-Plugin | Status | Output |
|---|---|---|
| `wordpress/mu-plugins/sfs-customer-auth.php` | **PASS** | `No syntax errors detected` |
| `wordpress/mu-plugins/sfs-store-api-cors.php` | **PASS** | `No syntax errors detected` |
| `wordpress/mu-plugins/sfs-razorpay.php` | **PASS** | `No syntax errors detected` |
| `wordpress/mu-plugins/sfs-phonepe.php` | **PASS** | `No syntax errors detected` |

---

## 2. Production API & CORS Verification (`https://s.smartfashionstores.in`)

| Endpoint | Status | Evidence |
|---|---|---|
| `GET /wp-json/wc/store/v1/products?per_page=1` | **PASS** | `HTTP 200` |
| `GET /wp-json/wc/store/v1/products/categories?per_page=5` | **PASS** | `HTTP 200` |
| `GET /wp-json/wc/store/v1/cart` | **PASS** | `HTTP 200` |
| `OPTIONS /wp-json/wc/store/v1/cart` (`Origin: https://smartfashionstores.in`) | **PASS** | `HTTP/2 200`, `Access-Control-Allow-Headers` includes `Cart-Token`, `Nonce`, `X-WC-Store-API-Nonce` |
| `GET /wp-json/sfs/v1/payments/razorpay/config` | **PASS** (Disabled) | `{"enabled":false,"key_id":null}` (expected until live credentials are configured) |
| `GET /wp-json/sfs/v1/payments/phonepe/config` | **PASS** (Disabled) | `{"enabled":false,"environment":"production"}` (expected until live credentials are configured) |
| Live Customer Auth / Session / Variations | **NOT TESTED** | Requires authenticated browser/session E2E test after MU-plugin upload |

---

## 3. Authentication & Cookie Security Review

- **Same-Site Subdomain Architecture:** `smartfashionstores.in` (frontend) and `s.smartfashionstores.in` (backend) share the same apex domain, and `sfs-customer-auth.php` sets `SameSite=None; Secure` cookies with explicit origin whitelisting (`https://smartfashionstores.in`, `https://www.smartfashionstores.in`).
- **Password Reset URL:** Fixed in local `sfs-customer-auth.php` (line 267) to `https://smartfashionstores.in/forgot-password?...`.
- **Upload Required:** Local `sfs-customer-auth.php` and `sfs-store-api-cors.php` must be uploaded to `s.smartfashionstores.in/wp-content/mu-plugins/`.

---

## 4. WooCommerce Business Operations Checklist (Manual)

- [ ] Product creation/updates & stock management (verify stock decrement on COD order)
- [ ] Shipping charges, taxes, and coupon rules in WooCommerce → Settings
- [ ] Order status updates & order confirmation / password-reset emails (configure SMTP if PHP `mail()` lands in spam)
- [ ] Refund and cancellation workflow in WooCommerce → Orders

---

## 5. Hostinger Manual Configuration & Rollback

1. **Backup:** In Hostinger hPanel → **Backups**, create a full backup of `s.smartfashionstores.in` files and database, and download a copy of `wp-content/mu-plugins/`.
2. **Upload MU-Plugins:** Upload `wordpress/mu-plugins/sfs-customer-auth.php` and `wordpress/mu-plugins/sfs-store-api-cors.php` to `s.smartfashionstores.in/wp-content/mu-plugins/`.
3. **LiteSpeed Cache:** Ensure `/wp-json/wc/store/v1/` and `/wp-json/sfs/v1/` are excluded from page/object caching.
4. **Error Logs & SMTP:** Check `wp-content/debug.log` / Hostinger PHP error logs; configure WP Mail SMTP if transactional emails fail.
5. **Client Access:** Create a restricted **Shop Manager** account in WordPress → Users for day-to-day order/product management.
6. **Rollback:** Restore the `wp-content/mu-plugins/` backup via Hostinger File Manager if any API/auth regression occurs.

---

## 6. Payment Gateway Readiness

- **COD:** Ready for E2E verification.
- **Razorpay & PhonePe:** **NOT READY** — Both are intentionally disabled on production (`enabled: false`) pending live merchant credentials.
