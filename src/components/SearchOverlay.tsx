import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Plus, Search, X } from 'lucide-react';
import type { Category, Product, RestaurantSettings } from '../types';
import { formatMoney } from '../lib/api';
import { DishVisual } from './DishVisual';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  categories: Category[];
  settings: RestaurantSettings;
  onSelectDish: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
  onSelectCategory: (categoryId: string) => void;
}

const POPULAR_TERMS = ['Duck', 'Xiaolongbao', 'Noodles', 'Crab', 'Vegetarian', 'Dragon Well', 'Tofu', 'Wagyu'];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  open,
  onClose,
  products,
  categories,
  settings,
  onSelectDish,
  onQuickAdd,
  onSelectCategory,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return products.filter((p) => p.featured || p.dietaryTags.includes('Popular')).slice(0, 6);
    }
    return products
      .filter((p) => {
        const hay = `${p.name} ${p.chineseName} ${p.description} ${p.ingredients.join(' ')} ${p.dietaryTags.join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [query, products]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 sm:pt-20 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search menu"
        >
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[82vh] overflow-y-auto rounded-[36px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 sm:p-8 text-[var(--ink-primary)] shadow-2xl"
          >
            {/* Capsule Search Input */}
            <div className="flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3">
              <Search className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search handmade dumplings, broths, tea pairings, or ingredients..."
                className="flex-1 bg-transparent text-sm sm:text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-on-primary)] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Popular search capsules */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[var(--ink-muted)] mr-1">Popular:</span>
              {POPULAR_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* Category shortcuts */}
            <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
              {categories.slice(0, 7).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-tint)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-sc text-[11px] text-[var(--accent-primary)]">
                    {cat.chineseName.slice(0, 2)}
                  </span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="mt-7 border-t border-[var(--border-hairline)] pt-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  {query.trim() ? `${results.length} matching dishes` : 'Suggested from the kitchen'}
                </p>
                {results.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('all');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] cursor-pointer hover:underline underline-offset-4"
                  >
                    <span>View full menu</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {results.length === 0 ? (
                <div className="rounded-[28px] bg-[var(--bg-surface)] py-12 text-center">
                  <p className="font-display text-2xl">No dishes matched “{query}”</p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    Try searching by ingredient such as duck, crab, sesame, mushroom, or tea.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {results.map((dish, idx) => (
                    <div
                      key={dish.id}
                      className="group flex items-center gap-4 rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 transition-all hover:border-[var(--border-strong)] hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDish(dish);
                          onClose();
                        }}
                        className="shrink-0 cursor-pointer"
                      >
                        <DishVisual
                          dish={dish}
                          aspectClass="h-20 w-20"
                          shape={idx % 2 === 0 ? 'circle' : 'leaf'}
                          showSeal={false}
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectDish(dish);
                            onClose();
                          }}
                          className="block truncate text-left font-display text-lg font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)] cursor-pointer w-full"
                        >
                          {dish.name}
                        </button>
                        <p className="text-[11px] text-[var(--ink-muted)] truncate">
                          <span className="font-sc">{dish.chineseName}</span>
                          <span className="mx-1.5">·</span>
                          <span className="font-mono-tabular font-medium text-[var(--ink-primary)]">
                            {formatMoney(dish.price, settings.currencySymbol)}
                          </span>
                        </p>
                      </div>

                      {dish.available && (
                        <button
                          type="button"
                          onClick={() => onQuickAdd(dish)}
                          aria-label={`Quick add ${dish.name}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] transition-transform hover:scale-105 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
