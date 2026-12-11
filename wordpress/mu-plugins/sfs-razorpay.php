<?php
/**
 * Plugin Name: Smart Fashion Stores — Headless Razorpay Gateway & API
 * Description: Dedicated headless Razorpay WooCommerce gateway (sfs_razorpay), server-side order creation, signature/capture verification, and idempotent webhooks under /wp-json/sfs/v1/payments/razorpay.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

function sfs_rzp_is_production_host(): bool {
    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    return in_array($host, [
        's.smartfashionstores.in',
        'smartfashionstores.in',
        'www.smartfashionstores.in',
    ], true);
}

function sfs_rzp_get_credentials(): array {
    $wc_settings = get_option('woocommerce_razorpay_settings', []);
    $key_id = defined('SFS_RAZORPAY_KEY_ID')
        ? SFS_RAZORPAY_KEY_ID
        : (string) ($wc_settings['key_id'] ?? '');
    $key_secret = defined('SFS_RAZORPAY_KEY_SECRET')
        ? SFS_RAZORPAY_KEY_SECRET
        : (string) ($wc_settings['key_secret'] ?? '');
    $webhook_secret = defined('SFS_RAZORPAY_WEBHOOK_SECRET')
        ? SFS_RAZORPAY_WEBHOOK_SECRET
        : (string) ($wc_settings['webhook_secret'] ?? '');

    $trimmed_key_id = trim($key_id);
    if (sfs_rzp_is_production_host() && strpos($trimmed_key_id, 'rzp_test_') === 0) {
        return ['key_id' => '', 'key_secret' => '', 'webhook_secret' => ''];
    }

    return [
        'key_id' => $trimmed_key_id,
        'key_secret' => trim($key_secret),
        'webhook_secret' => trim($webhook_secret),
    ];
}

function sfs_rzp_has_valid_credentials(array $creds, bool $require_webhook = true): bool {
    if (empty($creds['key_id']) || empty($creds['key_secret'])) {
        return false;
    }
    if ($require_webhook && empty($creds['webhook_secret'])) {
        return false;
    }
    if (sfs_rzp_is_production_host() && strpos($creds['key_id'], 'rzp_live_') !== 0) {
        return false;
    }
    return true;
}

add_action('plugins_loaded', function () {
    if (!class_exists('WC_Payment_Gateway')) {
        return;
    }

    class SFS_WC_Gateway_Razorpay extends WC_Payment_Gateway {
        public function __construct() {
            $this->id = 'sfs_razorpay';
            $this->method_title = 'Razorpay (Headless React)';
            $this->method_description = 'Headless Razorpay payment gateway for Smart Fashion Stores React frontend.';
            $this->has_fields = false;
            $this->supports = ['products'];
            $this->init_form_fields();
            $this->init_settings();
            $this->title = $this->get_option('title', 'Razorpay (UPI / Cards / NetBanking)');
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
                    'label' => 'Enable Razorpay (Headless React)',
                    'default' => 'no',
                ],
                'title' => [
                    'title' => 'Title',
                    'type' => 'text',
                    'default' => 'Razorpay (UPI / Cards / NetBanking)',
                ],
            ];
        }

        public function is_available(): bool {
            if ($this->enabled !== 'yes') {
                return false;
            }
            $creds = sfs_rzp_get_credentials();
            return sfs_rzp_has_valid_credentials($creds, true);
        }

        public function process_payment($order_id): array {
            $order = wc_get_order($order_id);
            if ($order) {
                $order->update_status('pending', 'Awaiting Razorpay headless payment.');
            }
            return [
                'result' => 'success',
                'redirect' => '',
            ];
        }
    }

    add_filter('woocommerce_payment_gateways', function (array $gateways): array {
        $gateways[] = 'SFS_WC_Gateway_Razorpay';
        return $gateways;
    });
}, 20);

function sfs_rzp_verify_order_access(WC_Order $order, WP_REST_Request $req) {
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

function sfs_rzp_api_request(string $method, string $path, array $creds, ?array $body = null) {
    $args = [
        'method' => $method,
        'timeout' => 20,
        'headers' => [
            'Authorization' => 'Basic ' . base64_encode($creds['key_id'] . ':' . $creds['key_secret']),
            'Content-Type' => 'application/json',
        ],
    ];
    if ($body !== null) {
        $args['body'] = wp_json_encode($body);
    }

    $response = wp_remote_request('https://api.razorpay.com/v1' . $path, $args);
    if (is_wp_error($response)) {
        return $response;
    }

    $status = wp_remote_retrieve_response_code($response);
    $decoded = json_decode(wp_remote_retrieve_body($response), true);
    if ($status < 200 || $status >= 300 || !is_array($decoded)) {
        $msg = is_array($decoded) && isset($decoded['error']['description'])
            ? (string) $decoded['error']['description']
            : 'Razorpay API request failed.';
        return new WP_Error('razorpay_api_error', $msg, ['status' => 502]);
    }
    return $decoded;
}

function sfs_rzp_is_gateway_enabled(): bool {
    if (!function_exists('WC') || !WC()->payment_gateways()) {
        return false;
    }
    $gateways = WC()->payment_gateways()->payment_gateways();
    if (!isset($gateways['sfs_razorpay'])) {
        return false;
    }
    return ($gateways['sfs_razorpay']->enabled ?? 'no') === 'yes';
}

function sfs_rzp_acquire_lock(string $lock_name): bool {
    global $wpdb;
    if (isset($wpdb) && is_object($wpdb) && method_exists($wpdb, 'get_var')) {
        $acquired = $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 0)', $lock_name));
        return (int) $acquired === 1;
    }
    return add_option('sfs_lock_' . md5($lock_name), time(), '', 'no');
}

function sfs_rzp_release_lock(string $lock_name): void {
    global $wpdb;
    if (isset($wpdb) && is_object($wpdb) && method_exists($wpdb, 'get_var')) {
        $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock_name));
        return;
    }
    delete_option('sfs_lock_' . md5($lock_name));
}

function sfs_rzp_find_order_by_payment_id(string $payment_id, int $exclude_order_id = 0): array {
    $args = [
        'limit' => 1,
        'return' => 'ids',
        'meta_query' => [
            [
                'key' => '_sfs_razorpay_payment_id',
                'value' => $payment_id,
                'compare' => '=',
            ],
        ],
    ];
    if ($exclude_order_id > 0) {
        $args['exclude'] = [$exclude_order_id];
    }
    return wc_get_orders($args);
}

function sfs_rzp_complete_order_payment(
    WC_Order $order,
    string $payment_id,
    string $rzp_order_id,
    int $amount_paise,
    string $currency,
    string $note
) {
    $order_id = $order->get_id();
    $lock_name = 'sfs_rzp_complete_' . $order_id;
    if (!sfs_rzp_acquire_lock($lock_name)) {
        return new WP_Error('concurrent_request', 'Payment completion already in progress.', ['status' => 429]);
    }

    try {
        $fresh_order = wc_get_order($order_id);
        if (!$fresh_order) {
            return new WP_Error('order_not_found', 'Order not found.', ['status' => 404]);
        }

        if ($fresh_order->is_paid()) {
            return [
                'verified' => true,
                'already_paid' => true,
                'status' => $fresh_order->get_status(),
                'order_id' => $order_id,
            ];
        }

        if ($fresh_order->get_payment_method() !== 'sfs_razorpay') {
            return new WP_Error('invalid_gateway', 'Order payment method is not Razorpay.', ['status' => 400]);
        }

        if (!$fresh_order->has_status(['pending', 'on-hold', 'failed'])) {
            return new WP_Error('invalid_order_status', 'Order is not in a payable status.', ['status' => 409]);
        }

        if ($payment_id !== '' && !empty(sfs_rzp_find_order_by_payment_id($payment_id, $order_id))) {
            return new WP_Error('duplicate_payment', 'Payment ID already associated with another order.', ['status' => 409]);
        }

        $expected_paise = (int) round(((float) $fresh_order->get_total()) * 100);
        $expected_currency = $fresh_order->get_currency() ?: 'INR';

        if ($amount_paise !== $expected_paise || $currency !== $expected_currency) {
            return new WP_Error('payment_mismatch', 'Payment capture or amount validation failed.', ['status' => 400]);
        }

        if ($payment_id !== '') {
            $fresh_order->update_meta_data('_sfs_razorpay_payment_id', $payment_id);
        }
        $fresh_order->payment_complete($payment_id ?: $rzp_order_id);
        $fresh_order->add_order_note($note);
        $fresh_order->save();

        return [
            'verified' => true,
            'already_paid' => false,
            'status' => $fresh_order->get_status(),
            'order_id' => $order_id,
        ];
    } finally {
        sfs_rzp_release_lock($lock_name);
    }
}

add_action('rest_api_init', function () {
    register_rest_route('sfs/v1', '/payments/razorpay/config', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            $creds = sfs_rzp_get_credentials();
            $enabled = sfs_rzp_is_gateway_enabled() && sfs_rzp_has_valid_credentials($creds, true);
            return rest_ensure_response([
                'enabled' => $enabled,
                'key_id' => $enabled ? $creds['key_id'] : null,
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/payments/razorpay/create-order', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            if (!sfs_rzp_is_gateway_enabled()) {
                return new WP_Error('gateway_disabled', 'Razorpay payment gateway is currently disabled.', ['status' => 400]);
            }
            $creds = sfs_rzp_get_credentials();
            if (!sfs_rzp_has_valid_credentials($creds, true)) {
                return new WP_Error('gateway_unconfigured', 'Razorpay is not configured.', ['status' => 503]);
            }

            $order_id = (int) $req->get_param('order_id');
            $order = wc_get_order($order_id);
            if (!$order) {
                return new WP_Error('order_not_found', 'Order not found.', ['status' => 404]);
            }

            $access = sfs_rzp_verify_order_access($order, $req);
            if (is_wp_error($access)) {
                return $access;
            }

            if ($order->is_paid()) {
                return new WP_Error('already_paid', 'Order is already paid.', ['status' => 409]);
            }

            if ($order->get_payment_method() !== 'sfs_razorpay') {
                return new WP_Error('invalid_gateway', 'Order payment method is not Razorpay.', ['status' => 400]);
            }

            if (!$order->has_status(['pending', 'on-hold', 'failed'])) {
                return new WP_Error('invalid_order_status', 'Order is not in a payable status.', ['status' => 409]);
            }

            $lock_name = 'sfs_rzp_init_' . $order_id;
            if (!sfs_rzp_acquire_lock($lock_name)) {
                return new WP_Error('concurrent_request', 'Payment initialization already in progress.', ['status' => 429]);
            }

            try {
                $fresh_order = wc_get_order($order_id);
                if (!$fresh_order || $fresh_order->is_paid()) {
                    return new WP_Error('already_paid', 'Order is already paid.', ['status' => 409]);
                }

                $existing_rzp_order_id = (string) $fresh_order->get_meta('_sfs_razorpay_order_id', true);
                $amount_paise = (int) round(((float) $fresh_order->get_total()) * 100);
                $currency = $fresh_order->get_currency() ?: 'INR';

                if ($amount_paise <= 0) {
                    return new WP_Error('invalid_amount', 'Order total must be greater than zero.', ['status' => 400]);
                }

                if ($existing_rzp_order_id !== '') {
                    $existing_rzp = sfs_rzp_api_request('GET', '/orders/' . rawurlencode($existing_rzp_order_id), $creds);
                    if (!is_wp_error($existing_rzp)) {
                        $rzp_status = (string) ($existing_rzp['status'] ?? '');
                        $rzp_amt = (int) ($existing_rzp['amount'] ?? 0);
                        $rzp_cur = (string) ($existing_rzp['currency'] ?? '');
                        if ($rzp_status === 'paid') {
                            return new WP_Error('already_paid', 'Razorpay order is already paid.', ['status' => 409]);
                        }
                        if ($rzp_amt === $amount_paise && $rzp_cur === $currency) {
                            return rest_ensure_response([
                                'key_id' => $creds['key_id'],
                                'razorpay_order_id' => $existing_rzp_order_id,
                                'amount' => $amount_paise,
                                'currency' => $currency,
                                'order_id' => $fresh_order->get_id(),
                            ]);
                        }
                    }
                }

                $rzp_order = sfs_rzp_api_request('POST', '/orders', $creds, [
                    'amount' => $amount_paise,
                    'currency' => $currency,
                    'receipt' => 'wc_order_' . $fresh_order->get_id(),
                    'notes' => [
                        'wc_order_id' => (string) $fresh_order->get_id(),
                    ],
                ]);

                if (is_wp_error($rzp_order)) {
                    return $rzp_order;
                }

                $rzp_order_id = (string) ($rzp_order['id'] ?? '');
                if ($rzp_order_id === '') {
                    return new WP_Error('razorpay_error', 'Invalid Razorpay order response.', ['status' => 502]);
                }

                $fresh_order->update_meta_data('_sfs_razorpay_order_id', $rzp_order_id);
                $fresh_order->save();

                return rest_ensure_response([
                    'key_id' => $creds['key_id'],
                    'razorpay_order_id' => $rzp_order_id,
                    'amount' => $amount_paise,
                    'currency' => $currency,
                    'order_id' => $fresh_order->get_id(),
                ]);
            } finally {
                sfs_rzp_release_lock($lock_name);
            }
        },
    ]);

    register_rest_route('sfs/v1', '/payments/razorpay/verify', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $creds = sfs_rzp_get_credentials();
            if (empty($creds['key_id']) || empty($creds['key_secret'])) {
                return new WP_Error('gateway_unconfigured', 'Razorpay is not configured.', ['status' => 503]);
            }

            $order_id = (int) $req->get_param('order_id');
            $payment_id = sanitize_text_field((string) $req->get_param('razorpay_payment_id'));
            $signature = sanitize_text_field((string) $req->get_param('razorpay_signature'));

            $order = wc_get_order($order_id);
            if (!$order) {
                return new WP_Error('order_not_found', 'Order not found.', ['status' => 404]);
            }

            $access = sfs_rzp_verify_order_access($order, $req);
            if (is_wp_error($access)) {
                return $access;
            }

            if ($order->is_paid()) {
                return rest_ensure_response([
                    'verified' => true,
                    'status' => $order->get_status(),
                    'order_id' => $order->get_id(),
                ]);
            }

            $stored_rzp_order_id = (string) $order->get_meta('_sfs_razorpay_order_id', true);
            if ($stored_rzp_order_id === '' || $payment_id === '' || $signature === '') {
                return new WP_Error('invalid_payload', 'Missing Razorpay verification parameters.', ['status' => 400]);
            }

            $expected_sig = hash_hmac('sha256', $stored_rzp_order_id . '|' . $payment_id, $creds['key_secret']);
            if (!hash_equals($expected_sig, $signature)) {
                return new WP_Error('invalid_signature', 'Razorpay payment signature verification failed.', ['status' => 400]);
            }

            $payment = sfs_rzp_api_request('GET', '/payments/' . rawurlencode($payment_id), $creds);
            if (is_wp_error($payment)) {
                return $payment;
            }

            if (
                ($payment['status'] ?? '') !== 'captured' ||
                ($payment['order_id'] ?? '') !== $stored_rzp_order_id
            ) {
                return new WP_Error('payment_mismatch', 'Payment capture or order validation failed.', ['status' => 400]);
            }

            $result = sfs_rzp_complete_order_payment(
                $order,
                $payment_id,
                $stored_rzp_order_id,
                (int) ($payment['amount'] ?? 0),
                (string) ($payment['currency'] ?? ''),
                'Razorpay payment verified and captured. Payment ID: ' . $payment_id
            );
            if (is_wp_error($result)) {
                return $result;
            }

            return rest_ensure_response([
                'verified' => true,
                'status' => $result['status'],
                'order_id' => $result['order_id'],
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/payments/razorpay/status', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $order_id = (int) $req->get_param('order_id');
            $order = wc_get_order($order_id);
            if (!$order) {
                return new WP_Error('order_not_found', 'Order not found.', ['status' => 404]);
            }
            $access = sfs_rzp_verify_order_access($order, $req);
            if (is_wp_error($access)) {
                return $access;
            }
            return rest_ensure_response([
                'order_id' => $order->get_id(),
                'status' => $order->get_status(),
                'is_paid' => $order->is_paid(),
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/payments/razorpay/webhook', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $creds = sfs_rzp_get_credentials();
            if (empty($creds['webhook_secret'])) {
                return new WP_Error('webhook_unconfigured', 'Webhook secret is not configured.', ['status' => 503]);
            }

            $raw_body = $req->get_body();
            $sig = (string) $req->get_header('X-Razorpay-Signature');
            $expected = hash_hmac('sha256', $raw_body, $creds['webhook_secret']);
            if (!$sig || !hash_equals($expected, $sig)) {
                return new WP_Error('invalid_webhook_signature', 'Invalid webhook signature.', ['status' => 401]);
            }

            $event_id = sanitize_text_field((string) $req->get_header('X-Razorpay-Event-Id'));
            if ($event_id !== '' && get_transient('sfs_rzp_evt_' . md5($event_id))) {
                return rest_ensure_response(['received' => true, 'duplicate' => true]);
            }

            $payload = json_decode($raw_body, true);
            $event = (string) ($payload['event'] ?? '');
            $payment_entity = $payload['payload']['payment']['entity'] ?? [];
            $rzp_order_id = (string) ($payment_entity['order_id'] ?? ($payload['payload']['order']['entity']['id'] ?? ''));
            $payment_id = (string) ($payment_entity['id'] ?? '');

            if ($rzp_order_id !== '') {
                $orders = wc_get_orders([
                    'limit' => 1,
                    'meta_query' => [
                        [
                            'key' => '_sfs_razorpay_order_id',
                            'value' => $rzp_order_id,
                            'compare' => '=',
                        ],
                    ],
                ]);
                if (!empty($orders)) {
                    $order = $orders[0];
                    if (in_array($event, ['payment.captured', 'order.paid'], true)) {
                        $payment_status = (string) ($payment_entity['status'] ?? '');
                        $entity_order_id = (string) ($payment_entity['order_id'] ?? $rzp_order_id);
                        if ($payment_status === 'captured' && $entity_order_id === $rzp_order_id) {
                            sfs_rzp_complete_order_payment(
                                $order,
                                $payment_id,
                                $rzp_order_id,
                                (int) ($payment_entity['amount'] ?? 0),
                                (string) ($payment_entity['currency'] ?? ''),
                                'Razorpay webhook (' . $event . ') confirmed payment.'
                            );
                        }
                    } elseif (
                        $event === 'payment.failed' &&
                        !$order->is_paid() &&
                        $order->get_payment_method() === 'sfs_razorpay' &&
                        $order->has_status(['pending', 'on-hold'])
                    ) {
                        $order->update_status('failed', 'Razorpay webhook reported payment failure.');
                    }
                }
            }

            if ($event_id !== '') {
                set_transient('sfs_rzp_evt_' . md5($event_id), 1, DAY_IN_SECONDS);
            }

            return rest_ensure_response(['received' => true]);
        },
    ]);
});
