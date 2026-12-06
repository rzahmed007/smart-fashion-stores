import * as React from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface Card3DContextValue {
  isHovered: boolean;
  tiltEnabled: boolean;
  reducedMotion: boolean;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  pointerPxX: MotionValue<number>;
  pointerPxY: MotionValue<number>;
  cardWidth: number;
  cardHeight: number;
}

const Card3DContext = React.createContext<Card3DContextValue | null>(null);

export function use3DCard(): Card3DContextValue {
  const ctx = React.useContext(Card3DContext);
  if (!ctx) {
    throw new Error('use3DCard must be used within a CardContainer');
  }
  return ctx;
}

export interface CardContainerProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  maxTilt?: number;
  hoverLiftY?: number;
  hoverScale?: number;
  perspective?: number;
  disabled?: boolean;
}

/**
 * 21st.dev-inspired 3D perspective container with configurable intensity.
 * Tracks pointer position via MotionValues + springs (zero React re-renders on pointermove),
 * attenuates tilt on tablet viewports, and disables tilt on touch interactions and reduced motion.
 */
export function CardContainer({
  children,
  className,
  containerClassName,
  maxTilt = 8.5,
  hoverLiftY = -8,
  hoverScale = 1.02,
  perspective = 860,
  disabled = false,
}: CardContainerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = React.useState(false);
  const [cardDims, setCardDims] = React.useState<{ width: number; height: number }>({
    width: 320,
    height: 420,
  });

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  // Full tilt on desktop, gentle reduced tilt on tablet, disabled below 640px or touch
  const effectiveMaxTilt = isDesktop ? maxTilt : isTablet ? maxTilt * 0.55 : 0;
  const tiltEnabled = !disabled && !reducedMotion && effectiveMaxTilt > 0;

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const pointerPxX = useMotionValue(0);
  const pointerPxY = useMotionValue(0);

  const springConfig = { stiffness: 240, damping: 21, mass: 0.65 };
  const smoothX = useSpring(normX, springConfig);
  const smoothY = useSpring(normY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-effectiveMaxTilt, effectiveMaxTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [effectiveMaxTilt, -effectiveMaxTilt]);

  const syncDims = (el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      (Math.abs(rect.width - cardDims.width) > 2 || Math.abs(rect.height - cardDims.height) > 2)
    ) {
      setCardDims({ width: rect.width, height: rect.height });
    }
    return rect;
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || reducedMotion || disabled) return;
    if (containerRef.current) {
      const rect = syncDims(containerRef.current);
      pointerPxX.set(e.clientX - rect.left);
      pointerPxY.set(e.clientY - rect.top);
    }
    setIsHovered(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !tiltEnabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const nx = Math.max(-0.5, Math.min(0.5, localX / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, localY / rect.height - 0.5));

    normX.set(nx);
    normY.set(ny);
    pointerPxX.set(localX);
    pointerPxY.set(localY);
    if (!isHovered) setIsHovered(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    setIsHovered(false);
    normX.set(0);
    normY.set(0);
  };

  const resetTilt = () => {
    setIsHovered(false);
    normX.set(0);
    normY.set(0);
  };

  const contextValue = React.useMemo<Card3DContextValue>(
    () => ({
      isHovered,
      tiltEnabled,
      reducedMotion,
      smoothX,
      smoothY,
      pointerPxX,
      pointerPxY,
      cardWidth: cardDims.width,
      cardHeight: cardDims.height,
    }),
    [
      isHovered,
      tiltEnabled,
      reducedMotion,
      smoothX,
      smoothY,
      pointerPxX,
      pointerPxY,
      cardDims.width,
      cardDims.height,
    ]
  );

  return (
    <Card3DContext.Provider value={contextValue}>
      <div
        className={cn('h-full w-full', containerClassName)}
        style={{ perspective: `${perspective}px` }}
      >
        <motion.div
          ref={containerRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={resetTilt}
          data-3d-card-container="true"
          data-hovered={isHovered ? 'true' : 'false'}
          style={
            tiltEnabled
              ? {
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                }
              : undefined
          }
          animate={
            !reducedMotion && isHovered
              ? { y: hoverLiftY, scale: hoverScale }
              : { y: 0, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className={cn('relative h-full w-full', className)}
        >
          {children}
        </motion.div>
      </div>
    </Card3DContext.Provider>
  );
}

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

export function CardBody({ children, className }: CardBodyProps) {
  return (
    <div
      style={{ transformStyle: 'preserve-3d' }}
      className={cn('relative h-full w-full', className)}
    >
      {children}
    </div>
  );
}

export interface CardItemProps {
  children: React.ReactNode;
  className?: string;
  translateZ?: number;
  translateYHover?: number;
  translateXHover?: number;
  scaleHover?: number;
  as?: 'div' | 'span';
}

export function CardItem({
  children,
  className,
  translateZ = 0,
  translateYHover = 0,
  translateXHover = 0,
  scaleHover = 1,
  as = 'div',
}: CardItemProps) {
  const { isHovered, tiltEnabled, reducedMotion } = use3DCard();

  const tz = tiltEnabled && isHovered ? translateZ : 0;
  const tx = !reducedMotion && isHovered ? translateXHover : 0;
  const ty = !reducedMotion && isHovered ? translateYHover : 0;
  const sc = !reducedMotion && isHovered ? scaleHover : 1;

  const Component = as;

  return (
    <Component
      style={{
        transform: `translate3d(${tx}px, ${ty}px, ${tz}px) scale(${sc})`,
        transformStyle: 'preserve-3d',
        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={cn(className)}
    >
      {children}
    </Component>
  );
}
