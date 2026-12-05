import { useMemo } from 'react';
import type { Product } from '@/types';
import { ProductCard } from '@/components/product/ProductCard';
import {
  ScrollRevealGrid,
  ScrollRevealItem,
  type ScrollRevealPreset,
} from '@/components/motion/ScrollRevealGrid';
import { cn } from '@/utils/cn';

interface ProductGridProps {
  products: Product[];
  className?: string;
  preset?: ScrollRevealPreset;
}

export function ProductGrid({
  products,
  className,
  preset = 'product-grid',
}: ProductGridProps) {
  const itemsKey = useMemo(() => products.map((p) => p.id).join('|'), [products]);

  return (
    <ScrollRevealGrid
      preset={preset}
      itemCount={products.length}
      itemsKey={itemsKey}
      className={cn(
        'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6',
        className
      )}
    >
      {products.map((product, index) => (
        <ScrollRevealItem key={product.id} index={index}>
          <ProductCard product={product} priorityImage={index < 2} />
        </ScrollRevealItem>
      ))}
    </ScrollRevealGrid>
  );
}
