# Phase 6.6.3 — WooCommerce Payment Gateway Settings Persistence Fix Report

## 1. Exact Root Cause
Both custom WooCommerce gateway classes (`SFS_WC_Gateway_PhonePe` in `wordpress/mu-plugins/sfs-phonepe.php` and `SFS_WC_Gateway_Razorpay` in `wordpress/mu-plugins/sfs-razorpay.php`) were missing the standard WooCommerce settings-save action hook:
```php
add_action(
    'woocommerce_update_options_payment_gateways_' . $this->id,
    array($this, 'process_admin_options')
);
```
Without this hook, saving the gateway's settings form in WooCommerce Admin did not invoke `process_admin_options()`, so `woocommerce_sfs_phonepe_settings` and `woocommerce_sfs_razorpay_settings` did not persist `enabled` updates.

## 2. Changed Files
- `wordpress/mu-plugins/sfs-phonepe.php`
- `wordpress/mu-plugins/sfs-razorpay.php`

## 3. Code Changes
Added `add_action('woocommerce_update_options_payment_gateways_' . $this->id, array($this, 'process_admin_options'));` inside both `SFS_WC_Gateway_PhonePe::__construct()` and `SFS_WC_Gateway_Razorpay::__construct()` immediately after `$this->enabled = $this->get_option('enabled', 'yes');`, preserving `init_form_fields()`, `init_settings()`, `get_option()`, and `is_available()`.

## 4. Validation Results

| Check | Status | Notes |
| --- | --- | --- |
| `php -l wordpress/mu-plugins/sfs-phonepe.php` | **PASS** | No syntax errors detected. |
| `php -l wordpress/mu-plugins/sfs-razorpay.php` | **PASS** | No syntax errors detected. |
| `npm test` | **PASS** | 34/34 tests passed across 10 suites. |
| `npm run build` | **PASS** | `tsc -b && vite build` succeeded. |
| `npm run lint` | **PASS** | 0 errors (12 pre-existing `react-refresh/only-export-components` warnings). |
| `git diff --check` | **PASS** | Clean. |
| Staging live persistence & Store API behavior | **NOT TESTED** | Requires uploading updated MU-plugins to staging Hostinger and toggling in WooCommerce Admin. |

## 5. Staging Hostinger Upload Instructions
1. Upload `wordpress/mu-plugins/sfs-phonepe.php` and `wordpress/mu-plugins/sfs-razorpay.php` to the staging WordPress `wp-content/mu-plugins/` directory (`staging.s.smartfashionstores.in`).
2. Do not upload to production (`s.smartfashionstores.in`) without approval.

## 6. Remaining Manual Verification Steps (Staging)
1. In Staging WordPress Admin (**WooCommerce → Settings → Payments**), toggle **PhonePe (Headless React)** off and save.
2. Refresh WordPress Admin and confirm **PhonePe (Headless React)** remains disabled.
3. Verify `GET https://staging.s.smartfashionstores.in/wp-json/sfs/v1/payments/phonepe/config` returns `{"enabled":false,"environment":"uat"}`.
4. Verify WooCommerce Store API `/cart` `payment_methods` excludes `sfs_phonepe`.
5. Verify React checkout hides PhonePe while keeping COD and Razorpay visible.
6. Verify `POST https://staging.s.smartfashionstores.in/wp-json/sfs/v1/payments/phonepe/initiate` rejects new initiation with HTTP 400 (`gateway_disabled`).
7. Re-enable **PhonePe (Headless React)** in Staging WooCommerce Admin and confirm it reappears.
