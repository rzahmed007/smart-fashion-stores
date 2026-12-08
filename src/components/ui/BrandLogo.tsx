import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'header' | 'drawer' | 'footer';
  /** @deprecated Wordmark is embedded in horizontal SP.svg */
  showTagline?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  header: 'h-12 sm:h-14 lg:h-14 xl:h-16 w-auto',
  drawer: 'h-14 sm:h-16 w-auto',
  footer: 'h-16 sm:h-20 lg:h-24 w-auto',
};

export function BrandLogo({
  variant = 'dark',
  size = 'header',
  className,
}: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <Link
      to="/"
      className={cn('inline-flex items-center group focus:outline-none', className)}
      aria-label="Smart Fashion Stores — Home"
    >
      <img
        src="/images/logo/sf-logo.png"
        alt="Smart Fashion Stores"
        width={1600}
        height={450}
        decoding="async"
        style={
          isLight
            ? { filter: 'invert(1) contrast(1.1) brightness(1.05)' }
            : { filter: 'brightness(1.045) contrast(1.05)' }
        }
        className={cn(
          'object-contain transition-transform duration-300 group-hover:scale-[1.02] select-none',
          size === 'header' ? 'object-center lg:object-left' : 'object-left',
          isLight ? 'mix-blend-screen' : 'mix-blend-multiply',
          SIZE_CLASSES[size]
        )}
      />
    </Link>
  );
}
