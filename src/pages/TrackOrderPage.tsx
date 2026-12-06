import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';

export default function TrackOrderPage() {
  return (
    <section className="py-10 sm:py-16 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Track Order' }]} />

        <div className="mx-auto max-w-lg bg-white border border-border rounded-[6px] p-8 text-center space-y-5">
          <div className="h-12 w-12 mx-auto rounded-full bg-ivory border border-border flex items-center justify-center text-brand-green">
            <Truck className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-ink">Track Your Order</h1>
          <p className="font-sans text-sm text-ink-secondary">
            Sign in to your account to view live order status and details for your WooCommerce
            orders.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild variant="primary" size="lg">
              <Link to="/orders">View My Orders</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/shop">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
