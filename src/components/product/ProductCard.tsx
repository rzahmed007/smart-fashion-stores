import { AnimatedProductCard } from '@/components/product/AnimatedProductCard';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  priorityImage?: boolean;
  className?: string;
}

export function ProductCard({ product, priorityImage = false, className }: ProductCardProps) {
  return (
    <AnimatedProductCard
      product={product}
      priorityImage={priorityImage}
      className={className}
    />
  );
}
