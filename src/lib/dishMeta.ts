import type { Product } from '../types';

export interface DishEnrichment {
  rating: number;
  reviewCount: number;
  technique: string;
  flavorProfile: string[];
  originalPrice?: number;
  discountPct?: number;
  isVeg: boolean;
  popularityLabel?: string;
}

const META_BY_ID: Record<string, Partial<DishEnrichment>> = {
  'dish-tea-duck': {
    rating: 4.9,
    reviewCount: 312,
    technique: '48-Hour Air-Dry & Camphor Smoke',
    flavorProfile: ['Floral', 'Mahogany Crisp', 'Smoked Plum'],
    originalPrice: 64,
    discountPct: 15,
    popularityLabel: 'House Icon',
  },
  'dish-crab-xlb': {
    rating: 4.9,
    reviewCount: 428,
    technique: '18-Pleat Cedar Steam',
    flavorProfile: ['Silky Broth', 'Sweet Crab', 'Young Ginger'],
    popularityLabel: 'Most Ordered',
  },
  'dish-silk-noodles': {
    rating: 4.8,
    reviewCount: 289,
    technique: 'Hand-Pulled Every 2 Hours',
    flavorProfile: ['Toasted Sesame', 'Black Vinegar', 'Crisp Shallot'],
    originalPrice: 26,
    discountPct: 15,
    popularityLabel: 'Guest Favorite',
  },
  'dish-lotus-broth': {
    rating: 4.9,
    reviewCount: 164,
    technique: '10-Hour Clay Double-Boil',
    flavorProfile: ['Crystal Clear', 'Sweet Lotus', 'White Pepper'],
    popularityLabel: 'Seasonal',
  },
  'dish-wagyu-pepper': {
    rating: 4.9,
    reviewCount: 141,
    technique: 'Binchotan High-Flame Sear',
    flavorProfile: ['Cracked Kampot', 'Rich Umami', 'Aged Vinegar'],
    originalPrice: 78,
    discountPct: 13,
    popularityLabel: 'Chef Choice',
  },
  'dish-braised-shortrib': {
    rating: 4.8,
    reviewCount: 196,
    technique: '36-Hour Shaoxing Braise',
    flavorProfile: ['Velvet Lacquer', 'Cassia Bark', 'Rock Sugar'],
    popularityLabel: 'Popular',
  },
  'dish-black-cod': {
    rating: 4.9,
    reviewCount: 173,
    technique: 'White Miso Hearth Roast',
    flavorProfile: ['Osmanthus Honey', 'Caramelized', 'Yuzu'],
    popularityLabel: 'Signature',
  },
  'dish-mapo-tofu': {
    rating: 4.8,
    reviewCount: 254,
    technique: 'Stoneware Clay Simmer',
    flavorProfile: ['3-Year Doubanjiang', 'Numbing Heat', 'Silken Tofu'],
    popularityLabel: 'Plant Hero',
  },
};

export function getDishMeta(dish: Product): DishEnrichment {
  const custom = META_BY_ID[dish.id];
  const isVeg = dish.dietaryTags.includes('Vegetarian') || dish.dietaryTags.includes('Vegan');
  // Deterministic fallback rating based on salesCount
  const fallbackRating = Number((4.6 + ((dish.salesCount % 4) * 0.1)).toFixed(1));
  const fallbackReviews = Math.max(24, Math.round(dish.salesCount * 0.85));

  return {
    rating: custom?.rating ?? fallbackRating,
    reviewCount: custom?.reviewCount ?? fallbackReviews,
    technique: custom?.technique ?? 'Wok-Crafted to Order',
    flavorProfile: custom?.flavorProfile ?? dish.ingredients.slice(0, 3),
    originalPrice: custom?.originalPrice ?? dish.compareAtPrice,
    discountPct:
      custom?.discountPct ??
      (dish.compareAtPrice && dish.compareAtPrice > dish.price
        ? Math.round(((dish.compareAtPrice - dish.price) / dish.compareAtPrice) * 100)
        : undefined),
    isVeg,
    popularityLabel:
      custom?.popularityLabel ??
      (dish.dietaryTags.includes('Chef Special')
        ? 'Chef Pick'
        : dish.dietaryTags.includes('Popular')
        ? 'Popular'
        : undefined),
  };
}
