<?php
/**
 * Regression tests for sfs-razorpay.php security hardening.
 * Run: php wordpress/mu-plugins/sfs-razorpay.test.php
 */

define('ABSPATH', __DIR__ . '/');

$mock_options = [];
$mock_locks = [];
$mock_orders = [];
$mock_routes = [];

function get_option($key, $default = false) {
    global $mock_options;
    return $mock_options[$key] ?? $default;
}
function add_option($key, $value, $dep = '', $autoload = 'yes') {
    global $mock_options;
    if (isset($mock_options[$key])) return false;
    $mock_options[$key] = $value;
    return true;
}
function delete_option($key) {
    global $mock_options;
    unset($mock_options[$key]);
    return true;
}
function add_action($hook, $cb, $prio = 10) {
    if ($hook === 'rest_api_init') $cb();
}
function register_rest_route($ns, $route, $args) {
    global $mock_routes;
    $mock_routes[$route] = $args;
}
function rest_ensure_response($data) { return $data; }
function sanitize_text_field($str) { return trim((string) $str); }
function is_wp_error($thing) { return $thing instanceof WP_Error; }
function get_current_user_id() { return 0; }
function get_transient($k) { return false; }
function set_transient($k, $v, $t) { return true; }

class WP_Error {
    public $code;
    public $message;
    public $data;
    public function __construct($code, $message, $data = []) {
        $this->code = $code;
        $this->message = $message;
        $this->data = $data;
    }
}

class WC_Order {
    public $id = 101;
    public $paid = false;
    public $status = 'pending';
    public $method = 'sfs_razorpay';
    public $total = '2500.00';
    public $currency = 'INR';
    public $meta = [];
    public $notes = [];
    public function get_id() { return $this->id; }
    public function is_paid() { return $this->paid; }
    public function get_status() { return $this->status; }
    public function get_payment_method() { return $this->method; }
    public function has_status($statuses) { return in_array($this->status, (array) $statuses, true); }
    public function get_total() { return $this->total; }
    public function get_currency() { return $this->currency; }
    public function get_meta($k, $single = true) { return $this->meta[$k] ?? ''; }
    public function update_meta_data($k, $v) { $this->meta[$k] = $v; }
    public function payment_complete($tx = '') { $this->paid = true; $this->status = 'processing'; }
    public function update_status($s, $note = '') { $this->status = $s; $this->notes[] = $note; }
    public function add_order_note($n) { $this->notes[] = $n; }
    public function save() {}
}

function wc_get_order($id) {
    global $mock_orders;
    return $mock_orders[$id] ?? null;
}
function wc_get_orders($args) {
    global $mock_orders;
    $results = [];
    foreach ($mock_orders as $o) {
        if (!empty($args['exclude']) && in_array($o->id, $args['exclude'], true)) continue;
        $match = true;
        foreach ($args['meta_query'] ?? [] as $mq) {
            if (($o->meta[$mq['key']] ?? '') !== $mq['value']) $match = false;
        }
        if ($match) $results[] = ($args['return'] ?? '') === 'ids' ? $o->id : $o;
    }
    return $results;
}

require_once __DIR__ . '/sfs-razorpay.php';

$passed = 0;
$failed = 0;
function assert_true($cond, $msg) {
    global $passed, $failed;
    if ($cond) { $passed++; } else { $failed++; echo "FAIL: $msg\n"; }
}

// 1. Fail closed when WC() is unavailable
assert_true(sfs_rzp_is_gateway_enabled() === false, 'Gateway fails closed when WC() is unavailable');

// 2. Live credentials + webhook secret required on production host
$_SERVER['HTTP_HOST'] = 's.smartfashionstores.in';
assert_true(sfs_rzp_has_valid_credentials(['key_id' => 'rzp_test_123', 'key_secret' => 'sec', 'webhook_secret' => 'wh'], true) === false, 'Rejects test key on production');
assert_true(sfs_rzp_has_valid_credentials(['key_id' => 'rzp_live_123', 'key_secret' => 'sec', 'webhook_secret' => ''], true) === false, 'Requires webhook secret on production');
assert_true(sfs_rzp_has_valid_credentials(['key_id' => 'rzp_live_123', 'key_secret' => 'sec', 'webhook_secret' => 'wh'], true) === true, 'Accepts valid live credentials + webhook secret');

// 3. Atomic locking prevents concurrent execution
assert_true(sfs_rzp_acquire_lock('test_lock_1') === true, 'First lock acquisition succeeds');
assert_true(sfs_rzp_acquire_lock('test_lock_1') === false, 'Concurrent lock acquisition fails');
sfs_rzp_release_lock('test_lock_1');
assert_true(sfs_rzp_acquire_lock('test_lock_1') === true, 'Lock can be re-acquired after release');
sfs_rzp_release_lock('test_lock_1');

// 4. Amount mismatch rejected in sfs_rzp_complete_order_payment
$order = new WC_Order();
$mock_orders[101] = $order;
$res = sfs_rzp_complete_order_payment($order, 'pay_1', 'order_1', 1000, 'INR', 'test');
assert_true(is_wp_error($res) && $res->code === 'payment_mismatch', 'Rejects amount mismatch');

// 5. Successful idempotent completion & duplicate payment_id prevention
$ok = sfs_rzp_complete_order_payment($order, 'pay_1', 'order_1', 250000, 'INR', 'test');
assert_true(!is_wp_error($ok) && $ok['verified'] === true && $order->is_paid() === true, 'Completes valid order');
$dup = sfs_rzp_complete_order_payment($order, 'pay_1', 'order_1', 250000, 'INR', 'test');
assert_true(!is_wp_error($dup) && $dup['already_paid'] === true, 'Idempotent on repeat completion');

$order2 = new WC_Order();
$order2->id = 102;
$mock_orders[102] = $order2;
$cross = sfs_rzp_complete_order_payment($order2, 'pay_1', 'order_2', 250000, 'INR', 'test');
assert_true(is_wp_error($cross) && $cross->code === 'duplicate_payment', 'Prevents same payment_id on multiple orders');

echo "PHP Tests: $passed passed, $failed failed\n";
exit($failed > 0 ? 1 : 0);
