import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveGlare,
} from '@/components/ui/InteractiveCard';
import type { Category } from '@/types';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group block h-full rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
    >
      <InteractiveCard variant="category" bodyClassName="flex flex-col">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[4px] bg-[#F1EFE4]">
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.06]"
          />
          <InteractiveGlare opacity={0.18} />
        </div>
        <div className="px-3.5 py-3 flex items-center justify-between gap-2 bg-white rounded-b-[4px] border-t border-border/60">
          <InteractiveCardItem translateZ={12} className="min-w-0">
            <h3 className="font-serif text-[17px] sm:text-[18px] font-medium text-ink truncate group-hover:text-brand-green transition-colors">
              {category.name}
            </h3>
            <p className="font-sans text-[11px] text-ink-secondary">
              {category.productCount} Styles
            </p>
          </InteractiveCardItem>
          <ArrowRight
            className="w-4 h-4 text-brand-green shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </InteractiveCard>
    </Link>
  );
}
