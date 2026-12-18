export type AtmosphereId = 'morning' | 'afternoon' | 'evening' | 'night';
export type ThemePreference = 'auto' | AtmosphereId;

export type DietaryTag =
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-Free'
  | 'Shellfish'
  | 'Signature'
  | 'Seasonal'
  | 'Chef Special'
  | 'Popular';

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export type ReservationStatus = 'confirmed' | 'seated' | 'completed' | 'cancelled';

export type AdminRole =
  | 'super_admin'
  | 'restaurant_manager'
  | 'order_manager'
  | 'kitchen_staff'
  | 'marketing_manager'
  | 'content_editor'
  | 'financial_manager';

export type AdminPermission =
  | 'overview.view'
  | 'analytics.view'
  | 'orders.view'
  | 'orders.manage'
  | 'kitchen.manage'
  | 'tables.manage'
  | 'reservations.manage'
  | 'menu.manage'
  | 'inventory.manage'
  | 'customers.view'
  | 'marketing.manage'
  | 'cms.manage'
  | 'design.manage'
  | 'finance.manage'
  | 'settings.manage'
  | 'users.manage'
  | 'logs.view'
  | 'backup.manage';

export interface AdminUserProfile {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface DishCustomizationOption {
  label: string;
  priceDelta: number;
}

export interface DishCustomizationGroup {
  name: string;
  required: boolean;
  options: DishCustomizationOption[];
}

export interface Category {
  id: string;
  name: string;
  chineseName: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  chineseName: string;
  description: string;
  story: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  imageUrl?: string;
  accentHue: string;
  ingredients: string[];
  dietaryTags: DietaryTag[];
  spiceLevel: 0 | 1 | 2 | 3;
  available: boolean;
  featured: boolean;
  prepMinutes: number;
  servingNote: string;
  customizations: DishCustomizationGroup[];
  salesCount: number;
}

export interface DiningTable {
  id: string;
  number: string;
  zone: 'Main Room' | 'Bamboo Courtyard' | 'Tea Counter' | 'Private Salon';
  capacity: number;
  status: 'available' | 'reserved' | 'occupied';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  addresses: SavedAddress[];
  favoriteIds: string[];
  loyaltyPoints?: number;
  segment?: 'VIP' | 'Returning' | 'New' | 'At Risk';
  createdAt: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  street: string;
  apartment?: string;
  city: string;
  postalCode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  selectedOptions: { group: string; label: string; priceDelta: number }[];
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: 'card' | 'apple_pay' | 'pay_at_pickup';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  status: OrderStatus;
  notes?: string;
  priority?: 'normal' | 'rush';
  assignedDriver?: string;
  kitchenNotes?: string;
  prepStartedAt?: string;
  readyAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  confirmationCode: string;
  userId?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  guests: number;
  zonePreference: DiningTable['zone'] | 'No Preference';
  tableId?: string;
  occasion?: string;
  specialRequests?: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
  usageCount: number;
  expiresAt: string;
}

export interface BannerPromo {
  id: string;
  title: string;
  subtitle: string;
  code?: string;
  active: boolean;
}

export interface RestaurantSettings {
  name: string;
  chineseName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  openingHours: { day: string; hours: string }[];
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  reservationsEnabled: boolean;
  paymentMethods?: { card: boolean; applePay: boolean; payAtPickup: boolean };
  autoStockAvailability?: boolean;
  loyaltyPointsPerDollar?: number;
}

export interface IngredientItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  stockQty: number;
  minStock: number;
  costPerUnit: number;
  supplier: string;
  linkedProductIds: string[];
  lastRestockedAt: string;
}

export interface PurchaseRecord {
  id: string;
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  totalCost: number;
  supplier: string;
  recordedBy: string;
  createdAt: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: 'Ingredients' | 'Payroll' | 'Rent & Utilities' | 'Tea & Wine' | 'Packaging' | 'Marketing' | 'Equipment' | 'Other';
  amount: number;
  date: string;
  vendor: string;
  notes?: string;
  recordedBy: string;
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  productId?: string;
  dishName: string;
  customerName: string;
  rating: number;
  comment: string;
  status: 'published' | 'pending' | 'hidden';
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  segment: string;
  active: boolean;
  subscribedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  channel: 'Homepage' | 'Email' | 'Newsletter' | 'Social';
  status: 'draft' | 'active' | 'paused' | 'ended';
  couponCode?: string;
  audience: string;
  startDate: string;
  endDate: string;
  budget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  createdAt: string;
}

export type CmsSectionType =
  | 'hero'
  | 'categories'
  | 'featured_dishes'
  | 'signature_collection'
  | 'chef_intro'
  | 'story'
  | 'promotional_banner'
  | 'testimonials'
  | 'gallery'
  | 'reservations'
  | 'newsletter'
  | 'contact';

export interface CmsSection {
  id: string;
  type: CmsSectionType;
  label: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaTarget?: string;
  bgStyle: 'canvas' | 'surface' | 'elevated' | 'accent_tint';
  layout: 'centered' | 'split' | 'grid' | 'radial';
  imageUrl?: string;
  visible: boolean;
  order: number;
  scheduledAt?: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  isCustom: boolean;
  showInNav: boolean;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl?: string;
  bodyText: string;
  layout: 'editorial' | 'centered' | 'split';
  updatedAt: string;
  updatedBy: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  target: string;
  kind: 'route' | 'page' | 'external';
  visible: boolean;
  order: number;
  dropdownItems?: { label: string; target: string }[];
}

export interface HeaderConfig {
  logoText: string;
  chineseName: string;
  tagline: string;
  ctaLabel: string;
  ctaTarget: string;
  sticky: boolean;
  showSearch: boolean;
  showAtmosphereSelector: boolean;
  showAccount: boolean;
  showCart: boolean;
  showMegaMenu: boolean;
  navItems: NavItemConfig[];
}

export interface FooterColumnConfig {
  id: string;
  title: string;
  links: { label: string; target: string }[];
}

export interface FooterConfig {
  description: string;
  copyright: string;
  showNewsletter: boolean;
  showPaymentIcons: boolean;
  socialLinks: { label: string; url: string }[];
  columns: FooterColumnConfig[];
}

export interface PopupConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  couponCode?: string;
  ctaLabel: string;
  ctaTarget: string;
  delaySeconds: number;
  imageUrl?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  orderedDish: string;
  date: string;
  rating: number;
  visible: boolean;
}

export interface GalleryItem {
  id: string;
  src: string;
  caption: string;
  shape: 'circle' | 'rounded' | 'leaf';
  visible: boolean;
  order: number;
}

export interface MediaAssetItem {
  id: string;
  name: string;
  url: string;
  mime: string;
  uploadedAt: string;
}

export interface CmsConfig {
  homepageSections: CmsSection[];
  pages: CmsPage[];
  header: HeaderConfig;
  footer: FooterConfig;
  popup: PopupConfig;
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  chefProfile: {
    name: string;
    title: string;
    experience: string;
    specialization: string;
    signatureDish: string;
    bio: string;
    imageUrl: string;
  };
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  mediaLibrary: MediaAssetItem[];
}

export interface AtmosphereThemeTokens {
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accentPrimary: string;
  accentHover: string;
  accentOnPrimary: string;
  accentTint: string;
  borderHairline: string;
  borderStrong: string;
  navSolid: string;
  isDark: boolean;
  heroTitle: string;
  heroSubtitle: string;
  serviceCallout: string;
  heroOverlayOpacity: number;
}

export interface DesignSystemConfig {
  displayFont: string;
  bodyFont: string;
  cardVariant: 'elevated' | 'outlined' | 'soft';
  cardRadius: number;
  buttonRadius: number;
  imageStyle: 'circle' | 'mixed' | 'rounded';
  decorativeRings: boolean;
  animationsEnabled: boolean;
  sectionSpacing: 'compact' | 'comfortable' | 'spacious';
  shadowIntensity: 'none' | 'subtle' | 'elevated';
  activePreset: string;
  themes: Record<AtmosphereId, AtmosphereThemeTokens>;
}

export interface CmsVersionSnapshot {
  id: string;
  label: string;
  kind: 'cms' | 'design';
  status: 'published' | 'draft';
  createdAt: string;
  createdBy: string;
  note: string;
  cms?: CmsConfig;
  design?: DesignSystemConfig;
}

export interface AdminNotification {
  id: string;
  type: 'order' | 'reservation' | 'inventory' | 'review' | 'refund' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  linkTab?: string;
}

export interface NotificationPrefs {
  newOrders: boolean;
  cancelledOrders: boolean;
  newReservations: boolean;
  lowInventory: boolean;
  reviews: boolean;
  refunds: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resource: string;
  detail: string;
  createdAt: string;
}

export interface DashboardWidgetConfig {
  id:
    | 'revenue_overview'
    | 'today_orders'
    | 'pending_orders'
    | 'active_reservations'
    | 'sales_chart'
    | 'popular_dishes'
    | 'recent_transactions'
    | 'customer_activity'
    | 'order_status'
    | 'low_stock'
    | 'recent_reviews'
    | 'business_performance';
  title: string;
  size: 'sm' | 'md' | 'lg' | 'full';
  visible: boolean;
  order: number;
}

export interface CartItem {
  cartKey: string;
  product: Product;
  quantity: number;
  selectedOptions: { group: string; label: string; priceDelta: number }[];
  note: string;
}

export interface PublicBootstrap {
  settings: RestaurantSettings;
  categories: Category[];
  products: Product[];
  tables: DiningTable[];
  activeBanner: BannerPromo | null;
  availablePromoCodes: { code: string; description: string; minOrder: number }[];
  cms: CmsConfig;
  design: DesignSystemConfig;
  reviews: CustomerReview[];
  cmsVersion: string;
}

export interface AdminDashboardData {
  metrics: {
    revenue: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    activeCustomers: number;
    totalReservations: number;
    averageOrderValue: number;
  };
  revenueTrend: { label: string; revenue: number; orders: number }[];
  categoryPerformance: { category: string; revenue: number; units: number }[];
  bestSellers: { id: string; name: string; chineseName: string; units: number; revenue: number }[];
  recentOrders: Order[];
}

export interface AdminAnalyticsPayload {
  range: string;
  fromDate: string;
  toDate: string;
  summary: {
    grossRevenue: number;
    netRevenue: number;
    discounts: number;
    refunds: number;
    taxes: number;
    deliveryRevenue: number;
    expenses: number;
    estimatedCogs: number;
    estimatedProfit: number;
    hasCompleteCostData: boolean;
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    averageOrderValue: number;
    avgPrepMinutes: number;
    tableUtilizationPct: number;
    reservationOccupancyPct: number;
    cancellationRatePct: number;
    totalCustomers: number;
    newCustomers: number;
    returningCustomers: number;
    repeatRatePct: number;
    avgCustomerSpend: number;
  };
  revenueSeries: { date: string; revenue: number; expenses: number; profit: number; orders: number }[];
  monthlySeries: { month: string; revenue: number; expenses: number; orders: number }[];
  paymentBreakdown: { method: string; amount: number; count: number }[];
  orderStatusBreakdown: { status: string; count: number }[];
  fulfillmentBreakdown: { type: string; count: number; revenue: number }[];
  peakHours: { hour: string; orders: number; revenue: number }[];
  weekdaySeries: { day: string; orders: number; revenue: number }[];
  categoryPerformance: { category: string; revenue: number; units: number }[];
  productRanking: {
    id: string;
    name: string;
    chineseName: string;
    units: number;
    revenue: number;
    cost: number;
    marginPct: number | null;
  }[];
  popularCombos: { pair: string; count: number }[];
  topCustomers: { id: string; name: string; email: string; orders: number; spent: number; segment: string }[];
  expenseBreakdown: { category: string; amount: number }[];
}
