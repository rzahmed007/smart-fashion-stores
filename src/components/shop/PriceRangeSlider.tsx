import { useEffect, useState } from 'react';
import { formatPrice } from '@/utils/format';

interface PriceRangeSliderProps {
  min: number;
  max: number;
  valueMin: number;
  valueMax: number;
  step?: number;
  onChange: (nextMin: number, nextMax: number) => void;
}

/**
 * Accessible dual-handle price range slider styled in Smart Fashion heritage tones.
 * Uses native dual range inputs layered over a precision filled track for mouse, keyboard, and touch support.
 */
export function PriceRangeSlider({
  min,
  max,
  valueMin,
  valueMax,
  step = 250,
  onChange,
}: PriceRangeSliderProps) {
  const [draftMin, setDraftMin] = useState(valueMin);
  const [draftMax, setDraftMax] = useState(valueMax);

  useEffect(() => {
    queueMicrotask(() => {
      setDraftMin(valueMin);
      setDraftMax(valueMax);
    });
  }, [valueMin, valueMax]);

  const span = Math.max(1, max - min);
  const leftPercent = Math.max(0, Math.min(100, ((draftMin - min) / span) * 100));
  const rightPercent = Math.max(0, Math.min(100, ((draftMax - min) / span) * 100));

  const commitRange = (nextMin: number, nextMax: number) => {
    onChange(nextMin, nextMax);
  };

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between text-xs font-sans text-ink">
        <span className="px-2 py-1 rounded-[3px] bg-ivory border border-border tabular-nums font-medium">
          {formatPrice(draftMin)}
        </span>
        <span className="text-ink-secondary text-[11px] uppercase tracking-[0.12em]">to</span>
        <span className="px-2 py-1 rounded-[3px] bg-ivory border border-border tabular-nums font-medium">
          {formatPrice(draftMax)}
        </span>
      </div>

      {/* Layered interactive track & thumbs (inset horizontally so circular thumbs are never clipped) */}
      <div className="mx-2 relative h-6 flex items-center select-none">
        <div className="relative h-[3px] w-full rounded-full bg-[#E5E3D5]">
          <div
            className="absolute top-0 h-full rounded-full bg-brand-green transition-[left,width] duration-75"
            style={{
              left: `${leftPercent}%`,
              width: `${Math.max(0, rightPercent - leftPercent)}%`,
            }}
          />
        </div>

        {/* Visual Thumb Markers synced with input percentages */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white border-2 border-brand-green shadow-sm"
          style={{ left: `${leftPercent}%` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white border-2 border-brand-green shadow-sm"
          style={{ left: `${rightPercent}%` }}
        />

        {/* Lower Bound Input */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draftMin}
          aria-label="Minimum price in INR"
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), draftMax - step);
            setDraftMin(val);
            commitRange(val, draftMax);
          }}
          className="sfs-dual-range absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none z-10 cursor-pointer"
        />

        {/* Upper Bound Input */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draftMax}
          aria-label="Maximum price in INR"
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), draftMin + step);
            setDraftMax(val);
            commitRange(draftMin, val);
          }}
          className="sfs-dual-range absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none z-20 cursor-pointer"
        />
      </div>
    </div>
  );
}
