import type { ComponentType } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Boxes,
  CalendarDays,
  Clock,
  CreditCard,
  Database,
  DollarSign,
  FileBarChart,
  FileText,
  FolderKanban,
  Globe,
  HardDriveDownload,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  Mail,
  Megaphone,
  MessageSquareQuote,
  Palette,
  Percent,
  Receipt,
  RefreshCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  SunMoon,
  Table2,
  Tags,
  TicketPercent,
  Truck,
  Type,
  Users,
  UtensilsCrossed,
  ChefHat,
  Sliders,
  History,
  Flame,
} from 'lucide-react';
import type { AdminPermission } from '../../types';

export interface AdminNavItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  permission: AdminPermission;
  badgeKey?: 'pendingOrders' | 'lowStockCount' | 'pendingReviews';
}

export interface AdminNavGroup {
  id: string;
  title: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: 'overview',
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'overview.view' },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, permission: 'analytics.view' },
      { id: 'reports', label: 'Reports', icon: FileBarChart, permission: 'analytics.view' },
      { id: 'activity_logs', label: 'Activity Logs', icon: Activity, permission: 'logs.view' },
    ],
  },
  {
    id: 'operations',
    title: 'Restaurant Operations',
    items: [
      { id: 'live_orders', label: 'Live Orders', icon: Flame, permission: 'orders.view', badgeKey: 'pendingOrders' },
      { id: 'all_orders', label: 'All Orders', icon: ShoppingBag, permission: 'orders.view' },
      { id: 'order_history', label: 'Order History', icon: History, permission: 'orders.view' },
      { id: 'kitchen', label: 'Kitchen Display (KDS)', icon: ChefHat, permission: 'kitchen.manage' },
      { id: 'delivery', label: 'Delivery Management', icon: Truck, permission: 'orders.manage' },
      { id: 'tables', label: 'Table Management', icon: Table2, permission: 'tables.manage' },
      { id: 'reservations', label: 'Reservations', icon: CalendarDays, permission: 'reservations.manage' },
    ],
  },
  {
    id: 'menu',
    title: 'Menu & Products',
    items: [
      { id: 'products', label: 'All Food Items', icon: UtensilsCrossed, permission: 'menu.manage' },
      { id: 'add_dish', label: 'Add New Dish', icon: Sparkles, permission: 'menu.manage' },
      { id: 'categories', label: 'Categories', icon: FolderKanban, permission: 'menu.manage' },
      { id: 'ingredients', label: 'Ingredients', icon: Boxes, permission: 'inventory.manage' },
      { id: 'variations', label: 'Food Variations', icon: Layers, permission: 'menu.manage' },
      { id: 'addons', label: 'Add-ons & Extras', icon: ListChecks, permission: 'menu.manage' },
      { id: 'inventory', label: 'Inventory', icon: HardDriveDownload, permission: 'inventory.manage', badgeKey: 'lowStockCount' },
      { id: 'availability', label: 'Availability', icon: Clock, permission: 'menu.manage' },
    ],
  },
  {
    id: 'customers',
    title: 'Customers',
    items: [
      { id: 'customers', label: 'Customer Directory', icon: Users, permission: 'customers.view' },
      { id: 'customer_segments', label: 'Segmentation', icon: Tags, permission: 'customers.view' },
      { id: 'reviews', label: 'Reviews & Feedback', icon: Star, permission: 'customers.view', badgeKey: 'pendingReviews' },
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing',
    items: [
      { id: 'promotions', label: 'Promotions & Banners', icon: Megaphone, permission: 'marketing.manage' },
      { id: 'coupons', label: 'Coupon Management', icon: TicketPercent, permission: 'marketing.manage' },
      { id: 'campaigns', label: 'Campaigns', icon: Sparkles, permission: 'marketing.manage' },
      { id: 'loyalty', label: 'Loyalty Program', icon: Award, permission: 'marketing.manage' },
      { id: 'featured_dishes', label: 'Featured Dishes', icon: Star, permission: 'marketing.manage' },
      { id: 'newsletter', label: 'Newsletter', icon: Mail, permission: 'marketing.manage' },
    ],
  },
  {
    id: 'cms',
    title: 'Website CMS',
    items: [
      { id: 'cms_homepage', label: 'Homepage Builder', icon: LayoutTemplate, permission: 'cms.manage' },
      { id: 'cms_header', label: 'Header & Navigation', icon: Globe, permission: 'cms.manage' },
      { id: 'cms_pages', label: 'Page Builder', icon: FileText, permission: 'cms.manage' },
      { id: 'cms_gallery', label: 'Gallery Manager', icon: ImageIcon, permission: 'cms.manage' },
      { id: 'cms_testimonials', label: 'Testimonials', icon: MessageSquareQuote, permission: 'cms.manage' },
      { id: 'cms_footer', label: 'Footer Manager', icon: Layers, permission: 'cms.manage' },
      { id: 'cms_popup', label: 'Popup Manager', icon: Bell, permission: 'cms.manage' },
      { id: 'cms_seo', label: 'SEO Manager', icon: Globe, permission: 'cms.manage' },
      { id: 'cms_media', label: 'Media Library', icon: ImageIcon, permission: 'cms.manage' },
      { id: 'cms_versions', label: 'Versions & Drafts', icon: History, permission: 'cms.manage' },
    ],
  },
  {
    id: 'design',
    title: 'Design & Appearance',
    items: [
      { id: 'design_palette', label: 'Global Color Palette', icon: Palette, permission: 'design.manage' },
      { id: 'design_themes', label: 'Time-Based Themes', icon: SunMoon, permission: 'design.manage' },
      { id: 'design_typography', label: 'Typography & Layout', icon: Type, permission: 'design.manage' },
      { id: 'design_components', label: 'Cards, Buttons & Rings', icon: Sliders, permission: 'design.manage' },
    ],
  },
  {
    id: 'finance',
    title: 'Financial Management',
    items: [
      { id: 'finance_revenue', label: 'Revenue & P&L', icon: DollarSign, permission: 'finance.manage' },
      { id: 'finance_expenses', label: 'Expenses', icon: Receipt, permission: 'finance.manage' },
      { id: 'finance_payments', label: 'Payments', icon: CreditCard, permission: 'finance.manage' },
      { id: 'finance_refunds', label: 'Refunds', icon: RefreshCcw, permission: 'finance.manage' },
      { id: 'finance_tax', label: 'Tax & Discounts', icon: Percent, permission: 'finance.manage' },
    ],
  },
  {
    id: 'settings',
    title: 'System Settings',
    items: [
      { id: 'settings_general', label: 'Restaurant & Hours', icon: Store, permission: 'settings.manage' },
      { id: 'settings_delivery', label: 'Delivery & Payments', icon: Truck, permission: 'settings.manage' },
      { id: 'settings_notifications', label: 'Notifications', icon: Bell, permission: 'settings.manage' },
      { id: 'settings_users', label: 'Users & Roles (RBAC)', icon: ShieldCheck, permission: 'users.manage' },
      { id: 'settings_security', label: 'Security & Backup', icon: Database, permission: 'backup.manage' },
      { id: 'settings_system', label: 'General Configuration', icon: Settings, permission: 'settings.manage' },
    ],
  },
];

export const FLAT_ADMIN_ITEMS = ADMIN_NAV_GROUPS.flatMap((g) =>
  g.items.map((item) => ({ ...item, groupTitle: g.title }))
);
