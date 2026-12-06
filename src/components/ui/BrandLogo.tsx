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
  header: 'w-[148px] sm:w-[192px] lg:w-[156px] xl:w-[242px]',
  drawer: 'w-[190px] sm:w-[210px]',
  footer: 'w-[224px] sm:w-[250px] lg:w-[266px]',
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
        src={isLight ? '/images/logo/SP-light.svg' : '/images/logo/SP.svg'}
        alt="Smart Fashion Stores"
        width={1600}
        height={450}
        decoding="async"
        style={
          isLight
            ? undefined
            : { filter: 'brightness(1.045) contrast(1.05)' }
        }
        className={cn(
          'aspect-[1600/450] h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] select-none',
          size === 'header' ? 'object-center lg:object-left' : 'object-left',
          !isLight && 'mix-blend-multiply',
          SIZE_CLASSES[size]
        )}
      />
    </Link>
  );
}
