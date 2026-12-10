import { gsap } from 'gsap';
import * as React from 'react';
import { cn } from '@/utils/cn';

export interface CrowdCanvasPalette {
  /** Replaces dark line art / silhouettes (e.g. muted antique gold or warm ivory) */
  inkColor: string;
  /** Replaces light fills (e.g. deep forest green / muted sage) */
  fillColor: string;
  /** Optional subtle warmth/sage tint for depth-layered characters */
  depthFillColor?: string;
}

export interface CrowdCanvasProps {
  src: string;
  rows?: number;
  cols?: number;
  className?: string;
  palette?: CrowdCanvasPalette;
  paused?: boolean;
  reducedMotion?: boolean;
  interactive?: boolean;
  speedScale?: number;
  maxPeeps?: number;
  onLoadError?: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [180, 154, 98];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Recolors a monochrome black-ink / white-fill sprite sheet into the brand palette
 * while preserving original alpha antialiasing cleanly (no CSS filter muddiness).
 */
function recolorSpriteSheet(
  img: HTMLImageElement,
  inkHex: string,
  fillHex: string
): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = img.naturalWidth;
  offscreen.height = img.naturalHeight;
  const octx = offscreen.getContext('2d');
  if (!octx) return offscreen;

  octx.drawImage(img, 0, 0);
  const imageData = octx.getImageData(0, 0, offscreen.width, offscreen.height);
  const data = imageData.data;

  const [inkR, inkG, inkB] = hexToRgb(inkHex);
  const [fillR, fillG, fillB] = hexToRgb(fillHex);

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) continue;

    // 0 = pure black ink, 1 = pure white fill
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    data[i] = Math.round(inkR + (fillR - inkR) * lum);
    data[i + 1] = Math.round(inkG + (fillG - inkG) * lum);
    data[i + 2] = Math.round(inkB + (fillB - inkB) * lum);
  }

  octx.putImageData(imageData, 0, 0);
  return offscreen;
}

/**
 * Animated HTML5 Canvas Crowd adapted from the 21st.dev Skiper39 / CrowdCanvas component.
 * Uses GSAP timelines for natural alternating walk cycles, sprite sheet depth sorting,
 * restrained pointer proximity feedback, viewport pause support, and reduced-motion static mode.
 */
export function CrowdCanvas({
  src,
  rows = 15,
  cols = 7,
  className,
  palette,
  paused = false,
  reducedMotion = false,
  interactive = true,
  speedScale = 0.72,
  maxPeeps = 26,
  onLoadError,
}: CrowdCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pausedRef = React.useRef(paused || reducedMotion);
  const reducedMotionRef = React.useRef(reducedMotion);
  const interactiveRef = React.useRef(interactive);
  const speedScaleRef = React.useRef(speedScale);
  const maxPeepsRef = React.useRef(maxPeeps);
  const syncPauseRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    pausedRef.current = paused || reducedMotion;
    reducedMotionRef.current = reducedMotion;
    interactiveRef.current = interactive;
    speedScaleRef.current = speedScale;
    maxPeepsRef.current = maxPeeps;
    syncPauseRef.current?.();
  }, [paused, reducedMotion, interactive, speedScale, maxPeeps]);

  const inkColor = palette?.inkColor;
  const fillColor = palette?.fillColor;
  const depthFillColor = palette?.depthFillColor;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let tickerAttached = false;

    const randomRange = (min: number, max: number) => min + Math.random() * (max - min);
    const randomIndex = <T,>(array: T[]) => (randomRange(0, array.length) | 0);
    const removeFromArray = <T,>(array: T[], i: number) => array.splice(i, 1)[0];
    const removeItemFromArray = <T,>(array: T[], item: T) => {
      const idx = array.indexOf(item);
      if (idx !== -1) removeFromArray(array, idx);
    };
    const removeRandomFromArray = <T,>(array: T[]) => removeFromArray(array, randomIndex(array));

    type Peep = {
      source: CanvasImageSource;
      rect: [number, number, number, number];
      drawWidth: number;
      drawHeight: number;
      x: number;
      y: number;
      anchorY: number;
      depthAlpha: number;
      scaleX: number;
      walk: gsap.core.Timeline | null;
      nudgeX: number;
      nudgeY: number;
      setScale: (factor: number) => void;
      render: (
        ctx: CanvasRenderingContext2D,
        pointerX: number,
        pointerActive: boolean
      ) => void;
    };

    const stage = { width: 0, height: 0 };
    const pointer = { x: 0, smoothX: 0, active: false, strength: 0 };

    const allPeeps: Peep[] = [];
    const availablePeeps: Peep[] = [];
    const crowd: Peep[] = [];
    let drawSource: CanvasImageSource | null = null;
    let altDrawSource: CanvasImageSource | null = null;
    let spriteCellHeight = 1;

    const resetPeep = ({ stage: st, peep }: { stage: typeof stage; peep: Peep }) => {
      const direction = Math.random() > 0.5 ? 1 : -1;
      const depthNorm = gsap.parseEase('power2.in')(Math.random());
      const depthSpread = Math.min(34, Math.max(12, st.height * 0.16));
      const offsetY = -depthSpread * depthNorm;
      const startY = st.height - peep.drawHeight + offsetY + 4;

      let startX: number;
      let endX: number;

      if (direction === 1) {
        startX = -peep.drawWidth;
        endX = st.width + peep.drawWidth * 0.2;
        peep.scaleX = 1;
      } else {
        startX = st.width + peep.drawWidth;
        endX = -peep.drawWidth * 1.2;
        peep.scaleX = -1;
      }

      peep.x = startX;
      peep.y = startY;
      peep.anchorY = startY;
      // Further-back characters subtly soften in opacity for refined depth
      peep.depthAlpha = 0.58 + (1 - depthNorm) * 0.36;
      peep.source = depthNorm > 0.55 && altDrawSource ? altDrawSource : drawSource || peep.source;

      return { startX, startY, endX };
    };

    const normalWalk = ({
      peep,
      props,
    }: {
      peep: Peep;
      props: { startX: number; startY: number; endX: number };
    }) => {
      const { startY, endX } = props;
      const xDuration = 11;
      const yDuration = 0.28;
      const bobHeight = Math.max(3, Math.min(6, peep.drawHeight * 0.03));

      const tl = gsap.timeline({ paused: pausedRef.current });
      tl.timeScale(randomRange(0.55, 1.35) * speedScaleRef.current);
      tl.to(
        peep,
        {
          duration: xDuration,
          x: endX,
          ease: 'none',
        },
        0
      );
      tl.to(
        peep,
        {
          duration: yDuration,
          repeat: Math.floor(xDuration / yDuration),
          yoyo: true,
          y: startY - bobHeight,
          ease: 'sine.inOut',
        },
        0
      );

      return tl;
    };

    const createPeep = (
      source: CanvasImageSource,
      rect: [number, number, number, number]
    ): Peep => {
      const peep: Peep = {
        source,
        rect,
        drawWidth: rect[2],
        drawHeight: rect[3],
        x: 0,
        y: 0,
        anchorY: 0,
        depthAlpha: 0.9,
        scaleX: 1,
        walk: null,
        nudgeX: 0,
        nudgeY: 0,
        setScale: (factor: number) => {
          peep.drawWidth = peep.rect[2] * factor;
          peep.drawHeight = peep.rect[3] * factor;
        },
        render: (context, pointerX, pointerActive) => {
          let targetNudgeX = 0;
          let targetNudgeY = 0;

          if (pointerActive && interactiveRef.current && !reducedMotionRef.current) {
            const centerX = peep.x;
            const dx = centerX - pointerX;
            const radius = 145;
            if (Math.abs(dx) < radius) {
              const falloff = 1 - Math.abs(dx) / radius;
              const smoothFalloff = falloff * falloff;
              targetNudgeX = (dx >= 0 ? 1 : -1) * smoothFalloff * 9;
              targetNudgeY = -smoothFalloff * 4;
            }
          }

          // Smooth damping prevents jumps during fast cursor sweeps
          peep.nudgeX += (targetNudgeX - peep.nudgeX) * 0.1;
          peep.nudgeY += (targetNudgeY - peep.nudgeY) * 0.1;

          context.save();
          context.globalAlpha = peep.depthAlpha;
          context.translate(peep.x + peep.nudgeX, peep.y + peep.nudgeY);
          context.scale(peep.scaleX, 1);
          context.drawImage(
            peep.source,
            peep.rect[0],
            peep.rect[1],
            peep.rect[2],
            peep.rect[3],
            -peep.drawWidth * 0.5,
            0,
            peep.drawWidth,
            peep.drawHeight
          );
          context.restore();
        },
      };
      return peep;
    };

    const addPeepToCrowd = (staticSlot?: { index: number; total: number }) => {
      if (!availablePeeps.length) return null;
      const peep = removeRandomFromArray(availablePeeps);
      const scaleFactor = Math.min(1, Math.max(0.32, (stage.height * 0.84) / spriteCellHeight));
      peep.setScale(scaleFactor);

      const props = resetPeep({ peep, stage });

      if (reducedMotionRef.current || staticSlot) {
        // Static reduced-motion arrangement: deterministic horizontal spacing, no GSAP timeline
        const slotIndex = staticSlot?.index ?? crowd.length;
        const slotTotal = Math.max(1, staticSlot?.total ?? 10);
        peep.x = ((slotIndex + 0.5) / slotTotal) * stage.width;
        peep.walk = null;
      } else {
        const walk = normalWalk({
          peep,
          props,
        }).eventCallback('onComplete', () => {
          if (disposed) return;
          removeItemFromArray(crowd, peep);
          availablePeeps.push(peep);
          addPeepToCrowd();
        });

        peep.walk = walk;
        if (pausedRef.current) {
          walk.pause();
        }
      }
      crowd.push(peep);
      crowd.sort((a, b) => a.anchorY - b.anchorY);
      return peep;
    };

    const renderFrame = () => {
      if (disposed || !canvas) return;
      if (pointer.active) {
        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.12;
        pointer.strength += (1 - pointer.strength) * 0.12;
      } else {
        pointer.strength += (0 - pointer.strength) * 0.08;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      const pointerEffectActive = pointer.strength > 0.02;
      for (let i = 0; i < crowd.length; i++) {
        crowd[i].render(ctx, pointer.smoothX, pointerEffectActive);
      }

      ctx.restore();
    };

    const syncPlayState = () => {
      const shouldPause = pausedRef.current || document.visibilityState === 'hidden';
      crowd.forEach((peep) => {
        if (!peep.walk) return;
        if (shouldPause) peep.walk.pause();
        else peep.walk.resume();
      });

      if (shouldPause) {
        if (tickerAttached) {
          gsap.ticker.remove(renderFrame);
          tickerAttached = false;
        }
        // Paint once for reduced-motion / pause rest frame
        renderFrame();
      } else if (!tickerAttached && allPeeps.length > 0) {
        gsap.ticker.add(renderFrame);
        tickerAttached = true;
      }
    };
    syncPauseRef.current = syncPlayState;

    const initCrowd = () => {
      const responsiveDensity = Math.max(maxPeepsRef.current, Math.round(stage.width / 56));
      const limit = Math.min(availablePeeps.length, responsiveDensity);
      const isStatic = reducedMotionRef.current;
      for (let i = 0; i < limit; i++) {
        const peep = addPeepToCrowd(isStatic ? { index: i, total: limit } : undefined);
        if (peep?.walk && !isStatic) {
          // Distribute initial positions evenly across the full strip width with gentle jitter
          const slotProgress = (i + 0.15 + Math.random() * 0.7) / limit;
          peep.walk.progress(Math.min(0.98, Math.max(0.02, slotProgress)));
        }
      }
    };

    const resize = () => {
      if (disposed || !canvas) return;
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (nextWidth === 0 || nextHeight === 0) return;
      if (nextWidth === stage.width && nextHeight === stage.height && crowd.length > 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stage.width = nextWidth;
      stage.height = nextHeight;
      canvas.width = Math.round(nextWidth * dpr);
      canvas.height = Math.round(nextHeight * dpr);

      crowd.forEach((peep) => {
        peep.walk?.kill();
      });
      crowd.length = 0;
      availablePeeps.length = 0;
      availablePeeps.push(...allPeeps);

      initCrowd();
      syncPlayState();
      renderFrame();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !interactiveRef.current || reducedMotionRef.current) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      if (!pointer.active) {
        pointer.smoothX = pointer.x;
      }
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibilityChange = () => {
      syncPlayState();
    };

    const img = document.createElement('img');
    img.onload = () => {
      if (disposed) return;

      drawSource =
        inkColor && fillColor ? recolorSpriteSheet(img, inkColor, fillColor) : img;
      altDrawSource =
        inkColor && depthFillColor ? recolorSpriteSheet(img, inkColor, depthFillColor) : null;

      const { naturalWidth: width, naturalHeight: height } = img;
      const total = rows * cols;
      const rectWidth = width / rows;
      const rectHeight = height / cols;
      spriteCellHeight = rectHeight;

      for (let i = 0; i < total; i++) {
        allPeeps.push(
          createPeep(drawSource, [
            (i % rows) * rectWidth,
            ((i / rows) | 0) * rectHeight,
            rectWidth,
            rectHeight,
          ])
        );
      }

      resize();
    };

    img.onerror = () => {
      onLoadError?.();
    };
    img.src = src;

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);
    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      disposed = true;
      syncPauseRef.current = null;
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (tickerAttached) {
        gsap.ticker.remove(renderFrame);
        tickerAttached = false;
      }
      crowd.forEach((peep) => {
        peep.walk?.kill();
      });
    };
  }, [src, rows, cols, inkColor, fillColor, depthFillColor, onLoadError]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('block h-full w-full pointer-events-auto', className)}
    />
  );
}
