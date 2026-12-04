import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import { AccountLayout } from '@/components/account/AccountLayout';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { useCustomerStore } from '@/store/useCustomerStore';
import { formatPrice } from '@/utils/format';

export default function OrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { isAuthenticated, isBootstrapping, isLoading, error, selectedOrder, fetchOrderById } =
    useCustomerStore();

  useEffect(() => {
    if (isAuthenticated && orderId) {
      void fetchOrderById(orderId);
    }
  }, [isAuthenticated, orderId, fetchOrderById]);

  if (isBootstrapping) {
    return (
      <section className="py-12 sm:py-16 bg-ivory min-h-[75vh]">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-sans text-sm text-ink-secondary">Loading order details...</p>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: `/orders/${orderId ?? ''}` }} replace />;
  }

  return (
    <section className="py-10 sm:py-14 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'My Account', to: '/account' },
            { label: 'My Orders', to: '/orders' },
            { label: `Order #${orderId ?? ''}` },
          ]}
        />

        <AccountLayout>
          <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-brand-green" />
                <div>
                  <h1 className="font-serif text-2xl font-medium text-ink">
                    Order #{orderId}
                  </h1>
                  {selectedOrder && (
                    <p className="font-sans text-xs text-ink-secondary">
                      Placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN')} ·{' '}
                      Status: <span className="capitalize">{selectedOrder.status}</span>
                    </p>
                  )}
                </div>
              </div>
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 font-sans text-xs text-brand-green hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Orders</span>
              </Link>
            </div>

            {isLoading && (
              <p className="font-sans text-sm text-ink-secondary">Loading order details...</p>
            )}

            {!isLoading && (error || !selectedOrder) && (
              <div className="space-y-4 py-4">
                <p className="font-sans text-sm text-red-700">
                  {error || 'Order not found or you do not have permission to view this order.'}
                </p>
                <Button asChild variant="outline">
                  <Link to="/orders">Return to My Orders</Link>
                </Button>
              </div>
            )}

            {!isLoading && selectedOrder && (
              <div className="space-y-6">
                <div className="divide-y divide-border">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={`${item.name}-${idx}`} className="py-3 flex justify-between gap-4">
                      <div>
                        <p className="font-sans text-sm font-medium text-ink">{item.name}</p>
                        <p className="font-sans text-xs text-ink-secondary">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="font-sans text-sm font-medium text-ink">
                        {formatPrice(item.total)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 space-y-2 text-sm font-sans">
                  <div className="flex justify-between text-ink-secondary">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-ink-secondary">
                    <span>Shipping</span>
                    <span>{formatPrice(selectedOrder.shipping)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span>-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink-secondary">
                    <span>Tax (GST)</span>
                    <span>{formatPrice(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-ink pt-2 border-t border-border">
                    <span>Total ({selectedOrder.paymentMethod})</span>
                    <span>{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </AccountLayout>
      </div>
    </section>
  );
}
