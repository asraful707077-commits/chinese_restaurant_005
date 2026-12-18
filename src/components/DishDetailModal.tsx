import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Heart, Minus, Plus, X } from 'lucide-react';
import type { Product, RestaurantSettings } from '../types';
import { formatMoney } from '../lib/api';
import { DishVisual } from './DishVisual';

interface DishDetailModalProps {
  dish: Product | null;
  settings: RestaurantSettings;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onClose: () => void;
  onAddToCart: (
    dish: Product,
    quantity: number,
    selectedOptions: { group: string; label: string; priceDelta: number }[],
    note: string
  ) => void;
}

export const DishDetailModal: React.FC<DishDetailModalProps> = ({
  dish,
  settings,
  isFavorite,
  onToggleFavorite,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedMap, setSelectedMap] = useState<Record<string, { label: string; priceDelta: number }>>({});
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!dish) return;
    setQuantity(1);
    setNote('');
    const initial: Record<string, { label: string; priceDelta: number }> = {};
    for (const grp of dish.customizations) {
      if (grp.required && grp.options[0]) {
        initial[grp.name] = grp.options[0];
      }
    }
    setSelectedMap(initial);
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dish, onClose]);

  const optionDelta = Object.values(selectedMap).reduce((sum, opt) => sum + opt.priceDelta, 0);
  const lineTotal = dish ? (dish.price + optionDelta) * quantity : 0;

  const handleConfirm = () => {
    if (!dish) return;
    const selectedOptions = Object.entries(selectedMap).map(([group, val]) => ({
      group,
      label: val.label,
      priceDelta: val.priceDelta,
    }));
    onAddToCart(dish, quantity, selectedOptions, note.trim());
    onClose();
  };

  return (
    <AnimatePresence>
      {dish && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-[40px] bg-[var(--bg-canvas)] text-[var(--ink-primary)] border border-[var(--border-hairline)] p-4 sm:p-6 gap-6 md:grid-cols-12 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={dish.name}
          >
            {/* Soft rounded culinary visual column */}
            <div className="relative md:col-span-5">
              <DishVisual
                dish={dish}
                shape="rounded"
                aspectClass="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px]"
              />
            </div>

            {/* Content & Customization column */}
            <div className="flex flex-col justify-between p-2 sm:p-3 md:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-sc text-sm text-[var(--accent-primary)]">{dish.chineseName}</p>
                    <h2 className="mt-1 font-display text-3xl leading-tight font-medium text-[var(--ink-primary)]">
                      {dish.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(dish.id)}
                      aria-label="Toggle favorite"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--accent-primary)] cursor-pointer"
                    >
                      <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current text-[var(--accent-primary)]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close dish detail"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                  <span className="rounded-full bg-[var(--bg-surface)] px-3 py-1 font-mono-tabular text-sm font-semibold text-[var(--ink-primary)]">
                    {formatMoney(dish.price, settings.currencySymbol)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>~{dish.prepMinutes} min prep</span>
                  {dish.spiceLevel > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[var(--accent-primary)]">
                        {Array.from({ length: dish.spiceLevel }).map((_, i) => (
                          <Flame key={i} className="h-3.5 w-3.5" />
                        ))}
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-4 text-sm leading-[1.7] text-[var(--ink-secondary)]">{dish.description}</p>
                {dish.story && (
                  <p className="mt-3 font-display text-base italic text-[var(--ink-muted)]">{dish.story}</p>
                )}

                <div className="mt-5 rounded-[22px] bg-[var(--bg-surface)]/75 p-4">
                  <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                    Key Ingredients
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {dish.ingredients.join(' · ')}
                  </p>
                </div>

                {dish.customizations.length > 0 && (
                  <div className="mt-5 space-y-4">
                    {dish.customizations.map((grp) => (
                      <div key={grp.name}>
                        <p className="text-xs font-medium text-[var(--ink-primary)]">
                          {grp.name}
                          <span className="ml-2 text-[11px] font-normal text-[var(--ink-muted)]">
                            {grp.required ? 'Required' : 'Optional'}
                          </span>
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {grp.options.map((opt) => {
                            const selected = selectedMap[grp.name]?.label === opt.label;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => {
                                  setSelectedMap((prev) => {
                                    if (!grp.required && prev[grp.name]?.label === opt.label) {
                                      const copy = { ...prev };
                                      delete copy[grp.name];
                                      return copy;
                                    }
                                    return { ...prev, [grp.name]: opt };
                                  });
                                }}
                                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs transition-all cursor-pointer ${
                                  selected
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                                }`}
                              >
                                <span>{opt.label}</span>
                                {opt.priceDelta > 0 && (
                                  <span className="font-mono-tabular opacity-80">
                                    +{formatMoney(opt.priceDelta, settings.currencySymbol)}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5">
                  <label className="block text-xs font-medium text-[var(--ink-primary)]">
                    Dietary or kitchen note
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={200}
                    placeholder="Allergies, extra ginger threads, chili on side..."
                    className="mt-1.5 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 pt-4">
                <div className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center font-mono-tabular text-sm">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!dish.available}
                  onClick={handleConfirm}
                  className="flex-1 rounded-full bg-[var(--accent-primary)] px-6 py-3 text-sm font-medium text-[var(--accent-on-primary)] transition-all hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {dish.available
                    ? `Add to Bag · ${formatMoney(lineTotal, settings.currencySymbol)}`
                    : 'Currently Unavailable'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
