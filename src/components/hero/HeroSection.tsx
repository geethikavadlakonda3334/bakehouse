'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { HERO_SLIDES } from '../../data/products';
import { useCacaoStore } from '../../store/useStore';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useInView } from '../../hooks/useInView';

const HeroCakeScene = dynamic(
  () => import('../../three/HeroCakeScene').then((m) => m.HeroCakeScene),
  { ssr: false }
);

function StaticHeroFallback({ title }: { title: string }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center p-6">
      <div className="relative w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-br from-[#F7F1E8] to-[#DFD3C3] shadow-elevated flex flex-col items-center justify-center border border-white/60">
        <div className="w-48 h-24 rounded-t-3xl bg-[#F7F0E3] shadow-inner relative overflow-hidden border-b-8 border-[#C49052]">
          <div className="absolute top-0 inset-x-0 h-5 bg-[#5A1226] rounded-b-2xl" />
        </div>
        <div className="w-60 h-4 rounded-full bg-[#FAF6F0] shadow-md -mt-1" />
        <p className="mt-4 font-serif text-sm text-[#6B4A36] tracking-wide">{title}</p>
      </div>
    </div>
  );
}

export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const isInView = useInView(sectionRef, '150px');

  const products = useCacaoStore((s) => s.products);
  const setActiveCategory = useCacaoStore((s) => s.setActiveCategory);
  const setSearchQuery = useCacaoStore((s) => s.setSearchQuery);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const currentSlide = HERO_SLIDES[0];
  const matchedProduct =
    products.find((p) => p.id === currentSlide.productId) ?? products[0];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[700px] sm:min-h-[720px] lg:min-h-[680px] xl:min-h-[740px] w-full overflow-hidden bg-gradient-to-br from-[#FCF9F5] via-[#F6ECE4] to-[#EDE0D8] pt-10 pb-14 lg:py-0 flex items-start lg:items-center"
    >
      {/* Cheesecake cream, berry compote & blueberry indigo ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-[560px] h-[560px] rounded-full bg-white/75 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-10 w-[440px] h-[440px] rounded-full bg-[#6B0F2B]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-12 w-[380px] h-[380px] rounded-full bg-[#222B4A]/8 blur-3xl"
      />

      {/* Full-bleed 3D Interactive Cheesecake Canvas (no rectangular box) */}
      <div className="absolute inset-0 w-full h-full z-0">
        {webglSupported ? (
          <HeroCakeScene
            slide={currentSlide}
            replayNonce={replayNonce}
            onReplayPour={() => setReplayNonce((n) => n + 1)}
            reducedMotion={reducedMotion}
            isInView={isInView}
            isMobile={isMobile}
          />
        ) : (
          <StaticHeroFallback title={matchedProduct.shortName} />
        )}
      </div>

      {/* Floating Left Typography Overlay */}
      <div className="pointer-events-none relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-12 pt-4 lg:pt-0">
        <div className="max-w-lg text-left space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="space-y-4"
            >
              <p className="text-xs sm:text-sm font-semibold tracking-[0.26em] uppercase text-[#6B0F2B]">
                {currentSlide.eyebrow}
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.6rem] xl:text-[4rem] leading-[1.06] font-semibold text-[#251319] tracking-tight">
                {currentSlide.titleLine1}
                <br />
                {currentSlide.titleLine2}
              </h1>

              <p className="text-base sm:text-lg text-[#5C434A] max-w-md leading-relaxed">
                {currentSlide.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/shop"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-sm font-medium tracking-wide shadow-soft hover:shadow-elevated transition-all duration-300 active:scale-[0.98]"
            >
              Order Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
