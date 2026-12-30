'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Gift,
  PackageCheck,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useCacaoStore } from '../../store/useStore';
import { formatINR } from '../../data/products';
import { AuthCard } from '../auth/AuthCard';

const OFFERS = [
  {
    code: 'BAKE15',
    title: '15% Off First Indulgence',
    desc: 'Valid on orders above ₹1,200 across cakes & macaron boxes.',
    badge: 'POPULAR',
  },
  {
    code: 'BERRYBOX',
    title: 'Free Berry Macaron Upgrade',
    desc: 'Flat ₹100 off when pairing any 500 g cake with a Macaron Box.',
    badge: 'BUNDLE',
  },
  {
    code: 'FREEDEL999',
    title: 'Complimentary City Delivery',
    desc: 'Zero delivery fee automatically unlocked above ₹999.',
    badge: 'AUTO',
  },
];

export const FloatingUI: React.FC = () => {
  const products = useCacaoStore((s) => s.products);
  const user = useCacaoStore((s) => s.user);
  const setUser = useCacaoStore((s) => s.setUser);
  const offersOpen = useCacaoStore((s) => s.offersOpen);
  const setOffersOpen = useCacaoStore((s) => s.setOffersOpen);
  const setCartOpen = useCacaoStore((s) => s.setCartOpen);
  const loginOpen = useCacaoStore((s) => s.loginOpen);
  const setLoginOpen = useCacaoStore((s) => s.setLoginOpen);
  const pendingCheckoutAfterLogin = useCacaoStore(
    (s) => s.pendingCheckoutAfterLogin
  );
  const setPendingCheckoutAfterLogin = useCacaoStore(
    (s) => s.setPendingCheckoutAfterLogin
  );
  const toastMessage = useCacaoStore((s) => s.toastMessage);
  const clearToast = useCacaoStore((s) => s.clearToast);
  const flyPayload = useCacaoStore((s) => s.flyPayload);
  const clearFly = useCacaoStore((s) => s.clearFly);
  const applyCoupon = useCacaoStore((s) => s.applyCoupon);
  const appliedCoupon = useCacaoStore((s) => s.appliedCoupon);
  const showToast = useCacaoStore((s) => s.showToast);
  const addToCart = useCacaoStore((s) => s.addToCart);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [userOrders, setUserOrders] = useState<
    Array<{
      orderNumber: string;
      total: number;
      deliveryDate: string;
      timeSlot: string;
      status: string;
    }>
  >([]);

  // Fetch user order history when account modal opens while signed in
  useEffect(() => {
    if (!loginOpen || !user) return;
    fetch('/api/orders')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.orders)) {
          setUserOrders(data.orders);
        }
      })
      .catch(() => {});
  }, [loginOpen, user]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => clearToast(), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage, clearToast]);

  // Clear fly-to-cart particle after flight
  useEffect(() => {
    if (!flyPayload) return;
    const timer = setTimeout(() => clearFly(), 750);
    return () => clearTimeout(timer);
  }, [flyPayload, clearFly]);

  // Calculate target cart coords for fly animation
  const getCartTargetCoords = () => {
    const el = document.getElementById('nav-cart-target');
    if (!el) return { x: window.innerWidth - 60, y: 40 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const handleApplyOffer = (code: string) => {
    if (appliedCoupon === code) {
      applyCoupon(null);
      showToast(`Removed offer code ${code}`);
      return;
    }
    applyCoupon(code);
    setCopiedCode(code);
    showToast(`Applied offer code ${code}`);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setUserOrders([]);
    showToast('Signed out');
  };

  const targetCoords = flyPayload ? getCartTargetCoords() : { x: 0, y: 0 };

  return (
    <>
      {/* Fly to cart animated droplet */}
      <AnimatePresence>
        {flyPayload && (
          <motion.div
            key={flyPayload.id}
            initial={{
              position: 'fixed',
              left: flyPayload.startX - 12,
              top: flyPayload.startY - 12,
              scale: 1,
              opacity: 1,
              zIndex: 9999,
            }}
            animate={{
              left: targetCoords.x - 10,
              top: targetCoords.y - 10,
              scale: 0.45,
              opacity: 0.15,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: flyPayload.color }}
            className="pointer-events-none w-6 h-6 rounded-full shadow-lg border-2 border-white"
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#222B4A] text-[#FBF8F4] px-5 py-3 rounded-full shadow-elevated flex items-center gap-2.5 text-xs sm:text-sm font-medium border border-white/15"
          >
            <Sparkles className="w-4 h-4 text-[#E4B878] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vertical "Limited Offers" Tab on Right Edge */}
      <button
        type="button"
        onClick={() => setOffersOpen(true)}
        aria-label="Open limited offers drawer"
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-[#6B0F2B] hover:bg-[#500A1F] text-white px-2 py-4 rounded-l-xl shadow-elevated flex flex-col items-center gap-2 transition-all hover:pr-3"
      >
        <Tag className="w-3.5 h-3.5 text-[#F5E4E1]" />
        <span className="writing-vertical text-[11px] font-medium tracking-[0.18em] uppercase rotate-180">
          Limited Offers
        </span>
      </button>

      {/* Limited Offers Side Drawer */}
      <AnimatePresence>
        {offersOpen && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#251319]/45 backdrop-blur-sm flex justify-end"
            onClick={() => setOffersOpen(false)}
          >
            <motion.aside
              data-lenis-prevent
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#FBF8F4] h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto overscroll-contain"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#251319]/10">
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-[#6B0F2B]" />
                    <h3 className="font-serif text-xl font-semibold text-[#251319]">
                      Limited Patisserie Offers
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label="Close offers drawer"
                    onClick={() => setOffersOpen(false)}
                    className="p-1.5 rounded-full hover:bg-[#251319]/10"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-5 space-y-3.5">
                  {OFFERS.map((offer) => {
                    const isApplied = appliedCoupon === offer.code;
                    return (
                      <div
                        key={offer.code}
                        className="p-4 rounded-2xl bg-white border border-[#222B4A]/12 shadow-sm space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#F5E4E1] text-[#6B0F2B]">
                            {offer.badge}
                          </span>
                          <span className="text-xs font-mono font-semibold text-[#222B4A]">
                            {offer.code}
                          </span>
                        </div>
                        <h4 className="font-serif text-base font-semibold text-[#251319]">
                          {offer.title}
                        </h4>
                        <p className="text-xs text-[#5C434A] leading-relaxed">
                          {offer.desc}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleApplyOffer(offer.code)}
                          className={`w-full mt-1 py-2 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                            isApplied
                              ? 'bg-[#346E3E] text-white'
                              : 'bg-[#6B0F2B] hover:bg-[#500A1F] text-white'
                          }`}
                        >
                          {copiedCode === offer.code || isApplied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              {isApplied ? 'Applied to Bag' : 'Applied!'}
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Apply {offer.code}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Chef's Combo Quick Add */}
                {(() => {
                  const duoCake =
                    products.find((p) => p.id === 'blueberry-cheesecake') ?? products[0];
                  const duoMacaron =
                    products.find((p) => p.id === 'macaron-box') ?? products[7];
                  return (
                    <div className="mt-6 p-4 rounded-2xl bg-[#F4ECE6] border border-[#6B0F2B]/15 space-y-2">
                      <p className="text-[11px] uppercase tracking-widest text-[#6B0F2B] font-semibold">
                        Chef’s Today Highlight
                      </p>
                      <p className="font-serif text-base font-semibold text-[#251319]">
                        {duoCake?.shortName} + {duoMacaron?.shortName}
                      </p>
                      <p className="text-xs text-[#5C434A]">
                        Qualifies instantly for Free City Delivery above ₹999.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (duoCake) {
                            addToCart({ product: duoCake, weight: '500 g', eggless: true });
                          }
                          if (duoMacaron) {
                            addToCart({ product: duoMacaron });
                          }
                          setOffersOpen(false);
                          setCartOpen(true);
                        }}
                        className="w-full py-2.5 rounded-full bg-[#222B4A] hover:bg-[#6B0F2B] text-white text-xs font-medium transition-colors"
                      >
                        Add Duo (
                        {formatINR(
                          (duoCake?.basePrice ?? 899) + (duoMacaron?.basePrice ?? 549)
                        )}
                        )
                      </button>
                    </div>
                  );
                })()}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mock Login Modal */}
      <AnimatePresence>
        {loginOpen && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#251319]/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => {
              setLoginOpen(false);
              setPendingCheckoutAfterLogin(false);
            }}
          >
            <motion.div
              data-lenis-prevent
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl bg-[#FBF8F4] p-6 sm:p-7 shadow-2xl border border-[#222B4A]/12"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-[#6B0F2B]" />
                  <h3 className="font-serif text-2xl font-semibold text-[#251319]">
                    {user ? `Hello, ${user.name}` : 'Account'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoginOpen(false);
                    setPendingCheckoutAfterLogin(false);
                  }}
                  className="p-1.5 rounded-full hover:bg-[#251319]/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {user ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-white border border-[#222B4A]/12 text-xs text-[#5C434A]">
                    Signed in as <strong className="text-[#251319]">{user.email}</strong>.
                  </div>

                  <div
                    data-lenis-prevent
                    className="space-y-2 max-h-52 overflow-y-auto overscroll-contain"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6B0F2B] flex items-center gap-1.5">
                      <PackageCheck className="w-3.5 h-3.5" />
                      Recent Orders
                    </p>
                    {userOrders.length === 0 ? (
                      <p className="text-xs text-[#5C434A]">
                        No orders placed on this account yet.
                      </p>
                    ) : (
                      userOrders.map((ord) => (
                        <div
                          key={ord.orderNumber}
                          className="p-3 rounded-xl bg-white border border-[#222B4A]/10 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-mono font-semibold text-[#222B4A]">
                              {ord.orderNumber}
                            </p>
                            <p className="text-[11px] text-[#5C434A]">
                              {ord.deliveryDate} · {ord.timeSlot}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[#251319]">
                              {formatINR(ord.total)}
                            </p>
                            <span className="text-[10px] uppercase tracking-wide text-[#346E3E] font-medium">
                              {ord.status}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-2.5 rounded-full border border-[#6B0F2B] text-[#6B0F2B] text-sm font-medium hover:bg-[#6B0F2B] hover:text-white transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <AuthCard
                  instanceId="modal"
                  compact
                  noticeText={
                    pendingCheckoutAfterLogin
                      ? 'Sign in or create an account to continue to checkout.'
                      : null
                  }
                  onSuccess={() => setLoginOpen(false)}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
