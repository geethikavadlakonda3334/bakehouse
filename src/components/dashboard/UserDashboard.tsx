'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Crown,
  Eye,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  User as UserIcon,
  Wallet,
  X,
} from 'lucide-react';
import { useCacaoStore } from '@/store/useStore';
import { WeightOption, formatINR } from '@/data/products';

interface OrderRecord {
  orderNumber: string;
  customerName?: string;
  address?: string;
  pinCode?: string;
  deliveryDate: string;
  timeSlot: string;
  paymentMethod?: string;
  total: number;
  status: string;
  createdAt?: string;
  items?: Array<{
    productId: string;
    shortName: string;
    weight: string;
    eggless?: boolean;
    cakeMessage?: string;
    unitPrice?: number;
    quantity: number;
  }>;
}

type DashboardTab = 'overview' | 'orders' | 'wishlist' | 'profile';

export const UserDashboard: React.FC = () => {
  const router = useRouter();
  const user = useCacaoStore((s) => s.user);
  const setUser = useCacaoStore((s) => s.setUser);
  const wishlist = useCacaoStore((s) => s.wishlist);
  const toggleWishlist = useCacaoStore((s) => s.toggleWishlist);
  const products = useCacaoStore((s) => s.products);
  const cart = useCacaoStore((s) => s.cart);
  const addToCart = useCacaoStore((s) => s.addToCart);
  const setCartOpen = useCacaoStore((s) => s.setCartOpen);
  const setQuickViewProductId = useCacaoStore((s) => s.setQuickViewProductId);
  const showToast = useCacaoStore((s) => s.showToast);

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadingOrders(true);
    fetch('/api/orders')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.orders)) {
          setOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingOrders(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setOrders([]);
    showToast('Signed out');
    router.push('/login');
  };

  const handleReorder = (ord: OrderRecord) => {
    if (!ord.items || ord.items.length === 0) return;
    let added = 0;
    ord.items.forEach((item) => {
      const matched = products.find((p) => p.id === item.productId);
      if (!matched) return;
      const weightOpt =
        item.weight === '500 g' || item.weight === '1 kg' || item.weight === '2 kg'
          ? (item.weight as WeightOption)
          : undefined;
      addToCart({
        product: matched,
        weight: weightOpt,
        customWeightLabel: weightOpt ? undefined : item.weight,
        customPrice: weightOpt ? undefined : item.unitPrice,
        eggless: item.eggless ?? true,
        cakeMessage: item.cakeMessage ?? '',
        quantity: item.quantity,
      });
      added += item.quantity;
    });
    if (added > 0) {
      showToast(`Added ${added} item(s) from ${ord.orderNumber} to bag`);
      setCartOpen(true);
    }
  };

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const recommendedProducts = useMemo(
    () => products.filter((p) => !wishlist.includes(p.id)).slice(0, 3),
    [products, wishlist]
  );

  const totalSpent = useMemo(
    () => orders.reduce((sum, ord) => sum + (ord.total || 0), 0),
    [orders]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  if (!user) return null;

  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const latestOrder = orders[0] ?? null;

  const tabs: Array<{
    id: DashboardTab;
    label: string;
    badge?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', badge: orders.length, icon: PackageCheck },
    { id: 'wishlist', label: 'Wishlist', badge: wishlistProducts.length, icon: Heart },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  const activeTitle =
    activeTab === 'overview'
      ? 'Dashboard Overview'
      : activeTab === 'orders'
        ? 'Order History'
        : activeTab === 'wishlist'
          ? 'Saved Wishlist'
          : 'Account Profile';

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex flex-col justify-between h-full gap-6">
      <div className="space-y-6">
        {/* Bakehouse Brand Link (replaces top navbar on dashboard) */}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 pb-5 border-b border-[#222B4A]/10 leading-none group"
        >
          <img
            src="https://theaudiobooksnook.com/wp-content/uploads/2026/02/red-velvet-cheesecake-cake-red-velvet-cheesecake-article-37435-1.webp"
            alt="The Bakehouse logo"
            referrerPolicy="no-referrer"
            className="w-9 h-9 shrink-0 rounded-full object-cover border border-[#6B0F2B]/25 shadow-sm transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col items-start">
            <span className="text-[9px] font-semibold tracking-[0.38em] text-[#6B0F2B]">
              THE
            </span>
            <span className="font-serif text-lg font-semibold tracking-[0.04em] text-[#251319] mt-0.5">
              BAKEHOUSE
            </span>
          </div>
        </Link>

        {/* Dashboard Section Nav */}
        <div className="space-y-1.5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5C434A]/70">
            Dashboard
          </p>
          <nav aria-label="User dashboard sidebar" className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    onNavigate?.();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#6B0F2B] text-white shadow-soft'
                      : 'text-[#251319]/85 hover:bg-[#F4ECE6] hover:text-[#6B0F2B]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  {typeof tab.badge === 'number' && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#F4ECE6] text-[#6B0F2B]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick Store Shortcuts */}
        <div className="space-y-1.5 pt-2 border-t border-[#222B4A]/10">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5C434A]/70">
            Storefront
          </p>
          <Link
            href="/"
            onClick={onNavigate}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#251319]/85 hover:bg-[#F4ECE6] hover:text-[#6B0F2B] transition-colors"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Home</span>
          </Link>
          <Link
            href="/shop"
            onClick={onNavigate}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#251319]/85 hover:bg-[#F4ECE6] hover:text-[#6B0F2B] transition-colors"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>Browse Shop</span>
          </Link>
          <Link
            href="/collections"
            onClick={onNavigate}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#251319]/85 hover:bg-[#F4ECE6] hover:text-[#6B0F2B] transition-colors"
          >
            <Crown className="w-4 h-4 shrink-0" />
            <span>Wedding Atelier</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              setCartOpen(true);
            }}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#251319]/85 hover:bg-[#F4ECE6] hover:text-[#6B0F2B] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Your Bag</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#222B4A]/10 text-[#222B4A]">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Sign Out */}
      <div className="pt-4 border-t border-[#222B4A]/10">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            handleLogout();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#6B0F2B]/30 text-[#6B0F2B] hover:bg-[#6B0F2B] hover:text-white text-xs font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-[#FBF8F4] flex flex-col lg:flex-row">
      {/* Desktop Docked Full-Height Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 shrink-0 bg-white border-r border-[#222B4A]/10 sticky top-0 h-screen overflow-y-auto p-6">
        {sidebarContent()}
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#251319]/45 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              data-lenis-prevent
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 max-w-[84vw] h-full bg-white p-5 shadow-2xl overflow-y-auto overscroll-contain flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#222B4A]/10">
                <span className="font-serif text-lg font-semibold text-[#251319]">
                  Account Menu
                </span>
                <button
                  type="button"
                  aria-label="Close dashboard sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#F4ECE6]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1">{sidebarContent(() => setSidebarOpen(false))}</div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Width Dashboard Workspace */}
      <div className="flex-1 min-w-0 w-full p-5 sm:p-8 lg:p-10 space-y-8">
        {/* Clean Full-Width Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#222B4A]/10">
          <div className="flex items-start sm:items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard sidebar"
              className="lg:hidden p-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-[#251319] shadow-sm"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6B0F2B]">
                {activeTitle}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#251319] mt-0.5">
                Welcome back, {user.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label={`Open profile for ${user.name}`}
              title={`${user.name} (${user.email})`}
              className="w-10 h-10 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white font-serif text-base font-semibold flex items-center justify-center shadow-soft ring-2 ring-white transition-all hover:scale-105 shrink-0"
            >
              {initials}
            </button>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium shadow-soft transition-all"
            >
              Order Fresh Bakes
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="text-left rounded-2xl bg-white p-5 border border-[#222B4A]/10 shadow-soft hover:border-[#6B0F2B]/35 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C434A]">
                  Total Orders
                </span>
                <PackageCheck className="w-4 h-4 text-[#6B0F2B]" />
              </div>
              <p className="font-serif text-3xl font-semibold text-[#251319] mt-2">
                {loadingOrders ? '—' : orders.length}
              </p>
              <p className="text-[11px] text-[#6B0F2B] mt-1">View order history →</p>
            </button>

            <div className="rounded-2xl bg-white p-5 border border-[#222B4A]/10 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C434A]">
                  Total Spent
                </span>
                <Wallet className="w-4 h-4 text-[#C88E4B]" />
              </div>
              <p className="font-serif text-3xl font-semibold text-[#222B4A] mt-2">
                {loadingOrders ? '—' : formatINR(totalSpent)}
              </p>
              <p className="text-[11px] text-[#5C434A] mt-1">Across Bakehouse orders</p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('wishlist')}
              className="text-left rounded-2xl bg-white p-5 border border-[#222B4A]/10 shadow-soft hover:border-[#6B0F2B]/35 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C434A]">
                  Saved Wishlist
                </span>
                <Heart className="w-4 h-4 text-[#6B0F2B]" />
              </div>
              <p className="font-serif text-3xl font-semibold text-[#251319] mt-2">
                {wishlistProducts.length}
              </p>
              <p className="text-[11px] text-[#6B0F2B] mt-1">Quick-add favourites →</p>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="text-left rounded-2xl bg-white p-5 border border-[#222B4A]/10 shadow-soft hover:border-[#6B0F2B]/35 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C434A]">
                  Active Bag
                </span>
                <ShoppingBag className="w-4 h-4 text-[#346E3E]" />
              </div>
              <p className="font-serif text-3xl font-semibold text-[#251319] mt-2">
                {formatINR(cartSubtotal)}
              </p>
              <p className="text-[11px] text-[#346E3E] mt-1">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} ready to checkout →
              </p>
            </button>
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="tab-overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Latest Order Highlight */}
              <div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-7 border border-[#222B4A]/10 shadow-soft space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                    Latest Order
                  </h2>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#6B0F2B] hover:underline"
                    >
                      View all ({orders.length})
                    </button>
                  )}
                </div>

                {loadingOrders ? (
                  <div className="h-36 rounded-2xl bg-[#F4ECE6]/70 animate-pulse" />
                ) : !latestOrder ? (
                  <div className="p-6 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/8 text-center space-y-3">
                    <Sparkles className="w-7 h-7 mx-auto text-[#C88E4B]" />
                    <p className="font-serif text-xl text-[#251319]">
                      No orders placed yet
                    </p>
                    <p className="text-xs text-[#5C434A] max-w-sm mx-auto">
                      Treat yourself to our signature Blueberry Cheesecake or Parisian Macaron Box—delivered chilled across the city.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium"
                    >
                      Browse Shop
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#222B4A]">
                          {latestOrder.orderNumber}
                        </span>
                        <p className="text-xs text-[#5C434A] mt-0.5 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#6B0F2B]" />
                          {latestOrder.deliveryDate} · {latestOrder.timeSlot}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#346E3E]/15 text-[#346E3E] text-[11px] font-semibold uppercase tracking-wide">
                        {latestOrder.status}
                      </span>
                    </div>

                    {latestOrder.items && latestOrder.items.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#251319]/8">
                        {latestOrder.items.map((item, idx) => (
                          <div
                            key={`${item.productId}-${idx}`}
                            className="flex items-center justify-between text-xs text-[#251319]"
                          >
                            <span>
                              <strong>{item.quantity}×</strong> {item.shortName}{' '}
                              <span className="text-[#5C434A]">({item.weight})</span>
                            </span>
                            {item.unitPrice ? (
                              <span className="font-medium">
                                {formatINR(item.unitPrice * item.quantity)}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-[#251319]/10">
                      <div>
                        <p className="text-[11px] text-[#5C434A]">
                          {latestOrder.paymentMethod ?? 'Paid'}
                        </p>
                        <p className="text-base font-bold text-[#222B4A]">
                          {formatINR(latestOrder.total)}
                        </p>
                      </div>
                      {latestOrder.items && latestOrder.items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleReorder(latestOrder)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reorder Items
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Picks & Wishlist Snapshot */}
              <div className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-7 border border-[#222B4A]/10 shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                    Quick Cravings
                  </h2>
                  <Link
                    href="/shop"
                    className="text-xs font-semibold text-[#6B0F2B] hover:underline"
                  >
                    Full Menu
                  </Link>
                </div>

                <div className="space-y-3">
                  {(wishlistProducts.length > 0
                    ? wishlistProducts.slice(0, 3)
                    : recommendedProducts
                  ).map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-[#6B0F2B] font-semibold">
                          {p.category}
                        </p>
                        <p className="font-serif text-base font-medium text-[#251319] truncate">
                          {p.shortName}
                        </p>
                        <p className="text-xs font-semibold text-[#222B4A]">
                          {formatINR(p.basePrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setQuickViewProductId(p.id)}
                          aria-label={`Inspect ${p.shortName}`}
                          className="p-2 rounded-full bg-white border border-[#222B4A]/12 text-[#222B4A] hover:border-[#6B0F2B] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              product: p,
                              weight: '500 g',
                              eggless: p.isEgglessDefault ?? true,
                            })
                          }
                          aria-label={`Add ${p.shortName} to bag`}
                          className="p-2 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'orders' && (
            <motion.div
              key="tab-orders"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-white p-6 sm:p-8 border border-[#222B4A]/10 shadow-soft space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                  Order History
                </h2>
                <span className="text-xs font-medium text-[#5C434A]">
                  {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                </span>
              </div>

              {loadingOrders ? (
                <div className="space-y-3">
                  <div className="h-24 rounded-2xl bg-[#F4ECE6]/70 animate-pulse" />
                  <div className="h-24 rounded-2xl bg-[#F4ECE6]/70 animate-pulse" />
                </div>
              ) : orders.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <PackageCheck className="w-10 h-10 mx-auto text-[#6B0F2B]/50" />
                  <p className="font-serif text-xl text-[#251319]">
                    No orders found on this account yet
                  </p>
                  <Link
                    href="/shop"
                    className="inline-block px-6 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.orderNumber}
                      className="p-5 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/10 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="font-mono text-sm font-bold text-[#222B4A]">
                            {ord.orderNumber}
                          </span>
                          <p className="text-[#5C434A]">
                            Delivery: {ord.deliveryDate} · {ord.timeSlot}
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#346E3E]/15 text-[#346E3E] text-[10px] font-semibold uppercase tracking-wide">
                          {ord.status}
                        </span>
                      </div>

                      {ord.address && (
                        <p className="text-[#5C434A] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#6B0F2B] shrink-0" />
                          {ord.address}
                          {ord.pinCode ? ` — ${ord.pinCode}` : ''}
                        </p>
                      )}

                      <div className="pt-2.5 border-t border-[#251319]/8 flex flex-wrap items-center justify-between gap-3">
                        <p className="font-medium text-[#251319]">
                          {ord.items
                            ?.map(
                              (i) =>
                                `${i.quantity}× ${i.shortName} (${i.weight}${
                                  i.cakeMessage ? ` · "${i.cakeMessage}"` : ''
                                })`
                            )
                            .join(', ') || 'Patisserie Order'}
                        </p>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm font-bold text-[#222B4A]">
                            {formatINR(ord.total)}
                          </span>
                          {ord.items && ord.items.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleReorder(ord)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-[11px] font-medium transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Reorder
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'wishlist' && (
            <motion.div
              key="tab-wishlist"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-white p-6 sm:p-8 border border-[#222B4A]/10 shadow-soft space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                  Saved Wishlist
                </h2>
                <span className="text-xs text-[#6B0F2B] font-medium">
                  {wishlistProducts.length} saved
                </span>
              </div>

              {wishlistProducts.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Heart className="w-10 h-10 mx-auto text-[#6B0F2B]/45" />
                  <p className="font-serif text-xl text-[#251319]">
                    Your wishlist is empty
                  </p>
                  <Link
                    href="/shop"
                    className="inline-block px-6 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium"
                  >
                    Discover Creations
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/10 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#6B0F2B] font-semibold">
                          {p.category}
                        </p>
                        <h3 className="font-serif text-lg font-medium text-[#251319] mt-0.5">
                          {p.shortName}
                        </h3>
                        <p className="text-xs text-[#5C434A] mt-1 line-clamp-2">
                          {p.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#251319]/8">
                        <span className="text-sm font-bold text-[#222B4A]">
                          {formatINR(p.basePrice)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setQuickViewProductId(p.id)}
                            aria-label={`Inspect ${p.shortName}`}
                            className="p-2 rounded-full bg-white border border-[#222B4A]/12 text-[#222B4A] hover:border-[#6B0F2B]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                product: p,
                                weight: '500 g',
                                eggless: p.isEgglessDefault ?? true,
                              })
                            }
                            aria-label={`Add ${p.shortName} to bag`}
                            className="p-2 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            aria-label={`Remove ${p.shortName} from wishlist`}
                            className="p-2 rounded-full bg-[#F4ECE6] hover:bg-[#EADBE0] text-[#5C434A]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="tab-profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-white p-6 sm:p-8 border border-[#222B4A]/10 shadow-soft max-w-2xl space-y-5"
            >
              <h2 className="font-serif text-2xl font-semibold text-[#251319]">
                Account Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#5C434A] font-semibold">
                    Full Name
                  </p>
                  <p className="font-medium text-[#251319] mt-1">{user.name}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#5C434A] font-semibold">
                    Email Address
                  </p>
                  <p className="font-medium text-[#251319] mt-1">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/collections"
                  className="px-5 py-2.5 rounded-full bg-[#F4ECE6] hover:bg-[#EADCE0] text-[#251319] text-xs font-medium transition-colors"
                >
                  Explore Wedding Collections
                </Link>
                <Link
                  href="/contact"
                  className="px-5 py-2.5 rounded-full bg-[#F4ECE6] hover:bg-[#EADCE0] text-[#251319] text-xs font-medium transition-colors"
                >
                  Contact Atelier Support
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
