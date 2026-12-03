<?php
/**
 * Plugin Name: Smart Fashion Stores — Customer Auth & Account API
 * Description: Secure HttpOnly cookie authentication, profile/address management, and customer-isolated WooCommerce orders under /wp-json/sfs/v1.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    $request_uri = $_SERVER['REQUEST_URI'] ?? '';
    if (strpos($request_uri, '/wp-json/sfs/v1') !== false) {
        $allowed_origins = [
            'https://smartfashionstore.in',
            'http://localhost:5173',
        ];
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin && in_array($origin, $allowed_origins, true)) {
            remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
            add_filter('rest_pre_serve_request', function ($served) use ($origin) {
                if (!headers_sent()) {
                    header_remove('Access-Control-Allow-Origin');
                    header('Access-Control-Allow-Origin: ' . $origin);
                    header('Vary: Origin');
                    header('Access-Control-Allow-Credentials: true');
                    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
                    header('Access-Control-Allow-Headers: Content-Type, X-WP-Nonce');
                }
                if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
                    status_header(200);
                    exit;
                }
                return $served;
            }, 15);
        }
    }

    $require_auth = function () {
        return is_user_logged_in();
    };

    register_rest_route('sfs/v1', '/auth/register', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $email = sanitize_email((string) $req->get_param('email'));
            $password = (string) $req->get_param('password');
            $full_name = sanitize_text_field((string) $req->get_param('fullName'));
            $phone = sanitize_text_field((string) $req->get_param('phone'));

            if (!is_email($email) || strlen($password) < 6 || strlen($full_name) < 2) {
                return new WP_Error('invalid_input', 'Please provide a valid name, email, and password (min 6 chars).', ['status' => 400]);
            }
            if (email_exists($email)) {
                return new WP_Error('email_exists', 'An account with this email already exists.', ['status' => 409]);
            }

            $user_id = wc_create_new_customer($email, $email, $password, [
                'first_name' => $full_name,
            ]);
            if (is_wp_error($user_id)) {
                return $user_id;
            }
            if ($phone) {
                update_user_meta($user_id, 'billing_phone', $phone);
            }

            wp_set_current_user($user_id);
            wp_set_auth_cookie($user_id, true, is_ssl());

            return rest_ensure_response([
                'user' => [
                    'id' => $user_id,
                    'fullName' => $full_name,
                    'email' => $email,
                    'phone' => $phone,
                ],
                'nonce' => wp_create_nonce('wp_rest'),
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/auth/login', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
            $rate_key = 'sfs_login_attempts_' . md5($ip);
            $attempts = (int) get_transient($rate_key);
            if ($attempts >= 5) {
                return new WP_Error('rate_limited', 'Too many login attempts. Please wait 15 minutes.', ['status' => 429]);
            }

            $email = sanitize_text_field((string) $req->get_param('identifier'));
            $password = (string) $req->get_param('password');
            $remember = (bool) $req->get_param('rememberMe');

            $user = wp_authenticate($email, $password);
            if (is_wp_error($user)) {
                set_transient($rate_key, $attempts + 1, 15 * MINUTE_IN_SECONDS);
                return new WP_Error('invalid_credentials', 'Invalid email or password.', ['status' => 401]);
            }

            delete_transient($rate_key);
            wp_set_current_user($user->ID);
            wp_set_auth_cookie($user->ID, $remember, is_ssl());

            return rest_ensure_response([
                'user' => [
                    'id' => $user->ID,
                    'fullName' => trim($user->first_name . ' ' . $user->last_name) ?: $user->display_name,
                    'email' => $user->user_email,
                    'phone' => get_user_meta($user->ID, 'billing_phone', true),
                ],
                'nonce' => wp_create_nonce('wp_rest'),
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/auth/logout', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function () {
            wp_logout();
            return rest_ensure_response(['success' => true]);
        },
    ]);

    register_rest_route('sfs/v1', '/auth/forgot-password', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $email = sanitize_email((string) $req->get_param('email'));
            if (!is_email($email)) {
                return new WP_Error('invalid_email', 'Please enter a valid email address.', ['status' => 400]);
            }
            retrieve_password($email);
            return rest_ensure_response([
                'success' => true,
                'message' => 'If an account exists for that email, a password reset link has been sent.',
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/account/me', [
        'methods' => 'GET',
        'permission_callback' => $require_auth,
        'callback' => function () {
            $user = wp_get_current_user();
            return rest_ensure_response([
                'user' => [
                    'id' => $user->ID,
                    'fullName' => trim($user->first_name . ' ' . $user->last_name) ?: $user->display_name,
                    'email' => $user->user_email,
                    'phone' => get_user_meta($user->ID, 'billing_phone', true),
                ],
                'nonce' => wp_create_nonce('wp_rest'),
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/account/orders', [
        'methods' => 'GET',
        'permission_callback' => $require_auth,
        'callback' => function () {
            $user_id = get_current_user_id();
            $wc_orders = wc_get_orders([
                'customer_id' => $user_id,
                'limit' => 50,
                'orderby' => 'date',
                'order' => 'DESC',
            ]);

            $result = array_map(function ($order) {
                return [
                    'orderId' => (string) $order->get_id(),
                    'createdAt' => $order->get_date_created() ? $order->get_date_created()->date('c') : '',
                    'status' => $order->get_status(),
                    'total' => (float) $order->get_total(),
                    'paymentMethod' => $order->get_payment_method_title(),
                ];
            }, $wc_orders);

            return rest_ensure_response($result);
        },
    ]);

    register_rest_route('sfs/v1', '/account/orders/(?P<id>\d+)', [
        'methods' => 'GET',
        'permission_callback' => $require_auth,
        'callback' => function (WP_REST_Request $req) {
            $order = wc_get_order((int) $req['id']);
            if (!$order || (int) $order->get_customer_id() !== get_current_user_id()) {
                return new WP_Error('forbidden', 'Order not found or access denied.', ['status' => 403]);
            }
            return rest_ensure_response([
                'orderId' => (string) $order->get_id(),
                'createdAt' => $order->get_date_created() ? $order->get_date_created()->date('c') : '',
                'status' => $order->get_status(),
                'total' => (float) $order->get_total(),
                'paymentMethod' => $order->get_payment_method_title(),
            ]);
        },
    ]);
});
