<?php
/**
 * Plugin Name: Smart Fashion Stores - Store API CORS
 * Description: Strict CORS configuration and cache headers for WooCommerce Store API.
 * Version: 1.4.0
 */

if (!defined('ABSPATH')) {
    exit;
}

function sfs_store_api_allowed_origins(): array {
    $origins = [
        'https://smartfashionstores.in',
        'https://www.smartfashionstores.in',
    ];

    $is_dev_env = (function_exists('wp_get_environment_type') && in_array(wp_get_environment_type(), ['local', 'development', 'staging'], true))
        || (defined('WP_DEBUG') && WP_DEBUG)
        || (defined('SFS_ALLOW_LOCAL_CORS') && SFS_ALLOW_LOCAL_CORS);

    if ($is_dev_env) {
        $origins[] = 'http://localhost:5173';
        $origins[] = 'http://127.0.0.1:5173';
    }

    return $origins;
}

add_filter('rest_pre_serve_request', function (
    $served,
    $result,
    $request,
    $server
) {
    if (!$request instanceof WP_REST_Request) {
        return $served;
    }

    $route = $request->get_route();
    if (!preg_match('#^/wc/store/v1(?:/|$)#', $route)) {
        return $served;
    }

    if (headers_sent()) {
        return $served;
    }

    $allowed_origins = sfs_store_api_allowed_origins();
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    header_remove('Access-Control-Allow-Origin');
    header_remove('Access-Control-Allow-Credentials');
    header('Vary: Origin', false);

    if (preg_match('#^/wc/store/v1/(cart|checkout)#', $route) || ($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        header('Cache-Control: private, no-store, no-cache, must-revalidate');
        header('Pragma: no-cache');
        header('X-LiteSpeed-Cache-Control: no-cache');
    }

    if (!$origin || !in_array($origin, $allowed_origins, true)) {
        return $served;
    }

    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS');
    header(
        'Access-Control-Allow-Headers: ' .
        'Authorization, X-WP-Nonce, Content-Disposition, ' .
        'Content-MD5, Content-Type, Cart-Token, Nonce, ' .
        'X-WC-Store-API-Nonce'
    );
    header(
        'Access-Control-Expose-Headers: ' .
        'X-WP-Total, X-WP-TotalPages, Link, Cart-Token, Nonce, X-WC-Store-API-Nonce'
    );

    return $served;
}, 100, 4);
