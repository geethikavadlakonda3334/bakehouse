'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useCacaoStore } from '../../store/useStore';
import { formatINR } from '../../data/products';

const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_FEE = 49;

export const CartDrawer: React.FC = () => {
  const user = useCacaoStore((s) => s.user);
  const cart = useCacaoStore((s) => s.cart);
  const cartOpen = useCacaoStore((s) => s.cartOpen);
  const setCartOpen = useCacaoStore((s) => s.setCartOpen);
  const setCheckoutOpen = useCacaoStore((s) => s.setCheckoutOpen);
  const setLoginOpen = useCacaoStore((s) => s.setLoginOpen);
  const setPendingCheckoutAfterLogin = useCacaoStore(
    (s) => s.setPendingCheckoutAfterLogin
  );
  const updateQuantity = useCacaoStore((s) => s.updateQuantity);
  const removeFromCart = useCacaoStore((s) => s.removeFromCart);
  const clearCart = useCacaoStore((s) => s.clearCart);
  const appliedCoupon = useCacaoStore((s) => s.appliedCoupon);
  const applyCoupon = useCacaoStore((s) => s.applyCoupon);
  const showToast = useCacaoStore((s) => s.showToast);

  const [promoInput, setPromoInput] = useState('');

  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  let discount = 0;
  if ((appliedCoupon === 'BAKE15' || appliedCoupon === 'CACAO15') && subtotal >= 1200) {
    discount = Math.round(subtotal * 0.15);
  } else if (appliedCoupon === 'BERRYBOX' && subtotal >= 1000) {
    discount = 100;
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const qualifiesFreeDelivery = afterDiscount >= FREE_DELIVERY_THRESHOLD || afterDiscount === 0;
  const deliveryCost = qualifiesFreeDelivery ? 0 : DELIVERY_FEE;
  const total = afterDiscount + deliveryCost;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - afterDiscount);
  const progressPct = Math.min(100, (afterDiscount / FREE_DELIVERY_THRESHOLD) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'BAKE15' || code === 'CACAO15' || code === 'BERRYBOX' || code === 'FREEDEL999') {
      applyCoupon(code);
      setPromoInput('');
      showToast(`Applied code ${code}`);
    } else {
      showToast('Try BAKE15, BERRYBOX, or FREEDEL999');
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#251319]/50 backdrop-blur-sm flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FBF8F4] h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#222B4A]/10 flex items-center justify-between bg-[#F4ECE6]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#6B0F2B]" />
                <h2 className="font-serif text-xl font-semibold text-[#251319]">
                  Your Patisserie Bag
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      showToast('Cleared patisserie bag');
                    }}
                    className="text-[11px] font-medium text-[#6B0F2B] hover:underline px-2 py-1"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close bag"
                  onClick={() => setCartOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#251319]/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Free Delivery Progress */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#FAF5F0] border-b border-[#222B4A]/8 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-[#251319]">
                  {qualifiesFreeDelivery ? (
                    <span className="flex items-center gap-1.5 text-[#346E3E]">
                      <Sparkles className="w-3.5 h-3.5" />
                      Complimentary city delivery unlocked!
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatINR(remainingForFree)}</strong> more for free
                      delivery
                    </span>
                  )}
                  <span className="text-[#6B0F2B] font-semibold">₹999</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/95 overflow-hidden">
                  <div
                    className="h-full bg-[#6B0F2B] transition-all duration-500 rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain px-6 py-4 space-y-3.5"
            >
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#F4ECE6] flex items-center justify-center text-[#6B0F2B]">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-serif text-xl text-[#251319]">
                      Your bag is empty
                    </p>
                    <p className="text-xs text-[#5C434A] max-w-xs">
                      Explore our freshly glazed cheesecakes, macarons, and croissants.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium transition-colors"
                  >
                    Browse Creations
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="p-4 rounded-2xl bg-white border border-[#222B4A]/10 shadow-sm flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <h4 className="font-serif text-base font-medium text-[#251319] truncate">
                        {item.shortName}
                      </h4>
                      <p className="text-[11px] text-[#6B0F2B]">
                        {item.weight}
                        {item.category === 'Cakes' || item.category === 'Cupcakes'
                          ? ` · ${item.eggless ? 'Eggless' : 'Classic'}`
                          : ''}
                      </p>
                      {item.cakeMessage && (
                        <p className="text-[11px] italic text-[#5C434A] bg-[#F4ECE6] px-2 py-0.5 rounded-md inline-block">
                          “{item.cakeMessage}”
                        </p>
                      )}
                      <div className="flex items-center gap-3 pt-2">
                        <div className="inline-flex items-center bg-[#F4ECE6] rounded-full px-1.5 py-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.shortName}`}
                            onClick={() => updateQuantity(item.key, -1)}
                            className="p-1 rounded-full hover:bg-white transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.shortName}`}
                            onClick={() => updateQuantity(item.key, 1)}
                            className="p-1 rounded-full hover:bg-white transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.shortName}`}
                          onClick={() => removeFromCart(item.key)}
                          className="text-[#5C434A]/60 hover:text-[#6B0F2B] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-[#222B4A]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                      <p className="text-[10px] text-[#5C434A]">
                        {formatINR(item.unitPrice)} each
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals */}
            {cart.length > 0 && (
              <div className="p-6 bg-white border-t border-[#222B4A]/10 space-y-3">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between text-xs bg-[#F5E4E1] px-3 py-1.5 rounded-lg text-[#6B0F2B]">
                    <span>
                      Coupon <strong>{appliedCoupon}</strong>{' '}
                      {appliedCoupon === 'FREEDEL999'
                        ? qualifiesFreeDelivery
                          ? 'free delivery unlocked'
                          : `(add ${formatINR(remainingForFree)} more)`
                        : discount > 0
                          ? 'applied'
                          : '(min spend not met)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyCoupon(null)}
                      className="underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex items-center gap-2">
                    <div className="flex-1 flex items-center gap-1.5 bg-[#F4ECE6] rounded-full px-3 py-1.5 border border-[#222B4A]/10">
                      <Tag className="w-3.5 h-3.5 text-[#6B0F2B]" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (e.g. BAKE15)"
                        className="bg-transparent text-xs text-[#251319] focus:outline-none w-full"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-full bg-[#222B4A] hover:bg-[#6B0F2B] text-white text-xs font-medium transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5C434A]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#346E3E] font-medium">
                      <span>Offer Discount</span>
                      <span>−{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C434A]">
                    <span>City Delivery</span>
                    <span>
                      {deliveryCost === 0 ? (
                        <span className="text-[#346E3E] font-medium">Free</span>
                      ) : (
                        formatINR(deliveryCost)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#251319] pt-2 border-t border-[#222B4A]/10">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    if (!user) {
                      setPendingCheckoutAfterLogin(true);
                      showToast('Please sign in to proceed to checkout');
                      setLoginOpen(true);
                      return;
                    }
                    setCheckoutOpen(true);
                  }}
                  className="w-full py-3.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-sm font-medium shadow-soft flex items-center justify-center gap-2 transition-all"
                >
                  {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
