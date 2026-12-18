import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ChevronDown, Clock, MapPin, Minus, Phone, Star } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ASSETS } from '../lib/assets';
import type { BannerPromo, Category, CmsConfig, DesignSystemConfig, Product, RestaurantSettings } from '../types';
import { AtmosphereSelector } from './AtmosphereSelector';
import {
  EditorialFeaturedCard,
  ExperienceCard,
  PromotionalCard,
  SignatureFoodCard,
  TestimonialCard,
} from './cards/CardSystem';
import type { ActiveRoute } from './Navbar';

interface HomeViewProps {
  settings: RestaurantSettings;
  categories: Category[];
  products: Product[];
  activeBanner: BannerPromo | null;
  cms?: CmsConfig;
  design?: DesignSystemConfig;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onSelectDish: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
  onNavigate: (route: ActiveRoute, categoryId?: string) => void;
}

const TESTIMONIALS = [
  {
    quote:
      'Rarely does a dining room understand restraint this well. The tea-smoked duck arrived beneath camphor smoke just as evening light shifted to amber across the plaster wall.',
    author: 'Kenji Takahashi',
    role: 'Architecture Critic, Pacific Design Review',
    orderedDish: 'Jasmine Tea-Smoked Duck',
    date: 'Nov 2026',
    rating: 5,
  },
  {
    quote:
      'Eighteen pleats held cleanly until the last drop of crab roe broth. Morning Dragon Well turned an ordinary Sunday lunch into a ritual we now repeat every month.',
    author: 'Marguerite Delacroix',
    role: 'Managing Editor, Table & Vessel',
    orderedDish: 'Golden Crab Roe Xiaolongbao',
    date: 'Dec 2026',
    rating: 5,
  },
  {
    quote:
      'Our team ordered directly from the kitchen for a late client supper. Every dish arrived steaming, balanced, and unmistakably composed—not a single shortcut anywhere.',
    author: 'Samuel Okafor',
    role: 'Partner, Northpoint Ventures',
    orderedDish: 'Sesame & Black Vinegar Noodles',
    date: 'Dec 2026',
    rating: 5,
  },
];

const RADIAL_PILLARS = [
  {
    id: 'broth',
    title: '12-Hour Clay Broth',
    chinese: '清汤',
    detail: 'Clarified silently inside unglazed earthenware using winter lotus root, ginger, and mountain spring water.',
    pos: 'lg:col-start-1 lg:row-start-1',
  },
  {
    id: 'smoke',
    title: 'Jasmine & Camphor Smoke',
    chinese: '茶熏',
    detail: 'Forty-eight-hour air-dried duck breasts delicately lacquered over Fuzhou jasmine leaves and warm citrus bark.',
    pos: 'lg:col-start-3 lg:row-start-1',
  },
  {
    id: 'pleat',
    title: 'Eighteen Silk Pleats',
    chinese: '十八褶',
    detail: 'Each five-gram wheat wrapper is hand-rolled to order so rich crab roe broth lifts effortlessly from the steamer.',
    pos: 'lg:col-start-1 lg:row-start-2',
  },
  {
    id: 'tea',
    title: '78°C First Steep',
    chinese: '茗茶',
    detail: 'Pre-Qingming West Lake Dragon Well and roasted Wuyi oolongs paired directly with every savory chapter.',
    pos: 'lg:col-start-3 lg:row-start-2',
  },
];

const EXPERIENCES = [
  {
    title: 'Bamboo Courtyard',
    chineseLabel: '竹院',
    description: 'Tranquil glass-framed seating overlooking stone lanterns, misty water, and quiet bamboo shadows.',
    detail: '2–6 guests · Lunch & Dinner',
    imageUrl: ASSETS.diningRoom,
    ctaLabel: 'Reserve Courtyard',
    shape: 'rounded' as const,
    route: 'reserve' as ActiveRoute,
  },
  {
    title: 'Private Salon',
    chineseLabel: '雅室',
    description: 'Acoustic walnut sanctuary crafted for celebratory feasts, wine pairings, and executive dinners.',
    detail: '8–12 guests · Custom Tasting',
    imageUrl: ASSETS.heroTable,
    ctaLabel: 'Inquire & Book',
    shape: 'circle' as const,
    route: 'reserve' as ActiveRoute,
  },
  {
    title: 'Courtyard Takeaway & Delivery',
    chineseLabel: '外带',
    description: 'Thermal porcelain-inspired packaging engineered to preserve steam, lacquer crispness, and aroma.',
    detail: 'Free delivery over $85 · ~25 min',
    imageUrl: ASSETS.handNoodles,
    ctaLabel: 'Order Online',
    shape: 'leaf' as const,
    route: 'menu' as ActiveRoute,
  },
];

const PROMOS = [
  {
    title: 'First Online Table Courtesy',
    description: 'Enjoy handcrafted dim sum, noodles, or lacquered duck at home with our welcome savings.',
    discountBadge: '15%',
    discountSub: 'Off',
    code: 'SUYAN15',
    validity: 'Valid through March 2027',
    appliesTo: 'All menu chapters · Pickup & delivery',
    terms: 'Minimum order $40. Cannot be combined with tasting menus.',
  },
  {
    title: 'Evening Teahouse Supper',
    description: 'Pair any two signature mains with our single-mountain Dragon Well or smoked plum tonic.',
    discountBadge: '$12',
    discountSub: 'Credit',
    code: 'TEAHOUSE12',
    validity: 'Nightly after 5:00 PM',
    appliesTo: 'Chef’s Signature, Seafood & Beef',
    terms: 'Minimum order $85 before tax and delivery.',
  },
  {
    title: 'Seasonal Harvest Table',
    description: 'Host four or more guests at home and unlock twenty percent off our family-style selections.',
    discountBadge: '20%',
    discountSub: 'Off',
    code: 'HARVEST20',
    validity: 'Limited Seasonal Campaign',
    appliesTo: 'All 12 chapters including Desserts',
    terms: 'Minimum order $120. One redemption per guest profile.',
  },
];

const FAQS = [
  {
    q: 'How does the time-based atmosphere change the dining experience?',
    a: 'Our digital house shifts naturally across four curated palettes—Celadon Mist in the morning, Kiln & Apricot by afternoon, Oolong Dusk at evening, and Ink & Jade Nocturne at night—mirroring how sunlight moves through our courtyard room.',
  },
  {
    q: 'Do you accommodate vegetarian, vegan, and gluten-free guests?',
    a: 'Yes. Inspired by classical Suzhou monastic cooking, over a third of our menu is naturally plant-based and many broths, stir-fries, and heirloom rice dishes are crafted without gluten.',
  },
  {
    q: 'How far in advance should we reserve the Bamboo Courtyard or Private Salon?',
    a: 'We release tables 30 days ahead. Evening weekend seatings in the Bamboo Courtyard typically fill two weeks in advance; Private Salons accommodate 8 to 12 guests with bespoke tea pairings.',
  },
  {
    q: 'Is online ordering available for both delivery and courtyard pickup?',
    a: 'Yes. Place orders directly through the menu for pickup at our Jackson Square concierge desk or courier delivery within 4 miles.',
  },
];

const CAT_VISUAL_FALLBACKS = [
  ASSETS.heroTable,
  ASSETS.soupDumplings,
  ASSETS.handNoodles,
  ASSETS.teaDuck,
  ASSETS.diningRoom,
  ASSETS.chefPortrait,
];

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  categories,
  products,
  activeBanner,
  cms,
  design,
  favoriteIds,
  onToggleFavorite,
  onSelectDish,
  onQuickAdd,
  onNavigate,
}) => {
  const { meta } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeRadialId, setActiveRadialId] = useState<string>('broth');
  const [hoveredCatId, setHoveredCatId] = useState<string>(categories[0]?.id || '');

  const featured = products.filter((p) => p.featured).slice(0, 3);
  const editorialFlagship = products.find((p) => p.id === 'dish-tea-duck') || featured[0];
  const activeRadial = RADIAL_PILLARS.find((r) => r.id === activeRadialId) || RADIAL_PILLARS[0];
  const showRings = design ? design.decorativeRings : true;
  const activeTestimonials = cms?.testimonials?.filter((t) => t.visible) || TESTIMONIALS;
  const sectionVisible = (type: string) => {
    if (!cms?.homepageSections?.length) return true;
    const found = cms.homepageSections.find((s) => s.type === type);
    return found ? found.visible : true;
  };

  return (
    <div className="atmosphere-transition pb-20 sm:pb-0">
      {/* 1. CIRCULAR-FIRST HERO COMPOSITION */}
      <section className="relative min-h-[96vh] w-full overflow-hidden bg-[#121c1a]">
        <img
          src={ASSETS.heroTable}
          alt="Sù Yán contemporary Jiangnan dining table spread"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-38 scale-105"
        />
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background:
              'radial-gradient(circle at 68% 50%, rgba(18, 28, 26, 0.25) 0%, rgba(10, 17, 15, 0.88) 72%)',
          }}
        />

        <div className="relative z-10 mx-auto grid min-h-[96vh] max-w-[1440px] grid-cols-1 gap-12 px-5 pt-28 pb-14 sm:px-8 lg:grid-cols-12 lg:items-center lg:px-12 lg:pt-32">
          {/* Left Editorial Column */}
          <motion.div
            key={meta.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#f6f3ed] backdrop-blur-sm">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 font-sc text-[11px]">
                {meta.chineseLabel.slice(0, 1)}
              </span>
              <span>{meta.label} Edition · {settings.chineseName}</span>
            </div>

            <h1
              className="mt-6 font-display text-[clamp(2.6rem,5.2vw,4.7rem)] leading-[1.02] font-normal tracking-[-0.015em] text-[#f7f4ee]"
              style={{ textWrap: 'balance' }}
            >
              {meta.heroTitle}
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-[1.72] text-[#ede8de]/86 sm:text-base">
              {meta.heroSubtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('reserve')}
                className="inline-flex items-center gap-3 rounded-full bg-[#f6f3ed] pl-7 pr-2.5 py-2.5 text-sm font-semibold text-[#182723] transition-transform hover:scale-[1.02] hover:bg-white cursor-pointer shadow-xl"
              >
                <span>Reserve a Table</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#182723] text-[#f6f3ed]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/20 px-7 py-3.5 text-sm font-medium text-[#f6f3ed] backdrop-blur-sm hover:bg-white/15 cursor-pointer"
              >
                <span>Explore Menu</span>
              </button>
            </div>

            {/* Subtle circular proof row */}
            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-white/15 pt-5 text-xs text-[#f5f2eb]/80">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 font-mono-tabular font-semibold">
                  4.9
                </span>
                <div>
                  <p className="flex items-center gap-0.5 text-amber-300">
                    <Star className="h-3 w-3 fill-current" />
                    <Star className="h-3 w-3 fill-current" />
                    <Star className="h-3 w-3 fill-current" />
                    <Star className="h-3 w-3 fill-current" />
                    <Star className="h-3 w-3 fill-current" />
                  </p>
                  <p className="text-[11px] opacity-75">1,420+ verified reviews</p>
                </div>
              </div>
              <span className="hidden sm:inline opacity-40">·</span>
              <span>{meta.serviceCallout}</span>
            </div>
          </motion.div>

          {/* Right Layered Circular Dish Composition */}
          <div className="lg:col-span-6 relative flex items-center justify-center py-6 lg:py-0">
            <div className="relative h-[360px] w-[360px] sm:h-[470px] sm:w-[470px]">
              {/* Complete unclipped concentric outer rings */}
              {showRings && (
                <>
                  <div className="pointer-events-none absolute -inset-12 rounded-full border border-white/12 hidden sm:block" />
                  <div className="pointer-events-none absolute -inset-20 rounded-full border border-dashed border-white/14 animate-orbit-reverse hidden xl:block" />
                </>
              )}
              {/* Rotating circular typographic SVG seal */}
              <svg
                viewBox="0 0 300 300"
                className="pointer-events-none absolute -inset-7 h-[calc(100%+56px)] w-[calc(100%+56px)] animate-orbit-slow opacity-65"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="suyan-hero-orbit"
                    d="M 150, 150 m -126, 0 a 126,126 0 1,1 252,0 a 126,126 0 1,1 -252,0"
                  />
                </defs>
                <text fill="#f6f3ed" fontSize="9.5" letterSpacing="4.2">
                  <textPath href="#suyan-hero-orbit">
                    SÙ YÁN · JIANGNAN GASTRONOMY · HANDCRAFTED DAILY · SAN FRANCISCO ·
                  </textPath>
                </text>
              </svg>

              {/* Main central circular hero dish */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-4 rounded-full border-2 border-white/30 p-2.5 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => editorialFlagship && onSelectDish(editorialFlagship)}
                  className="block h-full w-full overflow-hidden rounded-full cursor-pointer group"
                >
                  <img
                    src={ASSETS.teaDuck}
                    alt="Jasmine Tea-Smoked Duck plated on stoneware"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-106"
                  />
                </button>
              </motion.div>

              {/* Overlapping satellite circular dish — Top Left */}
              <motion.button
                type="button"
                onClick={() => {
                  const d = products.find((p) => p.id === 'dish-crab-xlb');
                  if (d) onSelectDish(d);
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25, duration: 0.6 }}
                className="absolute -top-2 -left-2 sm:-left-6 h-28 w-28 sm:h-36 sm:w-36 overflow-hidden rounded-full border-[3px] border-[#f6f3ed]/85 shadow-2xl cursor-pointer hover:scale-106 transition-transform"
                title="Golden Crab Roe Xiaolongbao"
              >
                <img
                  src={ASSETS.soupDumplings}
                  alt="Golden Crab Roe Xiaolongbao"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </motion.button>

              {/* Overlapping satellite circular dish — Bottom Right */}
              <motion.button
                type="button"
                onClick={() => {
                  const d = products.find((p) => p.id === 'dish-silk-noodles');
                  if (d) onSelectDish(d);
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.35, duration: 0.6 }}
                className="absolute -right-2 -bottom-2 sm:-right-4 h-24 w-24 sm:h-32 sm:w-32 overflow-hidden rounded-full border-[3px] border-[#f6f3ed]/85 shadow-2xl cursor-pointer hover:scale-106 transition-transform"
                title="Sesame & Black Vinegar Silk Noodles"
              >
                <img
                  src={ASSETS.handNoodles}
                  alt="Sesame & Black Vinegar Silk Noodles"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </motion.button>

              {/* Floating Circular Promotional Badge */}
              <motion.button
                type="button"
                onClick={() => onNavigate('menu')}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45, duration: 0.6 }}
                className="absolute bottom-6 -left-3 sm:-left-8 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-2xl text-center leading-tight cursor-pointer hover:scale-106 transition-transform"
              >
                <span className="font-mono-tabular text-lg font-bold">15%</span>
                <span className="text-[9px] uppercase tracking-wider opacity-90">First Order</span>
                <span className="font-mono-tabular text-[10px] mt-0.5 opacity-95">SUYAN15</span>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Circular Scroll-Down Indicator */}
        <a
          href="#atmosphere-strip"
          aria-label="Scroll to explore"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/20 text-[#f6f3ed] backdrop-blur-xs hover:bg-white/15 transition-colors"
        >
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </a>
      </section>

      {/* 2. DYNAMIC TIME-BASED ATMOSPHERE CAPSULE RIBBON */}
      <section id="atmosphere-strip" className="mx-auto max-w-[1440px] px-5 pt-10 sm:px-8 lg:px-12">
        <AtmosphereSelector />
        {activeBanner && (
          <div className="mt-4 flex flex-col gap-3 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs sm:text-sm text-[var(--ink-primary)] truncate">
              <span className="font-medium">{activeBanner.title}</span>
              <span className="mx-2 text-[var(--ink-muted)]">·</span>
              <span className="text-[var(--ink-secondary)]">{activeBanner.subtitle}</span>
            </p>
            {activeBanner.code && (
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="self-start sm:self-auto rounded-full bg-[var(--accent-primary)] px-4 py-1 font-mono-tabular text-[11px] font-semibold text-[var(--accent-on-primary)] shrink-0 cursor-pointer"
              >
                Use {activeBanner.code}
              </button>
            )}
          </div>
        )}
      </section>

      {/* 3. CIRCULAR FOOD CATEGORY EXPLORER */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              01. Circular Category Explorer
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.08] font-normal text-[var(--ink-primary)]">
              Browse by culinary chapter.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[var(--ink-secondary)]">
            Select any circular medallion to jump straight into that chapter of our seasonal menu.
          </p>
        </div>

        <div className="flex items-start gap-6 overflow-x-auto pb-6 pt-2">
          {categories.slice(0, 8).map((cat, idx) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            const img =
              products.find((p) => p.categoryId === cat.id && p.imageUrl)?.imageUrl ||
              CAT_VISUAL_FALLBACKS[idx % CAT_VISUAL_FALLBACKS.length];
            const isActive = hoveredCatId === cat.id;
            const isLarger = idx % 2 === 0;
            return (
              <button
                key={cat.id}
                type="button"
                onMouseEnter={() => setHoveredCatId(cat.id)}
                onClick={() => onNavigate('menu', cat.id)}
                className="group flex flex-col items-center text-center shrink-0 w-36 sm:w-40 cursor-pointer focus-visible:outline-none"
              >
                <div
                  className={`relative flex items-center justify-center rounded-full p-2 transition-all duration-300 ${
                    isActive
                      ? 'border-2 border-[var(--accent-primary)] scale-105'
                      : 'border border-dashed border-[var(--border-strong)] group-hover:border-[var(--accent-primary)]'
                  } ${isLarger ? 'h-32 w-32 sm:h-36 sm:w-36' : 'h-28 w-28 sm:h-30 sm:w-30 mt-3'}`}
                >
                  <img
                    src={img}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-106"
                    loading="lazy"
                  />
                  <span className="absolute -bottom-1 right-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono-tabular text-[11px] font-semibold text-[var(--accent-on-primary)] shadow-md">
                    {count}
                  </span>
                </div>
                <span className="mt-4 font-display text-lg font-medium leading-tight text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                  {cat.name}
                </span>
                <span className="mt-0.5 font-sc text-[11px] text-[var(--ink-muted)]">{cat.chineseName}</span>
                <p className="mt-1 line-clamp-2 text-[11px] text-[var(--ink-muted)] px-1">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. SIGNATURE FOOD CARDS + EDITORIAL FLAGSHIP */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24 space-y-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              02. House Signatures
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.2rem)] leading-[1.08] font-normal text-[var(--ink-primary)]">
              Dishes layered with craft, rating, and story.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer whitespace-nowrap"
          >
            <span>Explore All {products.length} Dishes</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 3 Rich Signature Food Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {featured.map((dish, idx) => (
            <SignatureFoodCard
              key={dish.id}
              dish={dish}
              settings={settings}
              shape={idx === 1 ? 'leaf' : 'circle'}
              isFavorite={favoriteIds.includes(dish.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectDish}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>

        {/* Large Editorial Flagship Feature Card */}
        {editorialFlagship && (
          <EditorialFeaturedCard
            dish={editorialFlagship}
            settings={settings}
            onSelect={onSelectDish}
            onQuickAdd={onQuickAdd}
          />
        )}
      </section>

      {/* 5. CONCENTRIC CIRCLE RADIAL CULINARY PHILOSOPHY */}
      <section className="relative mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 overflow-hidden">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
            03. Culinary Philosophy
          </p>
          <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.08] font-normal text-[var(--ink-primary)]">
            Four disciplines orbiting one calm table.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-3 lg:grid-rows-2 items-center">
          {/* Central concentric chef medallion spanning both rows on desktop */}
          <div className="order-first lg:order-none lg:col-start-2 lg:row-start-1 lg:row-span-2 flex flex-col items-center justify-center py-6">
            <div className="relative flex h-72 w-72 sm:h-80 sm:w-80 items-center justify-center">
              <div className="absolute inset-0 concentric-ring border-dashed animate-orbit-slow opacity-70" />
              <div className="absolute inset-4 concentric-ring opacity-60" />
              <div className="relative h-56 w-56 sm:h-64 sm:w-64 overflow-hidden rounded-full border-4 border-[var(--bg-canvas)] shadow-2xl">
                <img
                  src={ASSETS.chefPortrait}
                  alt="Chef Lin Wei-An preparing seasonal botanicals"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-2 rounded-full bg-[var(--accent-primary)] px-4 py-1.5 text-center text-[11px] font-semibold text-[var(--accent-on-primary)] shadow-lg whitespace-nowrap">
                {activeRadial.chinese} · {activeRadial.title}
              </div>
            </div>
          </div>

          {RADIAL_PILLARS.map((pillar) => {
            const active = activeRadialId === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActiveRadialId(pillar.id)}
                className={`${pillar.pos} group text-left rounded-[34px] border p-6 transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)] shadow-md'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-sc text-xs transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                    }`}
                  >
                    {pillar.chinese.slice(0, 2)}
                  </span>
                  <h3 className="font-display text-2xl font-medium text-[var(--ink-primary)]">
                    {pillar.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {pillar.detail}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. PROMOTIONAL CAMPAIGN CARDS */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="mb-10">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
            04. Seasonal Offers
          </p>
          <h2 className="mt-2 font-display text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.08] font-normal text-[var(--ink-primary)]">
            Curated courtesies for your next table.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROMOS.map((promo) => (
            <PromotionalCard
              key={promo.code}
              {...promo}
              onUse={() => onNavigate('menu')}
            />
          ))}
        </div>
      </section>

      {/* 7. RESTAURANT EXPERIENCE CARDS */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="mb-10">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
            05. Ways to Dine
          </p>
          <h2 className="mt-2 font-display text-[clamp(2rem,3.2vw,2.9rem)] leading-[1.08] font-normal text-[var(--ink-primary)]">
            Courtyard, salon, or delivered steaming home.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {EXPERIENCES.map((exp) => (
            <ExperienceCard
              key={exp.title}
              title={exp.title}
              chineseLabel={exp.chineseLabel}
              description={exp.description}
              detail={exp.detail}
              imageUrl={exp.imageUrl}
              ctaLabel={exp.ctaLabel}
              shape={exp.shape}
              onAction={() => onNavigate(exp.route)}
            />
          ))}
        </div>
      </section>

      {/* 8. VERIFIED TESTIMONIAL CARDS */}
      {sectionVisible('testimonials') && activeTestimonials.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="rounded-[44px] bg-[var(--bg-surface)] px-6 py-16 sm:px-10 lg:px-14">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              06. Verified Guest Notes
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
              Impressions from around the table.
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {activeTestimonials.slice(0, 6).map((t, i) => (
                <TestimonialCard key={t.author + i} {...t} variant={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. VISIT & FAQ */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 rounded-[38px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              07. Visit Us
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal text-[var(--ink-primary)]">
              Jackson Square Courtyard
            </h2>
            <div className="mt-6 space-y-5 text-sm text-[var(--ink-secondary)]">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-tint)] text-[var(--accent-primary)]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium text-[var(--ink-primary)]">{settings.address}</p>
                  <p>{settings.city}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-tint)] text-[var(--accent-primary)]">
                  <Phone className="h-4 w-4" />
                </span>
                <p className="pt-1.5">{settings.phone} · {settings.email}</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-tint)] text-[var(--accent-primary)]">
                  <Clock className="h-4 w-4" />
                </span>
                <dl className="w-full space-y-2 pt-1.5">
                  {settings.openingHours.map((oh) => (
                    <div key={oh.day} className="flex flex-col gap-0.5 border-b border-[var(--border-hairline)] pb-2">
                      <dt className="font-medium text-[var(--ink-primary)]">{oh.day}</dt>
                      <dd className="text-xs font-mono-tabular text-[var(--ink-muted)]">{oh.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reserve')}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-3.5 text-sm font-medium text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
            >
              <span>Reserve a Courtyard Table</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] px-2 mb-3">
              Common Questions
            </p>
            {FAQS.map((item, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={item.q}
                  className="rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-6"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
                  >
                    <span className="font-display text-xl font-medium text-[var(--ink-primary)]">
                      {item.q}
                    </span>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-primary)]">
                      {open ? <Minus className="h-3.5 w-3.5" /> : <ChevronDown className="h-4 w-4" />}
                    </span>
                  </button>
                  {open && (
                    <p className="pb-5 text-sm leading-[1.7] text-[var(--ink-secondary)] max-w-2xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
