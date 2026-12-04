<?php
/**
 * Smart Fashion Stores — Production wp-config.php Constants Template
 * Add these constants to wp-config.php on https://s.smartfashionstores.in
 * BEFORE "That's all, stop editing! Happy publishing."
 *
 * Replace all <PLACEHOLDER> values with your live credentials.
 */

// Razorpay Live Credentials
define('SFS_RAZORPAY_KEY_ID', '<RAZORPAY_LIVE_KEY_ID>');
define('SFS_RAZORPAY_KEY_SECRET', '<RAZORPAY_LIVE_KEY_SECRET>');
define('SFS_RAZORPAY_WEBHOOK_SECRET', '<RAZORPAY_LIVE_WEBHOOK_SECRET>');

// PhonePe Standard Checkout V2 Production Credentials
define('SFS_PHONEPE_CLIENT_ID', '<PHONEPE_PROD_CLIENT_ID>');
define('SFS_PHONEPE_CLIENT_SECRET', '<PHONEPE_PROD_CLIENT_SECRET>');
define('SFS_PHONEPE_CLIENT_VERSION', '1');
define('SFS_PHONEPE_ENV', 'production');
define('SFS_PHONEPE_WEBHOOK_USERNAME', '<PHONEPE_WEBHOOK_USERNAME>');
define('SFS_PHONEPE_WEBHOOK_PASSWORD', '<PHONEPE_WEBHOOK_PASSWORD>');
