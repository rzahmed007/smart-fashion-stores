<?php
/**
 * Plugin Name: Smart Fashion Stores — Headless PhonePe Gateway & API
 * Description: Dedicated headless PhonePe WooCommerce gateway (sfs_phonepe), Standard Checkout V2 OAuth integration, status verification, and idempotent webhooks under /wp-json/sfs/v1/payments/phonepe.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

function sfs_ppe_get_credentials(): array {
    $wc_settings = get_option('woocommerce_phonepe_settings', []);
    $client_id = defined('SFS_PHONEPE_CLIENT_ID')
        ? SFS_PHONEPE_CLIENT_ID
        : (string) ($wc_settings['client_id'] ?? ($wc_settings['merchant_id'] ?? ''));
    $client_secret = defined('SFS_PHONEPE_CLIENT_SECRET')
        ? SFS_PHONEPE_CLIENT_SECRET
        : (string) ($wc_settings['client_secret'] ?? ($wc_settings['salt_key'] ?? ''));
    $client_version = defined('SFS_PHONEPE_CLIENT_VERSION')
        ? (string) SFS_PHONEPE_CLIENT_VERSION
        : (string) ($wc_settings['client_version'] ?? '1');
    $env = defined('SFS_PHONEPE_ENV')
        ? strtolower((string) SFS_PHONEPE_ENV)
        : strtolower((string) ($wc_settings['environment'] ?? 'uat'));

    $webhook_user = defined('SFS_PHONEPE_WEBHOOK_USERNAME')
        ? SFS_PHONEPE_WEBHOOK_USERNAME
        : (string) ($wc_settings['webhook_username'] ?? '');
    $webhook_pass = defined('SFS_PHONEPE_WEBHOOK_PASSWORD')
        ? SFS_PHONEPE_WEBHOOK_PASSWORD
        : (string) ($wc_settings['webhook_password'] ?? '');

    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    $is_production_host = in_array($host, [
        's.smartfashionstores.in',
        'smartfashionstores.in',
        'www.smartfashionstores.in'
    ], true);
    $is_prod = in_array($env, ['prod', 'production', 'live'], true);
    if ($is_production_host && !$is_prod) {
        return [
            'client_id' => '',
            'client_secret' => '',
            'client_version' => '1',
            'is_prod' => true,
            'webhook_username' => '',
            'webhook_password' => '',
        ];
    }

    return [
        'client_id' => trim($client_id),
        'client_secret' => trim($client_secret),
        'client_version' => trim($client_version) ?: '1',
        'is_prod' => $is_prod,
        'webhook_username' => trim($webhook_user),
        'webhook_password' => trim($webhook_pass),
    ];
}

function sfs_ppe_base_urls(bool $is_prod): array {
    if ($is_prod) {
        return [
            'oauth' => 'https://api.phonepe.com/apis/identity-manager/v1/oauth/token',
            'pg' => 'https://api.phonepe.com/apis/pg',
        ];
    }
    return [
        'oauth' => 'https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token',
        'pg' => 'https://api-preprod.phonepe.com/apis/pg-sandbox',
    ];
}

add_action('plugins_loaded', function () {
    if (!class_exists('WC_Payment_Gateway')) {
        return;
    }

    class SFS_WC_Gateway_PhonePe extends WC_Payment_Gateway {
        public function __construct() {
            $this->id = 'sfs_phonepe';
            $this->method_title = 'PhonePe (Headless React)';
            $this->method_description = 'Headless PhonePe Standard Checkout V2 gateway for Smart Fashion Stores React frontend.';
            $this->has_fields = false;
            $this->supports = ['products'];
            $this->init_form_fields();
            $this->init_settings();
            $this->title = $this->get_option('title', 'PhonePe (UPI / Cards / NetBanking)');
            $this->enabled = $this->get_option('enabled', 'no');
            add_action(
                'woocommerce_update_options_payment_gateways_' . $this->id,
                array($this, 'process_admin_options')
            );
        }

        public function init_form_fields(): void {
            $this->form_fields = [
                'enabled' => [
                    'title' => 'Enable/Disable',
                    'type' => 'checkbox',
                    'label' => 'Enable PhonePe (Headless React)',
                    'default' => 'no',
                ],
                'title' => [
                    'title' => 'Title',
                    'type' => 'text',
                    'default' => 'PhonePe (UPI / Cards / NetBanking)',
                ],
            ];
        }

        public function is_available(): bool {
            if ($this->enabled !== 'yes') {
                return false;
            }
            $creds = sfs_ppe_get_credentials();
            return !empty($creds['client_id']) && !empty($creds['client_secret']);
        }

        public function process_payment($order_id): array {
            $order = wc_get_order($order_id);
            if ($order) {
                $order->update_status('pending', 'Awaiting PhonePe headless payment.');
            }
            return [
                'result' => 'success',
                'redirect' => '',
            ];
        }
    }

    add_filter('woocommerce_payment_gateways', function (array $gateways): array {
        $gateways[] = 'SFS_WC_Gateway_PhonePe';
        return $gateways;
    });
}, 20);

function sfs_ppe_verify_order_access(WC_Order $order, WP_REST_Request $req) {
    $order_customer_id = (int) $order->get_customer_id();
    $current_user_id = get_current_user_id();

    if ($order_customer_id > 0 && $current_user_id === $order_customer_id) {
        return true;
    }

    $provided_key = sanitize_text_field((string) $req->get_param('order_key'));
    $actual_key = (string) $order->get_order_key();
    if ($provided_key && $actual_key && hash_equals($actual_key, $provided_key)) {
        return true;
    }

    if ($order_customer_id > 0) {
        return new WP_Error('forbidden', 'You do not have permission to access this order.', ['status' => 403]);
    }

    return new WP_Error('forbidden', 'Invalid order key for guest order.', ['status' => 403]);
}

function sfs_ppe_get_oauth_token(array $creds) {
    $cache_key = 'sfs_ppe_token_' . md5($creds['client_id'] . ($creds['is_prod'] ? '_prod' : '_uat'));
    $cached = get_transient($cache_key);
    if (is_string($cached) && $cached !== '') {
        return $cached;
    }

    $urls = sfs_ppe_base_urls($creds['is_prod']);
    $response = wp_remote_post($urls['oauth'], [
        'timeout' => 15,
        'headers' => ['Content-Type' => 'application/x-www-form-urlencoded'],
        'body' => [
            'client_id' => $creds['client_id'],
            'client_version' => $creds['client_version'],
            'client_secret' => $creds['client_secret'],
            'grant_type' => 'client_credentials',
        ],
    ]);

    if (is_wp_error($response)) {
        return $response;
    }

    $status = wp_remote_retrieve_response_code($response);
    $decoded = json_decode(wp_remote_retrieve_body($response), true);
    $token = is_array($decoded) ? (string) ($decoded['access_token'] ?? '') : '';
    if ($status < 200 || $status >= 300 || $token === '') {
        return new WP_Error('phonepe_oauth_error', 'Failed to authenticate with PhonePe OAuth.', ['status' => 502]);
    }

    $expires_in = max(60, (int) ($decoded['expires_in'] ?? 900) - 60);
    set_transient($cache_key, $token, $expires_in);
    return $token;
}

function sfs_ppe_format_order_details(WC_Order $order): array {
    $items = [];
    foreach ($order->get_items() as $item) {
        if (!$item instanceof WC_Order_Item_Product) {
            continue;
        }
        $product = $item->get_product();
        $img_id = $product ? $product->get_image_id() : 0;
        $img_url = $img_id ? (string) wp_get_attachment_image_url($img_id, 'woocommerce_thumbnail') : '';
        $qty = max(1, (int) $item->get_quantity());
        $line_total = (float) $item->get_total();
        $items[] = [
            'productId' => (string) $item->get_product_id(),
            'name' => $item->get_name(),
            'slug' => $product ? $product->get_slug() : '',
            'image' => $img_url,
            'quantity' => $qty,
            'price' => round($line_total / $qty, 2),
            'total' => $line_total,
        ];
    }

    return [
        'order_id' => $order->get_id(),
        'order_number' => $order->get_order_number(),
        'status' => $order->get_status(),
        'created_at' => $order->get_date_created() ? $order->get_date_created()->date('c') : '',
        'payment_method' => $order->get_payment_method(),
        'payment_method_title' => $order->get_payment_method_title() ?: 'PhonePe',
        'transaction_id' => (string) ($order->get_transaction_id() ?: $order->get_meta('_sfs_phonepe_transaction_id', true)),
        'subtotal' => (float) $order->get_subtotal(),
        'discount' => (float) $order->get_discount_total(),
        'tax' => (float) $order->get_total_tax(),
        'shipping' => (float) $order->get_shipping_total(),
        'total' => (float) $order->get_total(),
        'shipping_method' => $order->get_shipping_method(),
        'customer' => [
            'fullName' => trim($order->get_billing_first_name() . ' ' . $order->get_billing_last_name()),
            'email' => $order->get_billing_email(),
            'phone' => $order->get_billing_phone(),
        ],
        'shipping_address' => [
            'line1' => $order->get_shipping_address_1() ?: $order->get_billing_address_1(),
            'line2' => $order->get_shipping_address_2() ?: $order->get_billing_address_2(),
            'city' => $order->get_shipping_city() ?: $order->get_billing_city(),
            'state' => $order->get_shipping_state() ?: $order->get_billing_state(),
            'pincode' => $order->get_shipping_postcode() ?: $order->get_billing_postcode(),
        ],
        'items' => $items,
    ];
}

function sfs_ppe_is_gateway_enabled(): bool {
    if (!function_exists('WC') || !WC()->payment_gateways()) {
        return true;
    }
    $gateways = WC()->payment_gateways()->payment_gateways();
    if (!isset($gateways['sfs_phonepe'])) {
        return false;
    }
    return ($gateways['sfs_phonepe']->enabled ?? 'no') === 'yes';
}

add_action('rest_api_init', function () {
    register_rest_route('sfs/v1', '/payments/phonepe/config', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            $creds = sfs_ppe_get_credentials();
            $enabled = sfs_ppe_is_gateway_enabled() && !empty($creds['client_id']) && !empty($creds['client_secret']);
            return rest_ensure_response([
                'enabled' => $enabled,
                'environment' => $creds['is_prod'] ? 'production' : 'uat',
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/payments/phonepe/initiate', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            if (!sfs_ppe_is_gateway_enabled()) {
                return new WP_Error('gateway_disabled', 'PhonePe payment gateway is currently disabled.', ['status' => 400]);
            }
            $creds = sfs_ppe_get_credentials();
            if (empty($creds['client_id']) || empty($creds['client_secret'])) {
                return new WP_Error('gateway_unconfigured', 'PhonePe is not configured.', ['status' => 503]);
            }

            $order_id = (int) $req->get_param('order_id');
            $redirect_url = esc_url_raw((string) $req->get_param('redirect_url'));
            $allowed_origins = [
                'https://smartfashionstores.in',
                'https://www.smartfashionstores.in',
            ];

            $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));

            if ($host === 'staging.s.smartfashionstores.in') {
                $allowed_origins[] = 'http://localhost:5173';
                $allowed_origins[] = 'http://127.0.0.1:5173';
            }

            if (empty($redirect_url)) {
                return new WP_Error(
                    'missing_redirect_url',
                    'Payment return URL is required.',
                    ['status' => 400]
                );
            }

            $parts = wp_parse_url($redirect_url);
            $origin = is_array($parts)
                ? strtolower(($parts['scheme'] ?? '') . '://' . ($parts['host'] ?? ''))
                    . (isset($parts['port']) ? ':' . $parts['port'] : '')
                : '';

            if (!in_array($origin, $allowed_origins, true)
                || isset($parts['user'])
                || isset($parts['pass'])) {
                return new WP_Error(
                    'invalid_redirect_url',
                    'Invalid payment redirect URL.',
                    ['status' => 400]
                );
            }
            $order = wc_get_order($order_id);
            if (!$order) {
                return new WP_Error('order_not_found', 'Order not found.', ['status' => 404]);
            }

            $access = sfs_ppe_verify_order_access($order, $req);
            if (is_wp_error($access)) {
                return $access;
            }

            if ($order->is_paid()) {
                return new WP_Error('already_paid', 'Order is already paid.', ['status' => 409]);
            }

            if ($order->get_payment_method() !== 'sfs_phonepe') {
                return new WP_Error('invalid_gateway', 'Order payment method is not PhonePe.', ['status' => 400]);
            }

            $lock_key = 'sfs_ppe_lock_' . $order_id;
            if (get_transient($lock_key)) {
                return new WP_Error('concurrent_request', 'PhonePe payment initiation already in progress.', ['status' => 429]);
            }
            set_transient($lock_key, 1, 15);

            try {
                $amount_paise = (int) round(((float) $order->get_total()) * 100);
                if ($amount_paise <= 0) {
                    return new WP_Error('invalid_amount', 'Order total must be greater than zero.', ['status' => 400]);
                }

                $token = sfs_ppe_get_oauth_token($creds);
                if (is_wp_error($token)) {
                    return $token;
                }

                $merchant_order_id = 'SFS_' . $order->get_id() . '_' . time();
                $urls = sfs_ppe_base_urls($creds['is_prod']);

                $response = wp_remote_post($urls['pg'] . '/checkout/v2/pay', [
                    'timeout' => 20,
                    'headers' => [
                        'Authorization' => 'O-Bearer ' . $token,
                        'Content-Type' => 'application/json',
                    ],
                    'body' => wp_json_encode([
                        'merchantOrderId' => $merchant_order_id,
                        'amount' => $amount_paise,
                        'paymentFlow' => [
                            'type' => 'PG_CHECKOUT',
                            'merchantUrls' => [
                                'redirectUrl' => $redirect_url,
                            ],
                        ],
                    ]),
                ]);

                if (is_wp_error($response)) {
                    return $response;
                }

                $status = wp_remote_retrieve_response_code($response);
                $decoded = json_decode(wp_remote_retrieve_body($response), true);
                $checkout_url = is_array($decoded) ? (string) ($decoded['redirectUrl'] ?? '') : '';

                if ($status < 200 || $status >= 300 || $checkout_url === '') {
                    return new WP_Error('phonepe_pay_error', 'Unable to initiate PhonePe checkout.', ['status' => 502]);
                }

                $order->update_meta_data('_sfs_phonepe_merchant_order_id', $merchant_order_id);
                $order->save();

                return rest_ensure_response([
                    'order_id' => $order->get_id(),
                    'merchant_order_id' => $merchant_order_id,
                    'redirect_url' => $checkout_url,
                ]);
            } finally {
                delete_transient($lock_key);
            }
        },
    ]);

    register_rest_route('sfs/v1', '/payments/phonepe/status', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $creds = sfs_ppe_get_credentials();
            $order_id = (int) $req->get_param('order_id');
            $order = wc_get_order($order_id);
            if (!$order) {
                return new WP_Error('order_not_found', 'Order not found.', ['status' => 404]);
            }

            $access = sfs_ppe_verify_order_access($order, $req);
            if (is_wp_error($access)) {
                return $access;
            }

            if ($order->is_paid()) {
                return rest_ensure_response([
                    'order_id' => $order->get_id(),
                    'status' => 'COMPLETED',
                    'is_paid' => true,
                    'order' => sfs_ppe_format_order_details($order),
                ]);
            }

            $merchant_order_id = (string) $order->get_meta('_sfs_phonepe_merchant_order_id', true);
            if ($merchant_order_id === '') {
                return rest_ensure_response([
                    'order_id' => $order->get_id(),
                    'status' => 'PENDING',
                    'is_paid' => false,
                ]);
            }

            $token = sfs_ppe_get_oauth_token($creds);
            if (is_wp_error($token)) {
                return $token;
            }

            $urls = sfs_ppe_base_urls($creds['is_prod']);
            $response = wp_remote_get(
                $urls['pg'] . '/checkout/v2/order/' . rawurlencode($merchant_order_id) . '/status',
                [
                    'timeout' => 15,
                    'headers' => [
                        'Authorization' => 'O-Bearer ' . $token,
                    ],
                ]
            );

            if (is_wp_error($response)) {
                return $response;
            }

            $decoded = json_decode(wp_remote_retrieve_body($response), true);
            $state = strtoupper((string) ($decoded['state'] ?? 'PENDING'));
            $amount_paise = (int) ($decoded['amount'] ?? 0);
            $expected_paise = (int) round(((float) $order->get_total()) * 100);

            if ($state === 'COMPLETED' && $amount_paise === $expected_paise) {
                $tx_id = (string) ($decoded['orderId'] ?? $merchant_order_id);
                $order->update_meta_data('_sfs_phonepe_transaction_id', $tx_id);
                $order->payment_complete($tx_id);
                $order->add_order_note('PhonePe payment verified (COMPLETED). Ref: ' . $merchant_order_id);
                $order->save();

                return rest_ensure_response([
                    'order_id' => $order->get_id(),
                    'status' => 'COMPLETED',
                    'is_paid' => true,
                ]);
            }

            if ($state === 'FAILED' && !$order->is_paid()) {
                $order->update_status('failed', 'PhonePe reported payment failure.');
            }

            return rest_ensure_response([
                'order_id' => $order->get_id(),
                'status' => $state,
                'is_paid' => false,
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/payments/phonepe/webhook', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $creds = sfs_ppe_get_credentials();
            if (empty($creds['webhook_username']) || empty($creds['webhook_password'])) {
                return new WP_Error('webhook_unconfigured', 'PhonePe webhook credentials not configured.', ['status' => 503]);
            }

            $auth_header = (string) $req->get_header('Authorization');
            $expected_hash = hash('sha256', $creds['webhook_username'] . ':' . $creds['webhook_password']);
            if (!$auth_header || !hash_equals($expected_hash, trim($auth_header))) {
                return new WP_Error('invalid_webhook_auth', 'Invalid PhonePe webhook authorization.', ['status' => 401]);
            }

            $payload = json_decode($req->get_body(), true);
            $event = (string) ($payload['event'] ?? '');
            $data = $payload['payload'] ?? [];
            $merchant_order_id = (string) ($data['merchantOrderId'] ?? '');

            if ($merchant_order_id === '') {
                return rest_ensure_response(['received' => true]);
            }

            $dedup_key = 'sfs_ppe_evt_' . md5($event . '_' . $merchant_order_id);
            if (get_transient($dedup_key)) {
                return rest_ensure_response(['received' => true, 'duplicate' => true]);
            }

            $orders = wc_get_orders([
                'limit' => 1,
                'meta_key' => '_sfs_phonepe_merchant_order_id',
                'meta_value' => $merchant_order_id,
            ]);

            if (!empty($orders)) {
                $order = $orders[0];
                $expected_paise = (int) round(((float) $order->get_total()) * 100);
                $amount_paise = (int) ($data['amount'] ?? 0);

                if ($event === 'checkout.order.completed' && !$order->is_paid() && $amount_paise === $expected_paise) {
                    $tx_id = (string) ($data['orderId'] ?? $merchant_order_id);
                    $order->update_meta_data('_sfs_phonepe_transaction_id', $tx_id);
                    $order->payment_complete($tx_id);
                    $order->add_order_note('PhonePe webhook (checkout.order.completed) confirmed payment.');
                    $order->save();
                } elseif ($event === 'checkout.order.failed' && !$order->is_paid()) {
                    $order->update_status('failed', 'PhonePe webhook reported payment failure.');
                }
            }

            set_transient($dedup_key, 1, DAY_IN_SECONDS);
            return rest_ensure_response(['received' => true]);
        },
    ]);
});
