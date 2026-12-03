<?php
/**
 * Plugin Name: Smart Fashion Stores — Customer Auth & Account API
 * Description: Hardened customer-only authentication, profile/address/password management, and isolated WooCommerce orders under /wp-json/sfs/v1.
 * Version: 1.3.0
 */

if (!defined('ABSPATH')) {
    exit;
}

function sfs_allowed_origins(): array {
    return [
        'https://smartfashionstores.in',
        'http://localhost:5173',
    ];
}

function sfs_is_sfs_route_obj($request): bool {
    return $request instanceof WP_REST_Request && strpos($request->get_route(), '/sfs/v1') === 0;
}

function sfs_is_strict_customer($user): bool {
    if (!$user instanceof WP_User || !$user->exists()) {
        return false;
    }
    $roles = (array) $user->roles;
    $privileged = ['administrator', 'shop_manager', 'editor', 'author'];
    if (array_intersect($roles, $privileged)) {
        return false;
    }
    return in_array('customer', $roles, true);
}

function sfs_rate_limit(string $action, int $max_attempts = 5, int $window_seconds = 900) {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = 'sfs_rl_' . $action . '_' . md5($ip);
    $attempts = (int) get_transient($key);
    if ($attempts >= $max_attempts) {
        return new WP_Error('rate_limited', 'Too many requests. Please try again later.', ['status' => 429]);
    }
    set_transient($key, $attempts + 1, $window_seconds);
    return true;
}

function sfs_clear_rate_limit(string $action): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    delete_transient('sfs_rl_' . $action . '_' . md5($ip));
}

function sfs_verify_csrf_nonce(WP_REST_Request $req): bool {
    $nonce = $req->get_header('X-WP-Nonce');
    return is_string($nonce) && wp_verify_nonce($nonce, 'wp_rest') !== false;
}

function sfs_validate_strong_password(string $password): bool {
    return strlen($password) >= 8
        && preg_match('/[A-Za-z]/', $password) === 1
        && preg_match('/[0-9]/', $password) === 1;
}

add_action('rest_api_init', function () {
    // Reject unauthorized origins before any route callback or DB mutation executes.
    add_filter('rest_pre_dispatch', function ($result, $server, $request) {
        if (!sfs_is_sfs_route_obj($request)) {
            return $result;
        }
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin && !in_array($origin, sfs_allowed_origins(), true)) {
            return new WP_Error('forbidden_origin', 'Origin not allowed.', ['status' => 403]);
        }
        return $result;
    }, 10, 3);

    // Apply route-scoped CORS and private no-store cache headers on response only.
    add_filter('rest_pre_serve_request', function ($served, $result, $request) {
        if (!sfs_is_sfs_route_obj($request)) {
            return $served;
        }
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if (!headers_sent()) {
            header_remove('Access-Control-Allow-Origin');
            header_remove('Access-Control-Allow-Credentials');
            header('Cache-Control: private, no-store, no-cache, must-revalidate');
            header('Pragma: no-cache');
            if ($origin && in_array($origin, sfs_allowed_origins(), true)) {
                header('Access-Control-Allow-Origin: ' . $origin);
                header('Vary: Origin');
                header('Access-Control-Allow-Credentials: true');
                header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
                header('Access-Control-Allow-Headers: Content-Type, X-WP-Nonce');
            }
        }
        return $served;
    }, 20, 3);

    $require_customer = function () {
        return is_user_logged_in() && sfs_is_strict_customer(wp_get_current_user());
    };

    $require_customer_csrf = function (WP_REST_Request $req) use ($require_customer) {
        return $require_customer() && sfs_verify_csrf_nonce($req);
    };

    register_rest_route('sfs/v1', '/auth/register', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $rl = sfs_rate_limit('register', 5, 900);
            if (is_wp_error($rl)) {
                return $rl;
            }
            $email = sanitize_email((string) $req->get_param('email'));
            $password = (string) $req->get_param('password');
            $full_name = sanitize_text_field((string) $req->get_param('fullName'));
            $phone = sanitize_text_field((string) $req->get_param('phone'));

            if (!is_email($email) || strlen($full_name) < 2 || !sfs_validate_strong_password($password)) {
                return new WP_Error('invalid_input', 'Provide a valid name, email, and password (8+ chars with letters and numbers).', ['status' => 400]);
            }
            if (email_exists($email)) {
                return new WP_Error('registration_failed', 'Unable to complete registration with that email.', ['status' => 409]);
            }

            $user_id = wc_create_new_customer($email, $email, $password, ['first_name' => $full_name]);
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
            $rl = sfs_rate_limit('login', 5, 900);
            if (is_wp_error($rl)) {
                return $rl;
            }
            $email = sanitize_text_field((string) $req->get_param('identifier'));
            $password = (string) $req->get_param('password');
            $remember = (bool) $req->get_param('rememberMe');

            $user = wp_authenticate($email, $password);
            if (!sfs_is_strict_customer($user)) {
                return new WP_Error('invalid_credentials', 'Invalid email or password.', ['status' => 401]);
            }

            sfs_clear_rate_limit('login');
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
        'permission_callback' => $require_customer_csrf,
        'callback' => function () {
            wp_logout();
            return rest_ensure_response(['success' => true]);
        },
    ]);

    register_rest_route('sfs/v1', '/auth/forgot-password', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $rl = sfs_rate_limit('forgot', 3, 900);
            if (is_wp_error($rl)) {
                return $rl;
            }
            $email = sanitize_email((string) $req->get_param('email'));
            if (is_email($email)) {
                $user = get_user_by('email', $email);
                if (sfs_is_strict_customer($user)) {
                    add_filter('retrieve_password_message', function ($message, $key, $user_login) {
                        $reset_url = 'https://smartfashionstores.in/forgot-password?key=' . rawurlencode($key) . '&login=' . rawurlencode($user_login);
                        return "Reset your Smart Fashion Stores password:\n\n" . $reset_url . "\n";
                    }, 10, 3);
                    retrieve_password($email);
                }
            }
            return rest_ensure_response([
                'success' => true,
                'message' => 'If an account exists for that email, a password reset link has been sent.',
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/auth/reset-password', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            $rl = sfs_rate_limit('reset', 5, 900);
            if (is_wp_error($rl)) {
                return $rl;
            }
            $key = sanitize_text_field((string) $req->get_param('key'));
            $login = sanitize_text_field((string) $req->get_param('login'));
            $next = (string) $req->get_param('newPassword');
            if (!sfs_validate_strong_password($next)) {
                return new WP_Error('weak_password', 'New password must be 8+ chars with letters and numbers.', ['status' => 400]);
            }
            $user = check_password_reset_key($key, $login);
            if (is_wp_error($user) || !sfs_is_strict_customer($user)) {
                return new WP_Error('invalid_reset_key', 'Invalid or expired password reset link.', ['status' => 400]);
            }
            reset_password($user, $next);
            if (class_exists('WP_Session_Tokens')) {
                WP_Session_Tokens::get_instance($user->ID)->destroy_all();
            }
            return rest_ensure_response(['success' => true]);
        },
    ]);

    register_rest_route('sfs/v1', '/account/me', [
        [
            'methods' => 'GET',
            'permission_callback' => $require_customer,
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
        ],
        [
            'methods' => 'POST',
            'permission_callback' => $require_customer_csrf,
            'callback' => function (WP_REST_Request $req) {
                $user_id = get_current_user_id();
                $full_name = sanitize_text_field((string) $req->get_param('fullName'));
                $phone = sanitize_text_field((string) $req->get_param('phone'));
                if ($full_name) {
                    wp_update_user(['ID' => $user_id, 'first_name' => $full_name]);
                }
                if ($phone) {
                    update_user_meta($user_id, 'billing_phone', $phone);
                }
                $user = get_userdata($user_id);
                return rest_ensure_response([
                    'user' => [
                        'id' => $user_id,
                        'fullName' => $user ? $user->first_name : $full_name,
                        'email' => $user ? $user->user_email : '',
                        'phone' => get_user_meta($user_id, 'billing_phone', true),
                    ],
                ]);
            },
        ],
    ]);

    register_rest_route('sfs/v1', '/account/password', [
        'methods' => 'POST',
        'permission_callback' => $require_customer_csrf,
        'callback' => function (WP_REST_Request $req) {
            $user = wp_get_current_user();
            $current = (string) $req->get_param('currentPassword');
            $next = (string) $req->get_param('newPassword');
            if (!wp_check_password($current, $user->user_pass, $user->ID)) {
                return new WP_Error('invalid_password', 'Current password is incorrect.', ['status' => 403]);
            }
            if (!sfs_validate_strong_password($next)) {
                return new WP_Error('weak_password', 'New password must be 8+ chars with letters and numbers.', ['status' => 400]);
            }
            wp_set_password($next, $user->ID);
            if (class_exists('WP_Session_Tokens')) {
                WP_Session_Tokens::get_instance($user->ID)->destroy_all();
            }
            wp_set_current_user($user->ID);
            wp_set_auth_cookie($user->ID, true, is_ssl());
            return rest_ensure_response(['success' => true, 'nonce' => wp_create_nonce('wp_rest')]);
        },
    ]);

    register_rest_route('sfs/v1', '/account/addresses', [
        [
            'methods' => 'GET',
            'permission_callback' => $require_customer,
            'callback' => function () {
                $customer = new WC_Customer(get_current_user_id());
                return rest_ensure_response([
                    'billing' => $customer->get_billing(),
                    'shipping' => $customer->get_shipping(),
                ]);
            },
        ],
        [
            'methods' => 'POST',
            'permission_callback' => $require_customer_csrf,
            'callback' => function (WP_REST_Request $req) {
                $customer = new WC_Customer(get_current_user_id());
                $type = $req->get_param('type') === 'shipping' ? 'shipping' : 'billing';
                $addr = (array) $req->get_param('address');
                $allowed = ['first_name', 'last_name', 'address_1', 'address_2', 'city', 'state', 'postcode', 'country', 'phone'];
                foreach ($allowed as $f) {
                    if (isset($addr[$f])) {
                        $setter = "set_{$type}_{$f}";
                        if (method_exists($customer, $setter)) {
                            $customer->$setter(sanitize_text_field((string) $addr[$f]));
                        }
                    }
                }
                $customer->save();
                return rest_ensure_response(['success' => true]);
            },
        ],
    ]);

    register_rest_route('sfs/v1', '/account/orders', [
        'methods' => 'GET',
        'permission_callback' => $require_customer,
        'callback' => function (WP_REST_Request $req) {
            $page = max(1, (int) ($req->get_param('page') ?? 1));
            $per_page = min(20, max(1, (int) ($req->get_param('per_page') ?? 10)));
            $query = wc_get_orders([
                'customer_id' => get_current_user_id(),
                'limit' => $per_page,
                'page' => $page,
                'paginate' => true,
                'orderby' => 'date',
                'order' => 'DESC',
            ]);
            $orders = array_map(function ($order) {
                return [
                    'orderId' => (string) $order->get_id(),
                    'createdAt' => $order->get_date_created() ? $order->get_date_created()->date('c') : '',
                    'status' => $order->get_status(),
                    'total' => (float) $order->get_total(),
                    'paymentMethod' => $order->get_payment_method_title(),
                ];
            }, $query->orders);
            return rest_ensure_response([
                'orders' => $orders,
                'total' => (int) $query->total,
                'totalPages' => (int) $query->max_num_pages,
            ]);
        },
    ]);

    register_rest_route('sfs/v1', '/account/orders/(?P<id>\d+)', [
        'methods' => 'GET',
        'permission_callback' => $require_customer,
        'callback' => function (WP_REST_Request $req) {
            $order = wc_get_order((int) $req['id']);
            if (!$order || (int) $order->get_customer_id() !== get_current_user_id()) {
                return new WP_Error('forbidden', 'Order not found or access denied.', ['status' => 403]);
            }
            $items = array_map(function ($item) {
                return [
                    'name' => $item->get_name(),
                    'quantity' => $item->get_quantity(),
                    'total' => (float) $item->get_total(),
                ];
            }, array_values($order->get_items()));
            return rest_ensure_response([
                'orderId' => (string) $order->get_id(),
                'createdAt' => $order->get_date_created() ? $order->get_date_created()->date('c') : '',
                'status' => $order->get_status(),
                'subtotal' => (float) $order->get_subtotal(),
                'shipping' => (float) $order->get_shipping_total(),
                'discount' => (float) $order->get_discount_total(),
                'tax' => (float) $order->get_total_tax(),
                'total' => (float) $order->get_total(),
                'paymentMethod' => $order->get_payment_method_title(),
                'items' => $items,
            ]);
        },
    ]);
});
