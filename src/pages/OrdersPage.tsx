import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { AccountLayout } from '@/components/account/AccountLayout';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { useCustomerStore } from '@/store/useCustomerStore';
import { formatPrice } from '@/utils/format';

export default function OrdersPage() {
  const { isAuthenticated, isBootstrapping, isLoading, error, orders, fetchOrders } =
    useCustomerStore();

  useEffect(() => {
    if (isAuthenticated) {
      void fetchOrders(1, 20);
    }
  }, [isAuthenticated, fetchOrders]);

  if (isBootstrapping) {
    return (
      <section className="py-12 sm:py-16 bg-ivory min-h-[75vh]">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-sans text-sm text-ink-secondary">Loading your orders...</p>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/orders' }} replace />;
  }

  return (
    <section className="py-10 sm:py-14 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'My Account', to: '/account' }, { label: 'My Orders' }]} />

        <AccountLayout>
          <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Package className="w-5 h-5 text-brand-green" />
              <div>
                <h1 className="font-serif text-2xl font-medium text-ink">My Orders</h1>
                <p className="font-sans text-xs text-ink-secondary">
                  View your order history and inspect individual order details.
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs font-sans text-red-700">
                {error}
              </div>
            )}

            {isLoading ? (
              <p className="font-sans text-sm text-ink-secondary">Fetching your orders...</p>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 space-y-4">
                <p className="font-sans text-sm text-ink-secondary">
                  You have not placed any orders yet.
                </p>
                <Button asChild variant="primary">
                  <Link to="/shop">Explore Collections</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {orders.map((order) => (
                  <div
                    key={order.orderId}
                    className="py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-serif text-lg font-medium text-ink">
                        Order #{order.orderId}
                      </p>
                      <p className="font-sans text-xs text-ink-secondary">
                        Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')} ·{' '}
                        {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-2.5 py-1 rounded-[4px] bg-ivory border border-border font-sans text-xs capitalize text-ink">
                        {order.status}
                      </span>
                      <span className="font-sans text-sm font-semibold text-ink">
                        {formatPrice(order.total)}
                      </span>
                      <Button asChild variant="outline" size="sm">
                        <Link to={`/orders/${order.orderId}`}>View Details</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </AccountLayout>
      </div>
    </section>
  );
}
