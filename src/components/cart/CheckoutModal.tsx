'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, CreditCard, ShieldCheck, Smartphone, Truck, X } from 'lucide-react';
import { useCacaoStore } from '../../store/useStore';
import { formatINR } from '../../data/products';

type PaymentMethod = 'UPI' | 'Card' | 'Cash on Delivery';

const TIME_SLOTS = [
  '10:00 AM – 1:00 PM',
  '1:00 PM – 4:00 PM',
  '4:00 PM – 7:00 PM',
  '7:00 PM – 9:00 PM',
];

export const CheckoutModal: React.FC = () => {
  const checkoutOpen = useCacaoStore((s) => s.checkoutOpen);
  const setCheckoutOpen = useCacaoStore((s) => s.setCheckoutOpen);
  const cart = useCacaoStore((s) => s.cart);
  const user = useCacaoStore((s) => s.user);
  const appliedCoupon = useCacaoStore((s) => s.appliedCoupon);
  const clearCart = useCacaoStore((s) => s.clearCart);

  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [name, setName] = useState(user?.name ?? '');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(todayISO);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.name && !name) {
      setName(user.name);
    }
  }, [user, name]);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    name: string;
    date: string;
    slot: string;
    payment: PaymentMethod;
    savedToDatabase: boolean;
  } | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  let discount = 0;
  if ((appliedCoupon === 'BAKE15' || appliedCoupon === 'CACAO15') && subtotal >= 1200) {
    discount = Math.round(subtotal * 0.15);
  } else if (appliedCoupon === 'BERRYBOX' && subtotal >= 1000) {
    discount = 100;
  }
  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryCost = afterDiscount >= 999 || afterDiscount === 0 ? 0 : 49;
  const total = afterDiscount + deliveryCost;

  const handleClose = () => {
    setCheckoutOpen(false);
    setConfirmedOrder(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (address.trim().length < 8) {
      setError('Please enter your complete delivery address.');
      return;
    }
    if (!/^\d{6}$/.test(pinCode.trim())) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          mobile: mobile.trim(),
          address: address.trim(),
          pinCode: pinCode.trim(),
          deliveryDate,
          timeSlot,
          paymentMethod,
          couponCode: appliedCoupon,
          items: cart.map((item) => ({
            productId: item.productId,
            weight: item.weight,
            eggless: item.eggless,
            cakeMessage: item.cakeMessage,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order. Please check your details.');
        setSubmitting(false);
        return;
      }

      setConfirmedOrder({
        orderId: data.order.orderNumber,
        total: data.order.total,
        name: data.order.customerName,
        date: data.order.deliveryDate,
        slot: data.order.timeSlot,
        payment: data.order.paymentMethod,
        savedToDatabase: Boolean(data.savedToDatabase),
      });
      clearCart();

      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6B4A36', '#F1DACB', '#D9A097', '#5A1226', '#2F3A5C'],
        });
      } catch {
        // Ignore if canvas-confetti is unavailable
      }
    } catch {
      setError('Network error while placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {checkoutOpen && (
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#251319]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl bg-[#FBF8F4] p-6 sm:p-8 shadow-2xl border border-[#222B4A]/12"
          >
            <button
              type="button"
              aria-label="Close checkout"
              onClick={handleClose}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#251319]/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {confirmedOrder ? (
              <div className="py-6 text-center space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#346E3E]/15 text-[#346E3E] flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6B0F2B]">
                    {confirmedOrder.savedToDatabase
                      ? 'Order Confirmed · Saved to Database'
                      : 'Order Confirmed (Offline Demo)'}
                  </p>
                  <h3 className="font-serif text-3xl font-semibold text-[#251319]">
                    Merci, {confirmedOrder.name}!
                  </h3>
                  <p className="text-sm text-[#5C434A]">
                    Our pastry chefs are preparing your Bakehouse order.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#222B4A]/12 text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#5C434A]">Order Reference</span>
                    <span className="font-mono font-semibold text-[#222B4A]">
                      {confirmedOrder.orderId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C434A]">Scheduled Delivery</span>
                    <span className="font-medium text-[#251319]">
                      {confirmedOrder.date} · {confirmedOrder.slot}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C434A]">Payment Mode</span>
                    <span className="font-medium text-[#251319]">
                      {confirmedOrder.payment}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#251319]/10 text-sm font-semibold">
                    <span>Total Paid / Due</span>
                    <span>{formatINR(confirmedOrder.total)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {user && (
                    <Link
                      href="/dashboard"
                      onClick={handleClose}
                      className="px-6 py-3 rounded-full border border-[#222B4A] text-[#222B4A] hover:bg-[#222B4A] hover:text-white text-sm font-medium transition-colors"
                    >
                      View My Orders
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-8 py-3 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-sm font-medium transition-colors"
                  >
                    Continue Exploring
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B0F2B] font-semibold">
                    Demo Checkout · No Real Payment
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#251319] mt-1">
                    Delivery & Payment
                  </h3>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-[#6B0F2B]/10 border border-[#6B0F2B]/20 text-xs text-[#6B0F2B] font-medium">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ananya Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      10-Digit Mobile
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#251319] mb-1">
                    Delivery Address
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat 402, Rosewood Enclave, Bandra West, Mumbai"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      6-Digit PIN Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="400050"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Delivery Date
                    </label>
                    <input
                      type="date"
                      required
                      min={todayISO}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#251319] mb-1">
                      Time Slot
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-xs sm:text-sm focus:outline-none focus:border-[#6B0F2B]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Payment Choice */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#251319]">
                    Payment Choice (Mock)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'UPI', icon: Smartphone },
                        { id: 'Card', icon: CreditCard },
                        { id: 'Cash on Delivery', icon: Truck },
                      ] as const
                    ).map(({ id, icon: Icon }) => {
                      const active = paymentMethod === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaymentMethod(id)}
                          className={`p-2.5 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                            active
                              ? 'bg-[#6B0F2B] text-white border-[#6B0F2B]'
                              : 'bg-white text-[#251319] border-[#222B4A]/15 hover:border-[#6B0F2B]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-center leading-tight">{id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#251319]/10 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-[#5C434A] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#346E3E]" />
                      Chilled delivery guarantee
                    </p>
                    <p className="text-lg font-semibold text-[#222B4A]">
                      Payable: {formatINR(total)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-7 py-3 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] disabled:opacity-60 text-white text-sm font-medium shadow-soft transition-colors"
                  >
                    {submitting ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
