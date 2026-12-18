import React, { useState } from 'react';
import type { Product } from '../types';

export type VisualShape = 'rounded' | 'circle' | 'leaf' | 'leaf-alt' | 'flat';

interface DishVisualProps {
  dish: Pick<Product, 'name' | 'chineseName' | 'imageUrl' | 'accentHue'>;
  className?: string;
  aspectClass?: string;
  shape?: VisualShape;
  showSeal?: boolean;
}

const SHAPE_CLASSES: Record<VisualShape, string> = {
  rounded: 'rounded-[24px]',
  circle: 'rounded-full',
  leaf: 'rounded-[40px_14px_40px_14px]',
  'leaf-alt': 'rounded-[14px_40px_14px_40px]',
  flat: 'rounded-[14px]',
};

/**
 * Resilient culinary visual component with sculptural shape masking.
 * Displays bespoke photography when available; falls back seamlessly to an
 * editorial ceramic plate & typographic composition if no image is assigned
 * or if loading fails.
 */
export const DishVisual: React.FC<DishVisualProps> = ({
  dish,
  className = '',
  aspectClass = 'aspect-[4/3]',
  shape = 'rounded',
  showSeal = true,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(dish.imageUrl && !imgFailed);
  const radiusClass = SHAPE_CLASSES[shape];

  if (showPhoto) {
    return (
      <div className={`relative overflow-hidden bg-[var(--bg-surface)] ${radiusClass} ${aspectClass} ${className}`}>
        <img
          src={dish.imageUrl}
          alt={dish.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
          loading="lazy"
        />
      </div>
    );
  }

  const hue = dish.accentHue || '#3A5A4B';
  const sealGlyph = dish.chineseName ? dish.chineseName.slice(0, 2) : dish.name.slice(0, 2).toUpperCase();

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${radiusClass} ${aspectClass} ${className}`}
      style={{
        background: `radial-gradient(circle at 32% 28%, color-mix(in srgb, ${hue} 26%, var(--bg-elevated)) 0%, var(--bg-surface) 64%, color-mix(in srgb, ${hue} 16%, var(--bg-canvas)) 100%)`,
      }}
    >
      <svg
        viewBox="0 0 240 180"
        aria-hidden="true"
        className="h-full w-full opacity-85 transition-transform duration-700 ease-out group-hover:scale-105"
      >
        <circle cx="120" cy="90" r="66" fill="none" stroke={hue} strokeOpacity="0.24" strokeWidth="1" />
        <circle cx="120" cy="90" r="52" fill={hue} fillOpacity="0.06" stroke={hue} strokeOpacity="0.18" strokeWidth="0.75" />
        <circle cx="120" cy="90" r="38" fill="none" stroke={hue} strokeOpacity="0.16" strokeWidth="0.8" />
        <circle cx="120" cy="24" r="2.5" fill={hue} fillOpacity="0.32" />
        <circle cx="120" cy="156" r="2.5" fill={hue} fillOpacity="0.32" />
      </svg>

      {showSeal && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
          <span
            className="font-sc text-2xl tracking-[0.22em] md:text-3xl"
            style={{ color: hue }}
          >
            {sealGlyph}
          </span>
          <span className="mt-1 max-w-[16ch] text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
            Kitchen Plate
          </span>
        </div>
      )}
    </div>
  );
};
