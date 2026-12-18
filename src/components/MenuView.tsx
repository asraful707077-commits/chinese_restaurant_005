import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';
import type { Category, DietaryTag, Product, RestaurantSettings } from '../types';
import { CompactMenuCard, EditorialFeaturedCard, SignatureFoodCard } from './cards/CardSystem';

interface MenuViewProps {
  settings: RestaurantSettings;
  categories: Category[];
  products: Product[];
  initialCategoryId?: string;
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onSelectDish: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
}

const DIETARY_FILTERS: DietaryTag[] = ['Signature', 'Popular', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Seasonal'];

export const MenuView: React.FC<MenuViewProps> = ({
  settings,
  categories,
  products,
  initialCategoryId,
  favoriteIds,
  onToggleFavorite,
  onSelectDish,
  onQuickAdd,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>(initialCategoryId || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryTag | null>(null);
  const [maxSpice, setMaxSpice] = useState<number>(3);
  const [viewMode, setViewMode] = useState<'showcase' | 'compact'>('showcase');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory !== 'all' && p.categoryId !== activeCategory) return false;
      if (dietaryFilter && !p.dietaryTags.includes(dietaryFilter)) return false;
      if (p.spiceLevel > maxSpice) return false;
      if (q) {
        const hay = `${p.name} ${p.chineseName} ${p.description} ${p.ingredients.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, activeCategory, searchQuery, dietaryFilter, maxSpice]);

  const activeCategoryObj = categories.find((c) => c.id === activeCategory);
  const spotlightDish =
    viewMode === 'showcase' && activeCategory === 'all' && !searchQuery && !dietaryFilter
      ? filteredProducts.find((p) => p.featured)
      : null;
  const gridProducts = spotlightDish
    ? filteredProducts.filter((p) => p.id !== spotlightDish.id)
    : filteredProducts;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-28 sm:px-8 lg:px-12 lg:pt-32">
      {/* Header */}
      <div className="flex flex-col gap-6 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[var(--bg-surface)] px-4 py-1 text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
            {activeCategoryObj ? activeCategoryObj.chineseName : '十二章 · Complete Repertoire'}
          </span>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,4vw,3.9rem)] leading-[1.04] font-normal text-[var(--ink-primary)]">
            {activeCategoryObj ? activeCategoryObj.name : 'Seasonal Menu'}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-[1.7] text-[var(--ink-secondary)]">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Discover signature dishes with flavor profiles, chef techniques, ratings, dietary guides, and quick-add controls.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-72 lg:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dish or ingredient..."
              className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2.5 pr-10 pl-11 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('showcase')}
              aria-label="Editorial card view"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
                viewMode === 'showcase'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              aria-label="Compact list view"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Compact</span>
            </button>
          </div>
        </div>
      </div>

      {/* Circular Category Medallion Strip */}
      <div className="flex items-center gap-3 overflow-x-auto pb-4">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
            activeCategory === 'all'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-sm'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
          }`}
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/20 font-mono-tabular text-[10px]">
            {products.length}
          </span>
          <span>All Dishes</span>
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`inline-flex items-center gap-2 rounded-full pl-2 pr-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-sm'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-sc text-[10px] ${
                  active ? 'bg-white/20' : 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                }`}
              >
                {cat.chineseName.slice(0, 1)}
              </span>
              <span>{cat.name}</span>
              <span className="font-mono-tabular text-[10px] opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--ink-muted)] mr-1">Dietary:</span>
          {DIETARY_FILTERS.map((tag) => {
            const active = dietaryFilter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setDietaryFilter(active ? null : tag)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <span className="mr-1">Heat:</span>
          {[0, 1, 2, 3].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setMaxSpice(lvl)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
                maxSpice === lvl
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border border-[var(--border-hairline)]'
              }`}
            >
              {lvl === 0 ? 'None' : lvl === 1 ? 'Mild' : lvl === 2 ? 'Medium' : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Spotlight Editorial Dish Card */}
      {spotlightDish && (
        <div className="mt-10">
          <EditorialFeaturedCard
            dish={spotlightDish}
            settings={settings}
            onSelect={onSelectDish}
            onQuickAdd={onQuickAdd}
          />
        </div>
      )}

      {/* Menu Cards */}
      {filteredProducts.length === 0 ? (
        <div className="mt-14 rounded-[36px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-16 text-center px-6">
          <p className="font-display text-2xl">No dishes match your filter.</p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
              setDietaryFilter(null);
              setMaxSpice(3);
            }}
            className="mt-5 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-medium text-[var(--accent-on-primary)] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'compact' ? (
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {gridProducts.map((dish) => (
            <CompactMenuCard
              key={dish.id}
              dish={dish}
              settings={settings}
              isFavorite={favoriteIds.includes(dish.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectDish}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {gridProducts.map((dish, idx) => (
            <SignatureFoodCard
              key={dish.id}
              dish={dish}
              settings={settings}
              shape={idx % 3 === 1 ? 'leaf' : idx % 3 === 2 ? 'rounded' : 'circle'}
              isFavorite={favoriteIds.includes(dish.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectDish}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
};
