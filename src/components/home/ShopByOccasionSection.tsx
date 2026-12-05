import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { OCCASIONS } from '@/data/homepage';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveImage,
} from '@/components/ui/InteractiveCard';

export function ShopByOccasionSection() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-ivory">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Dressed for Every Moment"
          title="Shop by Occasion"
          subtitle="From breathable daytime cottons to luminous Banarasi festive ensembles."
          align="center"
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {OCCASIONS.map((occasion) => (
            <Link
              key={occasion.id}
              to={`/shop?occasion=${encodeURIComponent(occasion.name)}`}
              className="group block h-full rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
            >
              <InteractiveCard variant="featured" cursorLabel="Explore">
                <InteractiveImage
                  src={occasion.image}
                  alt={occasion.name}
                  aspectClassName="aspect-[3/4]"
                  objectPositionClass="object-top"
                  className="rounded-[4px]"
                  overlay={
                    <div
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-brand-green/90 via-brand-green/25 to-transparent"
                      aria-hidden="true"
                    />
                  }
                >
                  <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 text-ivory">
                    <InteractiveCardItem translateZ={22} translateYHover={-2}>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-xl sm:text-2xl font-medium leading-tight">
                          {occasion.name}
                        </h3>
                        <InteractiveCardItem
                          translateZ={28}
                          translateXHover={2}
                          translateYHover={-2}
                          as="span"
                          className="shrink-0"
                        >
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </InteractiveCardItem>
                      </div>
                      <p className="mt-1 font-sans text-xs text-ivory/85 line-clamp-2">
                        {occasion.subtitle}
                      </p>
                    </InteractiveCardItem>
                  </div>
                </InteractiveImage>
              </InteractiveCard>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
