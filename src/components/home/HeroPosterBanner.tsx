import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

const HERO_POSTERS = [
  {
    src: '/images/hero-poster-1.png',
    alt: 'Smart Fashion Stores — Premium Editorial Campaign',
    to: '/shop',
  },
  {
    src: '/images/hero-poster-2.png',
    alt: 'Smart Fashion Stores — Modern Fashion Collection',
    to: '/shop',
  },
  {
    src: '/images/hero-poster-3.png',
    alt: 'Smart Fashion Stores — Minimal Luxury Campaign',
    to: '/shop',
  },
];

export function HeroPosterBanner() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_POSTERS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_POSTERS.length) % HERO_POSTERS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_POSTERS.length);
  };

  return (
    <section
      aria-label="Smart Fashion Stores Campaign Hero"
      className="relative w-full overflow-hidden bg-ivory border-b border-border"
    >
      <div className="relative w-full aspect-[16/9] sm:aspect-[1920/800] max-h-[800px]">
        {HERO_POSTERS.map((poster, idx) => (
          <Link
            key={poster.src}
            to={poster.to}
            aria-hidden={idx !== activeIndex}
            tabIndex={idx === activeIndex ? 0 : -1}
            className={cn(
              'absolute inset-0 block w-full h-full transition-opacity duration-700 ease-out',
              idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            )}
          >
            <img
              src={poster.src}
              alt={poster.alt}
              className="w-full h-full object-cover object-center"
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
          </Link>
        ))}

        {/* Previous / Next Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous campaign poster"
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-ivory/85 hover:bg-ivory text-ink border border-border/80 shadow-sm flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next campaign poster"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-ivory/85 hover:bg-ivory text-ink border border-border/80 shadow-sm flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_POSTERS.map((poster, idx) => (
            <button
              key={poster.src}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View campaign poster ${idx + 1}`}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                idx === activeIndex
                  ? 'w-6 bg-brand-primary'
                  : 'w-2 bg-ivory/75 hover:bg-ivory'
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
