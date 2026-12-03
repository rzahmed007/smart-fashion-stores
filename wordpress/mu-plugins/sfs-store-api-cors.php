<?php
/**
 * Plugin Name: Smart Fashion Stores - Store API CORS
 * Description: CORS configuration for WooCommerce Store API.
 * Version: 1.1.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('rest_pre_serve_request', function (
    $served,
    $result,
    $request,
    $server
) {
    // Apply only to WooCommerce Store API routes.
    $route = $request->get_route();

    if (!preg_match('#^/wc/store/v1(?:/|$)#', $route)) {
        return $served;
    }

    if (headers_sent()) {
        return $served;
    }

    $allowed_origins = [
        'https://smartfashionstore.in',
        'http://localhost:5173',
    ];

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    // Remove conflicting CORS origin headers.
    header_remove('Access-Control-Allow-Origin');
    header_remove('Access-Control-Allow-Credentials');

    // Preserve existing Vary headers.
    header('Vary: Origin', false);

    if (!in_array($origin, $allowed_origins, true)) {
        return $served;
    }

    header('Access-Control-Allow-Origin: ' . $origin);

    header('Access-Control-Allow-Credentials: true');

    header(
        'Access-Control-Allow-Methods: GET, HEAD, OPTIONS'
    );

    header(
        'Access-Control-Allow-Headers: ' .
        'Authorization, X-WP-Nonce, Content-Disposition, ' .
        'Content-MD5, Content-Type, Cart-Token, Nonce, ' .
        'X-WC-Store-API-Nonce'
    );

    header(
        'Access-Control-Expose-Headers: ' .
        'X-WP-Total, X-WP-TotalPages, Link, Cart-Token, Nonce'
    );

    return $served;

}, 100, 4);