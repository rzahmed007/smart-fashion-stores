import { AlertCircle, RefreshCw, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[3/4] w-full rounded-sm bg-[#263F12]/10" />
          <div className="mt-3 space-y-2">
            <div className="h-3 w-1/3 rounded bg-[#263F12]/10" />
            <div className="h-4 w-3/4 rounded bg-[#263F12]/10" />
            <div className="h-4 w-1/2 rounded bg-[#263F12]/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CatalogErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-sm border border-[#263F12]/15 bg-[#FAF9F0] p-8 text-center">
      <AlertCircle className="mx-auto h-8 w-8 text-[#5D852D]" />
      <h3 className="mt-3 font-serif text-2xl font-medium text-[#26351F]">
        Unable to load products
      </h3>
      <p className="mt-2 text-sm text-[#26351F]/70">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="primary" size="md" onClick={onRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

export function CatalogEmptyState({
  title = 'No products found',
  description = 'Try adjusting your filters or search terms.',
  actionLabel,
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-sm border border-[#263F12]/10 bg-[#FAF9F0] p-10 text-center">
      <ShoppingBag className="mx-auto h-8 w-8 text-[#5D852D]" />
      <h3 className="mt-3 font-serif text-2xl font-medium text-[#26351F]">{title}</h3>
      <p className="mt-2 text-sm text-[#26351F]/70">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="outline" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
