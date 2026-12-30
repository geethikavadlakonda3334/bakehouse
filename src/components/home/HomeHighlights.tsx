'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCacaoStore } from '../../store/useStore';
import { ProductCard } from '../products/ProductCard';

const FEATURED_IDS = [
  'blueberry-cheesecake',
  'macaron-box',
  'almond-croissant',
];

export const HomeHighlights: React.FC = () => {
  const products = useCacaoStore((s) => s.products);
  const featured = products.filter((p) => FEATURED_IDS.includes(p.id));

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-8 lg:px-12 bg-[#FBF8F4]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.26em] uppercase text-[#6B0F2B]">
              Today’s Signature Bakes
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#251319]">
              Patisserie Highlights
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs sm:text-sm font-medium shadow-soft transition-all"
            >
              Explore Full Shop
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#222B4A]/10 hover:bg-[#222B4A]/18 text-[#222B4A] text-xs sm:text-sm font-medium transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#6B0F2B]" />
              Wedding Collections
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
