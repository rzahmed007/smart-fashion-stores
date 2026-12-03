import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';

export default function RegisterPage() {
  return (
    <section className="py-10 sm:py-16 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Create Account' }]} />

        <div className="mx-auto max-w-md bg-white border border-border rounded-[6px] p-6 sm:p-8 text-center space-y-5">
          <div className="h-12 w-12 mx-auto rounded-full bg-ivory border border-border flex items-center justify-center text-brand-green">
            <UserPlus className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-ink">Registration Coming Soon</h1>
          <p className="font-sans text-sm text-ink-secondary">
            Account registration is being connected to WordPress. You can place orders right away
            using Guest Checkout.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild variant="primary" size="lg">
              <Link to="/shop">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/checkout">Guest Checkout</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
