import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, X } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { apiRequest } from './lib/api';
import type {
  AdminPermission,
  AdminUserProfile,
  CartItem,
  CmsConfig,
  DesignSystemConfig,
  Product,
  PublicBootstrap,
  UserProfile,
} from './types';
import { Navbar, type ActiveRoute } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { MenuView } from './components/MenuView';
import { StoryView } from './components/StoryView';
import { DynamicPageView } from './components/DynamicPageView';
import { ReservationView } from './components/ReservationView';
import { AccountView } from './components/AccountView';
import { Footer } from './components/Footer';
import { DishDetailModal } from './components/DishDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminAuthGate } from './components/admin/AdminAuthGate';
import { AdminDashboard } from './components/admin/AdminDashboard';

function RestaurantApp() {
  const { setLiveDesign } = useTheme();
  const [bootstrap, setBootstrap] = useState<PublicBootstrap | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [route, setRoute] = useState<ActiveRoute>('home');
  const [menuCategoryId, setMenuCategoryId] = useState<string | undefined>(undefined);
  const [customPageSlug, setCustomPageSlug] = useState<string | undefined>(undefined);
  const [selectedDish, setSelectedDish] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);

  // Live CMS Draft Preview Mode (never alters live site for real visitors)
  const [previewCms, setPreviewCms] = useState<CmsConfig | null>(null);
  const [previewDesign, setPreviewDesign] = useState<DesignSystemConfig | null>(null);

  // Security: auth tokens live strictly in React memory (never localStorage)
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customerUser, setCustomerUser] = useState<UserProfile | null>(null);
  const [localFavorites, setLocalFavorites] = useState<string[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUserProfile | null>(null);
  const [adminPermissions, setAdminPermissions] = useState<AdminPermission[]>([]);

  const activeCms = previewCms || bootstrap?.cms;
  const activeDesign = previewDesign || bootstrap?.design;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const fetchBootstrap = async () => {
    try {
      const data = await apiRequest<PublicBootstrap>('/api/bootstrap');
      setBootstrap(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to reach Sù Yán server.');
    }
  };

  useEffect(() => {
    fetchBootstrap();
  }, []);

  // Push live database-backed design tokens into ThemeContext whenever published or draft preview changes
  useEffect(() => {
    setLiveDesign(activeDesign);
  }, [activeDesign, setLiveDesign]);

  // Dynamic SEO title & meta description driven by CMS
  useEffect(() => {
    if (!activeCms) return;
    if (route === 'page' && customPageSlug) {
      const pg = activeCms.pages.find((p) => p.slug === customPageSlug);
      if (pg) {
        document.title = pg.metaTitle || pg.title;
        return;
      }
    }
    if (activeCms.seoDefaultTitle) {
      document.title = activeCms.seoDefaultTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && activeCms.seoDefaultDescription) {
      metaDesc.setAttribute('content', activeCms.seoDefaultDescription);
    }
  }, [activeCms, route, customPageSlug]);

  // Optional CMS promotional popup
  useEffect(() => {
    if (route !== 'home' || popupDismissed || !activeCms?.popup?.enabled) return;
    const timer = window.setTimeout(() => {
      setPopupOpen(true);
    }, Math.max(2, activeCms.popup.delaySeconds || 6) * 1000);
    return () => window.clearTimeout(timer);
  }, [route, popupDismissed, activeCms?.popup?.enabled, activeCms?.popup?.delaySeconds]);

  const navigate = (nextRoute: ActiveRoute, categoryId?: string, pageSlug?: string) => {
    setRoute(nextRoute);
    setMenuCategoryId(categoryId);
    setCustomPageSlug(pageSlug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateByTarget = (target: string) => {
    if (target.startsWith('page:')) {
      navigate('page', undefined, target.slice(5));
    } else if (['home', 'menu', 'story', 'reserve', 'account', 'admin'].includes(target)) {
      navigate(target as ActiveRoute);
    } else {
      navigate('page', undefined, target);
    }
  };

  const addToCart = (
    dish: Product,
    quantity = 1,
    selectedOptions: { group: string; label: string; priceDelta: number }[] = [],
    note = ''
  ) => {
    const optKey = selectedOptions
      .map((o) => `${o.group}:${o.label}`)
      .sort()
      .join('|');
    const cartKey = `${dish.id}::${optKey}::${note}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: Math.min(25, i.quantity + quantity) } : i
        );
      }
      return [...prev, { cartKey, product: dish, quantity, selectedOptions, note }];
    });
    showToast(`Added ${dish.name} to bag`);
  };

  const quickAdd = (dish: Product) => {
    const defaults = dish.customizations
      .filter((g) => g.required && g.options[0])
      .map((g) => ({
        group: g.name,
        label: g.options[0].label,
        priceDelta: g.options[0].priceDelta,
      }));
    addToCart(dish, 1, defaults, '');
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.cartKey === cartKey ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCartItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const favoriteIds = customerUser ? customerUser.favoriteIds : localFavorites;

  const toggleFavorite = async (productId: string) => {
    if (customerToken && customerUser) {
      try {
        const updated = await apiRequest<UserProfile>(`/api/account/favorites/${productId}`, {
          method: 'POST',
          token: customerToken,
        });
        setCustomerUser(updated);
      } catch {
        // Ignore error
      }
      return;
    }
    setLocalFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center text-[var(--ink-primary)]">
        <h1 className="font-display text-3xl">Service momentarily unavailable</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">{loadError}</p>
        <button
          type="button"
          onClick={fetchBootstrap}
          className="mt-6 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-medium text-[var(--accent-on-primary)] cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!bootstrap) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <span className="font-sc text-2xl tracking-[0.4em] text-[var(--accent-primary)]">素言</span>
        <span className="mt-3 font-display text-xl tracking-[0.06em]">Sù Yán</span>
      </div>
    );
  }

  // Separate Enterprise Admin Studio experience
  if (route === 'admin') {
    if (!adminToken) {
      return (
        <AdminAuthGate
          restaurantName={bootstrap.settings.name}
          onAuthenticated={(tok, usr, perms) => {
            setAdminToken(tok);
            setAdminUser(usr);
            setAdminPermissions(perms);
          }}
          onBackToSite={() => navigate('home')}
        />
      );
    }
    return (
      <AdminDashboard
        token={adminToken}
        adminUser={adminUser}
        permissions={adminPermissions}
        categories={bootstrap.categories}
        products={bootstrap.products}
        settings={bootstrap.settings}
        onSettingsUpdated={(settings) => setBootstrap((b) => (b ? { ...b, settings } : b))}
        onCatalogChanged={fetchBootstrap}
        onPreviewDraft={(draftCms, draftDesign) => {
          setPreviewCms(draftCms || null);
          setPreviewDesign(draftDesign || null);
          navigate('home');
        }}
        onLogout={() => {
          setAdminToken(null);
          setAdminUser(null);
          setAdminPermissions([]);
          setPreviewCms(null);
          setPreviewDesign(null);
        }}
        onBackToSite={() => navigate('home')}
      />
    );
  }

  const activeCustomPage =
    route === 'page' && customPageSlug
      ? activeCms?.pages.find((p) => p.slug === customPageSlug && p.published)
      : undefined;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] atmosphere-transition flex flex-col">
      {/* Draft Preview Floating Bar (visible only to admins previewing unpublished drafts) */}
      {(previewCms || previewDesign) && (
        <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2 rounded-full border border-amber-400/50 bg-neutral-950/95 px-4 py-2 text-xs text-white shadow-2xl backdrop-blur-md">
          <Eye className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-medium">Draft Preview Active</span>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="rounded-full bg-amber-400 px-3 py-1 text-[11px] font-semibold text-neutral-950 cursor-pointer"
          >
            Back to Studio
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviewCms(null);
              setPreviewDesign(null);
            }}
            className="rounded-full border border-white/20 p-1 hover:bg-white/10 cursor-pointer"
            aria-label="Exit draft preview"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <Navbar
        activeRoute={route}
        onNavigate={(r, c) => navigate(r, c)}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        settings={bootstrap.settings}
        categories={bootstrap.categories}
        products={bootstrap.products}
        user={customerUser}
        onLogout={() => {
          setCustomerToken(null);
          setCustomerUser(null);
        }}
        onSelectDish={(d) => setSelectedDish(d)}
        onQuickAdd={quickAdd}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route + (menuCategoryId || '') + (customPageSlug || '')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {route === 'home' && (
              <HomeView
                settings={bootstrap.settings}
                categories={bootstrap.categories}
                products={bootstrap.products}
                activeBanner={bootstrap.activeBanner}
                cms={activeCms}
                design={activeDesign}
                favoriteIds={favoriteIds}
                onToggleFavorite={toggleFavorite}
                onSelectDish={(d) => setSelectedDish(d)}
                onQuickAdd={quickAdd}
                onNavigate={(r, c) => navigate(r, c)}
              />
            )}
            {route === 'menu' && (
              <MenuView
                settings={bootstrap.settings}
                categories={bootstrap.categories}
                products={bootstrap.products}
                initialCategoryId={menuCategoryId}
                favoriteIds={favoriteIds}
                onToggleFavorite={toggleFavorite}
                onSelectDish={(d) => setSelectedDish(d)}
                onQuickAdd={quickAdd}
              />
            )}
            {route === 'story' && (
              <StoryView
                settings={bootstrap.settings}
                cms={activeCms}
                onNavigate={(r) => navigate(r)}
              />
            )}
            {route === 'page' && activeCustomPage && activeCms && (
              <DynamicPageView
                page={activeCustomPage}
                cms={activeCms}
                settings={bootstrap.settings}
                onNavigate={navigateByTarget}
              />
            )}
            {route === 'reserve' && (
              <ReservationView
                settings={bootstrap.settings}
                user={customerUser}
                token={customerToken}
                onReservationCreated={() => showToast('Table reservation confirmed')}
              />
            )}
            {route === 'account' && (
              <AccountView
                settings={bootstrap.settings}
                products={bootstrap.products}
                user={customerUser}
                token={customerToken}
                onAuthenticated={(tok, usr) => {
                  setCustomerToken(tok);
                  setCustomerUser(usr);
                }}
                onLogout={() => {
                  setCustomerToken(null);
                  setCustomerUser(null);
                }}
                onUserUpdated={(usr) => setCustomerUser(usr)}
                onSelectDish={(d) => setSelectedDish(d)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        settings={bootstrap.settings}
        cms={activeCms}
        onNavigate={(r, c, slug) => navigate(r, c, slug)}
      />

      <DishDetailModal
        dish={selectedDish}
        settings={bootstrap.settings}
        isFavorite={selectedDish ? favoriteIds.includes(selectedDish.id) : false}
        onToggleFavorite={toggleFavorite}
        onClose={() => setSelectedDish(null)}
        onAddToCart={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        settings={bootstrap.settings}
        user={customerUser}
        token={customerToken}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={() => setCartItems([])}
        onOrderCreated={() => fetchBootstrap()}
      />

      {/* CMS Promotional Popup */}
      <AnimatePresence>
        {popupOpen && activeCms?.popup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            onClick={() => {
              setPopupOpen(false);
              setPopupDismissed(true);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-[38px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-7 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => {
                  setPopupOpen(false);
                  setPopupDismissed(true);
                }}
                aria-label="Close popup"
                className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              {activeCms.popup.imageUrl && (
                <div className="mx-auto mb-4 h-28 w-28 rounded-full border border-dashed border-[var(--border-strong)] p-1.5">
                  <img
                    src={activeCms.popup.imageUrl}
                    alt={activeCms.popup.title}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
              )}
              <h3 className="font-display text-2xl font-medium text-[var(--ink-primary)]">
                {activeCms.popup.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {activeCms.popup.subtitle}
              </p>
              {activeCms.popup.couponCode && (
                <div className="mt-4 inline-flex rounded-full border border-dashed border-[var(--accent-primary)] bg-[var(--accent-tint)] px-4 py-1.5 font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                  Code: {activeCms.popup.couponCode}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setPopupOpen(false);
                  setPopupDismissed(true);
                  navigateByTarget(activeCms.popup.ctaTarget || 'menu');
                }}
                className="mt-6 w-full rounded-full bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
              >
                {activeCms.popup.ctaLabel}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-medium text-[var(--bg-canvas)] shadow-lg sm:bottom-6"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <RestaurantApp />
    </ThemeProvider>
  );
}
