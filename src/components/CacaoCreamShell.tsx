'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './layout/Navbar';
import { QuickViewModal } from './products/QuickViewModal';
import { Footer } from './layout/Footer';
import { CartDrawer } from './cart/CartDrawer';
import { CheckoutModal } from './cart/CheckoutModal';
import { FloatingUI } from './ui/FloatingUI';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useCacaoStore } from '../store/useStore';
import { Product } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

export const CacaoCreamShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const user = useCacaoStore((s) => s.user);
  const setUser = useCacaoStore((s) => s.setUser);
  const setWishlist = useCacaoStore((s) => s.setWishlist);
  const setProducts = useCacaoStore((s) => s.setProducts);

  const cartOpen = useCacaoStore((s) => s.cartOpen);
  const checkoutOpen = useCacaoStore((s) => s.checkoutOpen);
  const offersOpen = useCacaoStore((s) => s.offersOpen);
  const loginOpen = useCacaoStore((s) => s.loginOpen);
  const bespokeOpen = useCacaoStore((s) => s.bespokeOpen);
  const quickViewProductId = useCacaoStore((s) => s.quickViewProductId);

  const hasOpenOverlay =
    cartOpen ||
    checkoutOpen ||
    offersOpen ||
    loginOpen ||
    bespokeOpen ||
    Boolean(quickViewProductId);

  useEffect(() => {
    useCacaoStore.persist.rehydrate();

    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser({
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
          });
          if (Array.isArray(data.user.wishlist) && data.user.wishlist.length > 0) {
            setWishlist(data.user.wishlist);
          }
        }
      })
      .catch(() => {});

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Product[] } | null) => {
        if (data?.products && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, [setUser, setWishlist, setProducts]);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause Lenis and lock background body scroll while any modal or drawer is open
  useEffect(() => {
    if (hasOpenOverlay) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [hasOpenOverlay]);

  const hideNavbar =
    (pathname === '/dashboard' && Boolean(user)) ||
    (pathname === '/account' && Boolean(user));

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F4] text-[#251319]">
      {!hideNavbar && <Navbar />}
      <main className="flex-1">{children}</main>
      {!hideNavbar && <Footer />}
      <QuickViewModal />
      <CartDrawer />
      <CheckoutModal />
      <FloatingUI />
    </div>
  );
};
