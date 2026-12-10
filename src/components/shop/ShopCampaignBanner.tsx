import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { InteractiveCard, InteractiveGlare } from '@/components/ui/InteractiveCard';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const BANNER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Editorial mid-catalog campaign banner placed deliberately between product rows.
 * Uses existing storefront photography and typography tokens.
 */
export function ShopCampaignBanner() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <motion.aside
      aria-label="Heritage Craftsmanship Editorial Feature"
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reducedMotion ? 0 : 0.6, ease: BANNER_EASE }}
      className="my-8 sm:my-10 rounded-[4px] border border-border bg-white overflow-hidden"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 items-center">
        {/* Left Campaign Copy */}
        <div className="md:col-span-6 p-6 sm:p-8 lg:p-10 space-y-3.5 order-2 md:order-1">
          <p className="typo-label text-[11px] tracking-[0.2em] text-brand-secondary">
            The Art of Indian Craftsmanship
          </p>
          <h2 className="typo-heading text-[26px] sm:text-[32px] lg:text-[36px] text-ink">
            Woven with Heritage. Designed for Today.
          </h2>
          <p className="typo-body text-sm text-ink-secondary max-w-md leading-relaxed">
            Discover timeless silhouettes, intricate craftsmanship and carefully selected
            fabrics that celebrate the beauty of Indian fashion.
          </p>
          <div className="pt-1.5">
            <Button asChild variant="primary" size="md">
              <Link to="/collection/heritage-chanderi">
                <span>Explore the Collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Right Campaign Visual with Subtle Scale + 3D Tilt */}
        <div className="md:col-span-6 p-4 sm:p-5 order-1 md:order-2">
          <Link
            to="/collection/heritage-chanderi"
            aria-label="Explore The Heritage Chanderi Edit"
            className="block rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
          >
            <InteractiveCard variant="editorial" cursorLabel="View Capsule">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-[#EFECE0]">
                <img
                  src="/images/ready-to-wear-banner.jpg"
                  alt="Artisanal Indian ethnic silhouettes from Smart Fashion Stores"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <InteractiveGlare opacity={0.18} />
              </div>
            </InteractiveCard>
          </Link>
        </div>
      </div>
    </motion.aside>
  );
}
