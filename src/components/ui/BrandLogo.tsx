import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'header' | 'drawer' | 'footer';
  className?: string;
}

const CONTAINER_WIDTH_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  header: 'w-[118px] sm:w-[132px] lg:w-[138px] xl:w-[150px]',
  drawer: 'w-[138px] sm:w-[152px]',
  footer: 'w-[155px] sm:w-[165px] lg:w-[172px]',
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
      className={cn(
        'inline-flex items-center shrink-0 group focus:outline-none',
        CONTAINER_WIDTH_CLASSES[size],
        className
      )}
      aria-label="Smart Fashion Stores — Home"
    >
      <img
        src="/images/logo/logo-OG.svg"
        alt="Smart Fashion Stores"
        width={1280}
        height={369}
        decoding="async"
        style={
          isLight
            ? {
                filter:
                  'grayscale(1) invert(1) contrast(1.16) brightness(1.14) sepia(0.12)',
              }
            : { filter: 'brightness(1.02) contrast(1.04)' }
        }
        className={cn(
          'block w-full h-auto object-contain transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.02] select-none',
          isLight ? 'mix-blend-screen' : 'mix-blend-multiply'
        )}
      />
    </Link>
  );
}
