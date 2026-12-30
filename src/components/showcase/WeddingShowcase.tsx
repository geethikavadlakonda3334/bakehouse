'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { formatINR } from '../../data/products';
import { useCacaoStore } from '../../store/useStore';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useInView } from '../../hooks/useInView';

gsap.registerPlugin(ScrollTrigger);

const WeddingShowcaseCanvas = dynamic(
  () =>
    import('../../three/WeddingShowcaseCanvas').then(
      (m) => m.WeddingShowcaseCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center text-[#6B4A36] font-serif text-lg">
        Loading Couture Wedding Cake...
      </div>
    ),
  }
);

export const WeddingShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0);

  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const isInView = useInView(sectionRef, '200px');
  const [isMobile, setIsMobile] = useState(false);

  const products = useCacaoStore((s) => s.products);
  const bespokeOpen = useCacaoStore((s) => s.bespokeOpen);
  const setBespokeOpen = useCacaoStore((s) => s.setBespokeOpen);
  const addToCart = useCacaoStore((s) => s.addToCart);
  const setCartOpen = useCacaoStore((s) => s.setCartOpen);

  // Bespoke modal options
  const [tiers, setTiers] = useState<'2 Tiers (2 kg)' | '3 Tiers (3 kg)' | '4 Tiers (5 kg)'>(
    '3 Tiers (3 kg)'
  );
  const [flavour, setFlavour] = useState('Rose Champagne Couture');
  const [floral, setFloral] = useState('Blush Sugar Roses');
  const [monogram, setMonogram] = useState('');

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const weddingProduct =
    products.find((p) => p.id === 'three-tier-wedding-cake') ?? products[5];

  const tierCount: 2 | 3 | 4 =
    tiers === '2 Tiers (2 kg)' ? 2 : tiers === '4 Tiers (5 kg)' ? 4 : 3;

  const tierPrice =
    tierCount === 2 ? 4299 : tierCount === 4 ? 8999 : 5999;

  const cakeOptions = useMemo(
    () => ({ tierCount, flavour, floral }),
    [tierCount, flavour, floral]
  );

  const handleOrderBespoke = (e: React.FormEvent) => {
    e.preventDefault();
    const note = `${flavour} · ${floral}${monogram.trim() ? ` · "${monogram.trim()}"` : ''}`;
    addToCart({
      product: weddingProduct,
      customWeightLabel: tiers,
      customPrice: tierPrice,
      eggless: true,
      cakeMessage: note,
      quantity: 1,
    });
    setBespokeOpen(false);
    setTimeout(() => setCartOpen(true), 220);
  };

  return (
    <section
      id="wedding-showcase"
      ref={sectionRef}
      className="relative w-full h-[600px] sm:h-[640px] lg:h-[680px] overflow-hidden bg-gradient-to-br from-[#FCF9F5] via-[#F4E9E3] to-[#EADAD3]"
    >
      {/* Warm spotlight & subtle berry/gold ambient glow behind cake */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_64%_48%,rgba(255,253,249,0.92)_0%,rgba(234,218,211,0)_62%)]"
      />

      {/* Full-bleed 3D Interactive Couture Cake Stage */}
      <div className="absolute inset-0">
        {webglSupported ? (
          <WeddingShowcaseCanvas
            scrollProgressRef={scrollProgressRef}
            reducedMotion={reducedMotion}
            isInView={isInView}
            isMobile={isMobile}
            cakeOptions={cakeOptions}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center space-y-2">
              <p className="font-serif text-3xl text-[#251319]">
                Three-Tier Bespoke Wedding Cake
              </p>
              <p className="text-sm text-[#5C434A]">
                Hand-piped Swiss meringue & sugar roses
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Editorial Overlay + Live Cake Designer Preview Controls */}
      <div className="pointer-events-none relative z-10 max-w-7xl mx-auto h-full px-6 sm:px-10 flex flex-col justify-between py-10 sm:py-12">
        <div className="max-w-md space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6B0F2B] shadow-sm">
            <Sparkles className="w-3 h-3" />
            Couture Celebrations
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#251319] leading-[1.08]">
            Bespoke Wedding Atelier
          </h1>
          <p className="text-xs sm:text-sm text-[#5C434A] max-w-sm leading-relaxed">
            Piped Swiss meringue tiers, 24K gold leaf collars, and cascading sugar blooms crafted to match your celebration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBespokeOpen(true)}
            className="pointer-events-auto inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-sm font-medium shadow-elevated transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Design Your Cake
          </button>
        </div>
      </div>

      {/* Bespoke Wedding Cake Designer Modal */}
      <AnimatePresence>
        {bespokeOpen && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#251319]/55 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setBespokeOpen(false)}
          >
            <motion.div
              data-lenis-prevent
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl bg-[#FBF8F4] p-6 sm:p-8 shadow-2xl border border-[#222B4A]/12"
            >
              <button
                type="button"
                aria-label="Close bespoke cake designer"
                onClick={() => setBespokeOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#251319]/10"
              >
                <X className="w-4 h-4" />
              </button>

              <form onSubmit={handleOrderBespoke} className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#6B0F2B]">
                    Bespoke Atelier
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#251319] mt-1">
                    Design Your Wedding Cake
                  </h3>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#251319]/75">
                    Select Tier Size
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      ['2 Tiers (2 kg)', '3 Tiers (3 kg)', '4 Tiers (5 kg)'] as const
                    ).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTiers(opt)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-medium border transition-all ${
                          tiers === opt
                            ? 'bg-[#6B0F2B] text-white border-[#6B0F2B]'
                            : 'bg-white text-[#251319] border-[#222B4A]/15'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#251319]/75 mb-1">
                      Sponge & Cream
                    </label>
                    <select
                      value={flavour}
                      onChange={(e) => setFlavour(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-xs sm:text-sm focus:outline-none focus:border-[#6B0F2B]"
                    >
                      <option>Rose Champagne Couture</option>
                      <option>Pistachio & Mint Blossom</option>
                      <option>Midnight Lavender & Indigo</option>
                      <option>Belgian Cocoa & Gold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#251319]/75 mb-1">
                      Floral Accent
                    </label>
                    <select
                      value={floral}
                      onChange={(e) => setFloral(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-xs sm:text-sm focus:outline-none focus:border-[#6B0F2B]"
                    >
                      <option>Blush Sugar Roses</option>
                      <option>Ivory Peonies & Gold Leaf</option>
                      <option>Wild Lavender & Berries</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#251319]/75 mb-1">
                    Couple Monogram / Plaque (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={monogram}
                    onChange={(e) => setMonogram(e.target.value)}
                    placeholder="e.g. A & R · Forever"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm focus:outline-none focus:border-[#6B0F2B]"
                  />
                </div>

                <div className="pt-3 border-t border-[#251319]/10 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-[#5C434A]">100% Eggless Couture</p>
                    <p className="text-xl font-semibold text-[#222B4A]">
                      {formatINR(tierPrice)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="px-7 py-3 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-sm font-medium shadow-soft transition-colors"
                  >
                    Add Custom Cake to Bag
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
