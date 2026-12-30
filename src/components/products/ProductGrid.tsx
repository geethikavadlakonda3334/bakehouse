'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProductCategory, filterProductsByQuery } from '../../data/products';
import { useCacaoStore } from '../../store/useStore';
import { ProductCard } from './ProductCard';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Cakes',
  'Pastries',
  'Macarons',
  'Cupcakes',
];

const ITEMS_PER_PAGE = 6;

export const ProductGrid: React.FC = () => {
  const products = useCacaoStore((s) => s.products);
  const activeCategory = useCacaoStore((s) => s.activeCategory);
  const setActiveCategory = useCacaoStore((s) => s.setActiveCategory);
  const searchQuery = useCacaoStore((s) => s.searchQuery);
  const setSearchQuery = useCacaoStore((s) => s.setSearchQuery);

  const [page, setPage] = useState(0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim();
    if (q) {
      return filterProductsByQuery(products, q);
    }
    if (activeCategory === 'All') {
      return products;
    }
    return products.filter((product) => product.category === activeCategory);
  }, [products, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));

  useEffect(() => {
    setPage(0);
  }, [activeCategory, searchQuery]);

  const visibleProducts = filteredProducts.slice(
    page * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  const handlePrev = () => setPage((p) => (p - 1 + totalPages) % totalPages);
  const handleNext = () => setPage((p) => (p + 1) % totalPages);

  return (
    <section
      id="creations"
      className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 bg-[#FBF8F4]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Centered Header */}
        <div className="text-center max-w-xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold tracking-[0.26em] uppercase text-[#6B0F2B]">
            Crafted Fresh Daily
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#251319]">
            Our Bakery Creations
          </h2>
          <p className="text-sm text-[#5C434A]">
            Hand-glazed cheesecakes, French laminated viennoiserie, and bespoke celebratory cakes.
          </p>
        </div>

        {/* Category Filter Chips */}
        <div
          role="tablist"
          aria-label="Filter bakery products by category"
          className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {CATEGORIES.map((cat) => {
            const active = !searchQuery.trim() && activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory(cat);
                }}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-[#6B0F2B] text-white shadow-soft'
                    : 'bg-[#F4ECE6] text-[#251319]/85 hover:bg-[#E7D8DE]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Active Search Results Indicator */}
        {searchQuery.trim() && (
          <div className="mt-6 flex items-center justify-center gap-3 text-xs sm:text-sm text-[#5C434A]">
            <span>
              Showing <strong>{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'} for “
              <strong className="text-[#251319]">{searchQuery.trim()}</strong>”
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-3 py-1 rounded-full bg-[#F4ECE6] hover:bg-[#E7D8DE] text-[#6B0F2B] text-xs font-medium transition-colors"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Grid with Side Previous/Next Arrows */}
        <div className="relative mt-10">
          {totalPages > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous products page"
                className="hidden xl:flex absolute -left-14 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-[#222B4A]/15 shadow-soft hover:bg-[#6B0F2B] hover:text-white text-[#251319] items-center justify-center transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next products page"
                className="hidden xl:flex absolute -right-14 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-[#222B4A]/15 shadow-soft hover:bg-[#6B0F2B] hover:text-white text-[#251319] items-center justify-center transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {visibleProducts.length === 0 ? (
            <div className="py-16 text-center rounded-2xl bg-[#F4ECE6]/75 border border-[#222B4A]/10 space-y-3">
              <SearchX className="w-10 h-10 mx-auto text-[#6B0F2B]/60" />
              <p className="font-serif text-xl text-[#251319]">
                No creations matched "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="px-5 py-2 rounded-full bg-[#6B0F2B] text-white text-xs font-medium"
              >
                Show All Creations
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeCategory}-${page}-${searchQuery}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7"
              >
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-9 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous page"
              className="w-9 h-9 rounded-full bg-white border border-[#222B4A]/15 shadow-sm hover:bg-[#6B0F2B] hover:text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Page ${idx + 1}`}
                  onClick={() => setPage(idx)}
                  className={`h-2 rounded-full transition-all ${
                    page === idx
                      ? 'w-6 bg-[#6B0F2B]'
                      : 'w-2 bg-[#6B0F2B]/28 hover:bg-[#6B0F2B]/55'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next page"
              className="w-9 h-9 rounded-full bg-white border border-[#222B4A]/15 shadow-sm hover:bg-[#6B0F2B] hover:text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
