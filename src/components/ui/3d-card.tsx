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
  disabled?: boolean;
}

/**
 * 21st.dev-inspired 3D perspective container tuned for luxury fashion cards.
 * Uses PointerEvents (ignoring touch) so hybrid touch/mouse laptops keep full 3D tilt,
 * and drives rotateX/rotateY + parallax MotionValues via springs with zero mousemove re-renders.
 */
export function CardContainer({
  children,
  className,
  containerClassName,
  maxTilt = 9,
  disabled = false,
}: CardContainerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = React.useState(false);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const tiltEnabled = !disabled && !reducedMotion;

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const pointerPxX = useMotionValue(0);
  const pointerPxY = useMotionValue(0);

  const springConfig = { stiffness: 240, damping: 20, mass: 0.65 };
  const smoothX = useSpring(normX, springConfig);
  const smoothY = useSpring(normY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !tiltEnabled) return;
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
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

  const contextValue = React.useMemo<Card3DContextValue>(
    () => ({
      isHovered,
      tiltEnabled,
      reducedMotion,
      smoothX,
      smoothY,
      pointerPxX,
      pointerPxY,
    }),
    [isHovered, tiltEnabled, reducedMotion, smoothX, smoothY, pointerPxX, pointerPxY]
  );

  return (
    <Card3DContext.Provider value={contextValue}>
      <div
        className={cn('h-full w-full', containerClassName)}
        style={{ perspective: '820px' }}
      >
        <motion.div
          ref={containerRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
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
              ? { y: -8, scale: 1.02 }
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
