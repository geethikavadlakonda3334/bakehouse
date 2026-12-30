'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Crown, Sparkles } from 'lucide-react';
import { WeddingShowcase } from '@/components/showcase/WeddingShowcase';
import { useCacaoStore } from '@/store/useStore';
import { ProductCategory } from '@/data/products';

const CURATED_COLLECTIONS: Array<{
  title: string;
  subtitle: string;
  category: 'All' | ProductCategory;
  description: string;
  badge: string;
}> = [
  {
    title: 'Signature Celebration Cakes',
    subtitle: '500 g · 1 kg · 2 kg · Eggless',
    category: 'Cakes',
    description:
      'Hand-glazed Blueberry Cheesecake, 70% Belgian Chocolate Truffle, Red Velvet, and Fresh Fruit Chiffon.',
    badge: 'BESTSELLERS',
  },
  {
    title: 'Parisian Viennoiserie',
    subtitle: 'Laminated with Cultured Butter',
    category: 'Pastries',
    description:
      '27-layer crisp butter croissants, roasted almond frangipane croissants, and vanilla diplomat cream puffs.',
    badge: 'MORNING BAKE',
  },
  {
    title: 'Couture Macarons & Cupcakes',
    subtitle: 'Gift Boxes & Tasting Assortments',
    category: 'Macarons',
    description:
      'Silky ganache-filled French macarons and espresso-swirled chocolate crunch cupcakes for gifting.',
    badge: 'GIFTING',
  },
];

export default function CollectionsPage() {
  const setActiveCategory = useCacaoStore((s) => s.setActiveCategory);

  return (
    <div className="bg-[#FBF8F4]">
      <WeddingShowcase />

      <section className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-12">
          <p className="text-xs font-semibold tracking-[0.26em] uppercase text-[#6B0F2B] inline-flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" />
            Curated Edit
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#251319]">
            Explore Our Collections
          </h2>
          <p className="text-sm text-[#5C434A]">
            Every collection is baked in small batches using Belgian couverture, Madagascar vanilla bean, and seasonal fruit reductions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CURATED_COLLECTIONS.map((col, idx) => (
            <div
              key={col.title}
              className={`rounded-3xl border border-[#222B4A]/10 p-7 shadow-soft flex flex-col justify-between gap-6 ${
                idx === 0
                  ? 'bg-[#FAF3EF]'
                  : idx === 1
                    ? 'bg-[#FBF4E9]'
                    : 'bg-[#F3F4FA]'
              }`}
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1 rounded-full bg-white text-[#6B0F2B] shadow-sm">
                  <Sparkles className="w-3 h-3" />
                  {col.badge}
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#251319]">
                  {col.title}
                </h3>
                <p className="text-xs font-semibold text-[#222B4A]">{col.subtitle}</p>
                <p className="text-sm text-[#5C434A] leading-relaxed">
                  {col.description}
                </p>
              </div>

              <Link
                href="/shop"
                onClick={() => setActiveCategory(col.category)}
                className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium transition-colors"
              >
                Shop {col.category === 'All' ? 'Collection' : col.category}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
