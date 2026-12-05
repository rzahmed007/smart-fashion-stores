import * as React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface Card3DContextValue {
  isHovered: boolean;
  tiltEnabled: boolean;
}

const Card3DContext = React.createContext<Card3DContextValue>({
  isHovered: false,
  tiltEnabled: false,
});

export function use3DCard() {
  return React.useContext(Card3DContext);
}

export interface CardContainerProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  maxTilt?: number;
  disabled?: boolean;
}

/**
 * 3D perspective container inspired by 21st.dev 3d-card.
 * Tracks pointer position via MotionValues + springs (zero React re-renders on mousemove)
 * and disables 3D tilt automatically on touch devices and reduced-motion preferences.
 */
export function CardContainer({
  children,
  className,
  containerClassName,
  maxTilt = 5.5,
  disabled = false,
}: CardContainerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = React.useState(false);

  const isFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const tiltEnabled = !disabled && isFinePointer && !reducedMotion;

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.7 };
  const smoothX = useSpring(normX, springConfig);
  const smoothY = useSpring(normY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tiltEnabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    normX.set(x);
    normY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    normX.set(0);
    normY.set(0);
  };

  const contextValue = React.useMemo(
    () => ({ isHovered, tiltEnabled }),
    [isHovered, tiltEnabled]
  );

  return (
    <Card3DContext.Provider value={contextValue}>
      <div
        className={cn('h-full w-full', containerClassName)}
        style={{ perspective: '1100px' }}
      >
        <motion.div
          ref={containerRef}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={
            tiltEnabled
              ? {
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                }
              : undefined
          }
          animate={
            !reducedMotion && isHovered
              ? { y: -4 }
              : { y: 0 }
          }
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={cn('relative h-full w-full transition-shadow duration-300', className)}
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
      className={cn('h-full w-full', className)}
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
  as?: 'div' | 'span';
}

export function CardItem({
  children,
  className,
  translateZ = 0,
  translateYHover = 0,
  translateXHover = 0,
  as = 'div',
}: CardItemProps) {
  const { isHovered, tiltEnabled } = use3DCard();

  const tz = tiltEnabled && isHovered ? translateZ : 0;
  const tx = isHovered ? translateXHover : 0;
  const ty = isHovered ? translateYHover : 0;

  const Component = as;

  return (
    <Component
      style={{
        transform: `translate3d(${tx}px, ${ty}px, ${tz}px)`,
        transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={cn(className)}
    >
      {children}
    </Component>
  );
}
