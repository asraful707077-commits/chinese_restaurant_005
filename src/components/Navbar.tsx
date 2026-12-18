import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  Sun,
  Sunrise,
  Sunset,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ATMOSPHERE_META, useTheme } from '../context/ThemeContext';
import { formatMoney } from '../lib/api';
import type { Category, Product, RestaurantSettings, ThemePreference, UserProfile } from '../types';
import { DishVisual } from './DishVisual';
import { SearchOverlay } from './SearchOverlay';

export type ActiveRoute = 'home' | 'menu' | 'story' | 'reserve' | 'account' | 'page' | 'admin';

interface NavbarProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute, categoryId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  settings: RestaurantSettings;
  categories: Category[];
  products: Product[];
  user: UserProfile | null;
  onLogout: () => void;
  onSelectDish: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
}

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'auto', label: 'Auto (Local Clock)', icon: Clock },
  { value: 'morning', label: 'Morning · Celadon', icon: Sunrise },
  { value: 'afternoon', label: 'Afternoon · Apricot', icon: Sun },
  { value: 'evening', label: 'Evening · Oolong', icon: Sunset },
  { value: 'night', label: 'Night · Nocturne', icon: Moon },
];

const MoonGateCrest: React.FC<{ isHero: boolean }> = ({ isHero }) => (
  <motion.svg
    viewBox="0 0 36 36"
    className="h-8 w-8 shrink-0"
    whileHover={{ rotate: 90 }}
    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    aria-hidden="true"
  >
    <circle
      cx="18"
      cy="18"
      r="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeOpacity={isHero ? 0.85 : 0.7}
    />
    <circle
      cx="18"
      cy="18"
      r="10.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeOpacity="0.45"
    />
    <circle cx="18" cy="18" r="3.4" fill="currentColor" fillOpacity="0.92" />
    <circle cx="18" cy="7.5" r="1.4" fill="currentColor" fillOpacity="0.75" />
    <circle cx="18" cy="28.5" r="1.4" fill="currentColor" fillOpacity="0.75" />
  </motion.svg>
);

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  onNavigate,
  cartCount,
  onOpenCart,
  settings,
  categories,
  products,
  user,
  onLogout,
  onSelectDish,
  onQuickAdd,
}) => {
  const { preference, atmosphere, localTimeLabel, setPreference } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  const [megaOpen, setMegaOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeAllMenus = () => {
    setMegaOpen(false);
    setThemeOpen(false);
    setAccountOpen(false);
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 42);
      if (y > 260 && y > lastScrollY.current + 12 && !megaOpen && !themeOpen && !accountOpen) {
        setHidden(true);
      } else if (y < lastScrollY.current - 6 || y < 180) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [megaOpen, themeOpen, accountOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        closeAllMenus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        closeAllMenus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isHeroOverlay = activeRoute === 'home' && !scrolled && !megaOpen;
  const featuredDishes = products.filter((p) => p.featured).slice(0, 3);
  const ActiveThemeIcon =
    THEME_OPTIONS.find((t) => t.value === (preference === 'auto' ? atmosphere : preference))?.icon || Sun;

  const handleNav = (id: ActiveRoute, categoryId?: string) => {
    onNavigate(id, categoryId);
    closeAllMenus();
    setMobileOpen(false);
  };

  return (
    <>
      {/* DESKTOP & TABLET FLOATING CAPSULE HEADER */}
      <motion.header
        animate={{ y: hidden ? -110 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4 pointer-events-none"
        onMouseLeave={() => {
          setMegaOpen(false);
          setThemeOpen(false);
          setAccountOpen(false);
        }}
      >
        <div className="mx-auto max-w-[1400px] pointer-events-auto">
          <div
            className={`relative flex h-16 items-center justify-between gap-4 rounded-full px-3 sm:px-5 transition-all duration-300 ${
              isHeroOverlay
                ? 'glass-hero-capsule text-[#f6f3ed]'
                : 'glass-capsule border border-[var(--border-hairline)] text-[var(--ink-primary)]'
            }`}
          >
            {/* Brand Area: animated moon-gate emblem + name + subtle tagline */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 pl-1 pr-2 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-full"
            >
              <MoonGateCrest isHero={isHeroOverlay} />
              <div className="leading-none">
                <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                  <span className="font-display text-xl sm:text-[22px] font-medium tracking-[0.03em]">
                    {settings.name}
                  </span>
                  <span className="font-sc text-[11px] opacity-70 hidden xl:inline">
                    {settings.chineseName}
                  </span>
                </div>
                <p className="mt-0.5 text-[9px] tracking-[0.14em] uppercase opacity-70 whitespace-nowrap hidden sm:block">
                  Jiangnan Table
                </p>
              </div>
            </button>

            {/* Center Capsule Navigation Rail */}
            <nav
              className={`hidden lg:flex items-center gap-1 rounded-full p-1 ${
                isHeroOverlay
                  ? 'bg-white/10 border border-white/15'
                  : 'bg-[var(--bg-surface)]/80 border border-[var(--border-hairline)]'
              }`}
              aria-label="Primary navigation"
            >
              {[
                { id: 'home' as ActiveRoute, label: 'Home' },
                { id: 'story' as ActiveRoute, label: 'Our Story' },
              ].map((link) => {
                const active = activeRoute === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNav(link.id)}
                    className={`relative rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? isHeroOverlay
                          ? 'text-[#182723]'
                          : 'text-[var(--accent-on-primary)]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="capsule-active-pill"
                        className={`absolute inset-0 rounded-full ${
                          isHeroOverlay ? 'bg-[#f6f3ed]' : 'bg-[var(--accent-primary)]'
                        }`}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}

              {/* Menu Mega-Menu Trigger */}
              <button
                type="button"
                onClick={() => {
                  setThemeOpen(false);
                  setAccountOpen(false);
                  setMegaOpen((o) => !o);
                }}
                onMouseEnter={() => {
                  setThemeOpen(false);
                  setAccountOpen(false);
                  setMegaOpen(true);
                }}
                className={`relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeRoute === 'menu'
                    ? isHeroOverlay
                      ? 'text-[#182723]'
                      : 'text-[var(--accent-on-primary)]'
                    : 'opacity-80 hover:opacity-100'
                }`}
                aria-expanded={megaOpen}
              >
                {activeRoute === 'menu' && (
                  <motion.span
                    layoutId="capsule-active-pill"
                    className={`absolute inset-0 rounded-full ${
                      isHeroOverlay ? 'bg-[#f6f3ed]' : 'bg-[var(--accent-primary)]'
                    }`}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
                <span className="relative z-10">Menu</span>
                <ChevronDown
                  className={`relative z-10 h-3.5 w-3.5 transition-transform duration-200 ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {[
                { id: 'menu' as ActiveRoute, label: 'Signatures', catId: 'cat-chef' },
                { id: 'reserve' as ActiveRoute, label: 'Reservations' },
              ].map((link) => {
                const isSig = link.label === 'Signatures';
                const active = !isSig && activeRoute === link.id;
                return (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => handleNav(link.id, link.catId)}
                    className={`relative rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? isHeroOverlay
                          ? 'text-[#182723]'
                          : 'text-[var(--accent-on-primary)]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="capsule-active-pill"
                        className={`absolute inset-0 rounded-full ${
                          isHeroOverlay ? 'bg-[#f6f3ed]' : 'bg-[var(--accent-primary)]'
                        }`}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Interactive Utility Cluster */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Circular Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  setSearchOpen(true);
                }}
                aria-label="Search menu"
                title="Search dishes (⌘K)"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isHeroOverlay
                    ? 'hover:bg-white/15 border border-white/20'
                    : 'hover:bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
                }`}
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Atmosphere Theme Selector Popover */}
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setMegaOpen(false);
                    setAccountOpen(false);
                    setThemeOpen((o) => !o);
                  }}
                  aria-label="Change time-based atmosphere"
                  title={`Atmosphere: ${ATMOSPHERE_META[atmosphere].label}`}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    isHeroOverlay
                      ? 'hover:bg-white/15 border border-white/20'
                      : 'hover:bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
                  }`}
                >
                  <ActiveThemeIcon className="h-4 w-4" />
                </button>
                <AnimatePresence>
                  {themeOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-3 w-56 rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2 text-[var(--ink-primary)] shadow-xl"
                    >
                      <p className="px-3 pt-2 pb-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                        Atmosphere · {localTimeLabel}
                      </p>
                      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
                        const active = preference === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => {
                              setPreference(value);
                              setThemeOpen(false);
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Account Dropdown */}
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => {
                    setMegaOpen(false);
                    setThemeOpen(false);
                    setAccountOpen((o) => !o);
                  }}
                  aria-label="Account menu"
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    isHeroOverlay
                      ? 'hover:bg-white/15 border border-white/20'
                      : 'hover:bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
                  }`}
                >
                  <User className="h-4 w-4" />
                </button>
                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-3 w-56 rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2 text-[var(--ink-primary)] shadow-xl"
                    >
                      {user && (
                        <div className="border-b border-[var(--border-hairline)] px-3 py-2 mb-1">
                          <p className="text-xs font-semibold truncate">{user.name}</p>
                          <p className="text-[11px] text-[var(--ink-muted)] truncate">{user.email}</p>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleNav('account')}
                        className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span>{user ? 'Guest Profile & Orders' : 'Sign In / Register'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('admin')}
                        className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        <span>Management Studio</span>
                      </button>
                      {user && (
                        <button
                          type="button"
                          onClick={() => {
                            onLogout();
                            setAccountOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Capsule Bag Button */}
              <button
                type="button"
                onClick={onOpenCart}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isHeroOverlay
                    ? 'border border-white/30 bg-white/10 hover:bg-white/20'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Bag</span>
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono-tabular text-[11px] font-semibold ${
                    isHeroOverlay
                      ? 'bg-[#f6f3ed] text-[#182723]'
                      : 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                  }`}
                >
                  {cartCount}
                </span>
              </button>

              {/* Capsule Reserve CTA */}
              <button
                type="button"
                onClick={() => handleNav('reserve')}
                className={`hidden xl:inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all hover:scale-[1.02] ${
                  isHeroOverlay
                    ? 'bg-[#f6f3ed] text-[#182723] hover:bg-white'
                    : 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)]'
                }`}
              >
                <span>Reserve</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {/* Mobile Menu Drawer Button */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden cursor-pointer hover:bg-white/10"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* EDITORIAL MEGA MENU PANEL */}
          <AnimatePresence>
            {megaOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.99 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-3 hidden lg:grid grid-cols-12 gap-8 rounded-[34px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/96 p-7 text-[var(--ink-primary)] shadow-2xl backdrop-blur-xl"
              >
                {/* Left: 12 Chapters */}
                <div className="col-span-5 border-r border-[var(--border-hairline)] pr-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                      Menu Chapters
                    </p>
                    <button
                      type="button"
                      onClick={() => handleNav('menu', 'all')}
                      className="text-xs font-medium text-[var(--accent-primary)] hover:underline underline-offset-4 cursor-pointer"
                    >
                      View all {products.length}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleNav('menu', cat.id)}
                        className="group flex items-center justify-between rounded-full px-3 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-surface)] cursor-pointer"
                      >
                        <span className="truncate font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                          {cat.name}
                        </span>
                        <span className="font-sc text-[10px] text-[var(--ink-muted)] ml-1 shrink-0">
                          {cat.chineseName.slice(0, 2)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right: 3 Sculptural Featured Dishes */}
                <div className="col-span-7 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] mb-4">
                      Chef’s Signature Selection
                    </p>
                    <div className="grid grid-cols-3 gap-5">
                      {featuredDishes.map((dish, idx) => (
                        <div key={dish.id} className="group flex flex-col">
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectDish(dish);
                                setMegaOpen(false);
                              }}
                              className="block w-full cursor-pointer"
                            >
                              <DishVisual
                                dish={dish}
                                aspectClass="aspect-square"
                                shape={idx === 0 ? 'circle' : idx === 1 ? 'leaf' : 'rounded'}
                                showSeal={false}
                              />
                            </button>
                            {dish.available && (
                              <button
                                type="button"
                                onClick={() => onQuickAdd(dish)}
                                aria-label={`Add ${dish.name}`}
                                className="absolute right-2 bottom-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-md transition-transform hover:scale-110 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectDish(dish);
                              setMegaOpen(false);
                            }}
                            className="mt-2.5 text-left font-display text-base font-medium leading-tight hover:text-[var(--accent-primary)] cursor-pointer"
                          >
                            {dish.name}
                          </button>
                          <p className="mt-0.5 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                            {formatMoney(dish.price, settings.currencySymbol)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between rounded-full bg-[var(--bg-surface)] px-5 py-2.5 text-xs">
                    <span className="text-[var(--ink-secondary)]">
                      First online table order? Use <strong className="font-mono-tabular text-[var(--accent-primary)]">SUYAN15</strong> for 15% courtesy.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleNav('reserve')}
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)] whitespace-nowrap ml-4 cursor-pointer"
                    >
                      <span>Book a table</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* FULL-SCREEN SCULPTURAL MOBILE OVERLAY */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--ink-primary)] px-6 py-6 lg:hidden overflow-y-auto"
          >
            <div className="flex items-center justify-between rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <MoonGateCrest isHero={false} />
                <span className="font-display text-xl font-medium">{settings.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-3 py-8" aria-label="Mobile navigation">
              {[
                { id: 'home' as ActiveRoute, label: 'Home' },
                { id: 'menu' as ActiveRoute, label: 'Seasonal Menu' },
                { id: 'story' as ActiveRoute, label: 'Our Story' },
                { id: 'reserve' as ActiveRoute, label: 'Reservations' },
                { id: 'account' as ActiveRoute, label: 'Guest Account' },
                { id: 'admin' as ActiveRoute, label: 'Management Studio' },
              ].map((link, idx) => (
                <motion.button
                  key={link.id}
                  type="button"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.3 }}
                  onClick={() => handleNav(link.id)}
                  className={`flex items-center justify-between rounded-full px-5 py-3 text-left font-display text-3xl font-normal transition-colors cursor-pointer ${
                    activeRoute === link.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                      : 'hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="font-mono-tabular text-xs opacity-70">0{idx + 1}</span>
                </motion.button>
              ))}
            </nav>

            <div className="space-y-4 rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                Atmosphere · {ATMOSPHERE_META[atmosphere].label} ({localTimeLabel})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setPreference(value)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      preference === value
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE FLOATING BOTTOM CAPSULE DOCK */}
      <nav
        aria-label="Quick mobile navigation"
        className="fixed right-4 bottom-4 left-4 z-30 flex items-center justify-between rounded-full border border-[var(--border-hairline)] glass-capsule px-2 py-1.5 text-[var(--ink-primary)] sm:hidden"
      >
        {[
          { id: 'home' as ActiveRoute, icon: Home, label: 'Home' },
          { id: 'menu' as ActiveRoute, icon: UtensilsCrossed, label: 'Menu' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleNav(id)}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium cursor-pointer ${
              activeRoute === id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'text-[var(--ink-muted)]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium text-[var(--ink-muted)] cursor-pointer"
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('reserve')}
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium cursor-pointer ${
            activeRoute === 'reserve'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          <span>Reserve</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium text-[var(--ink-muted)] cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Bag ({cartCount})</span>
        </button>
      </nav>

      {/* ANIMATED SEARCH OVERLAY */}
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        categories={categories}
        settings={settings}
        onSelectDish={onSelectDish}
        onQuickAdd={onQuickAdd}
        onSelectCategory={(catId) => handleNav('menu', catId)}
      />
    </>
  );
};
