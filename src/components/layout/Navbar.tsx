'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCacaoStore } from '../../store/useStore';
import { filterProductsByQuery, formatINR } from '../../data/products';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  const user = useCacaoStore((s) => s.user);
  const products = useCacaoStore((s) => s.products);
  const cart = useCacaoStore((s) => s.cart);
  const searchQuery = useCacaoStore((s) => s.searchQuery);
  const setSearchQuery = useCacaoStore((s) => s.setSearchQuery);
  const setActiveCategory = useCacaoStore((s) => s.setActiveCategory);
  const setQuickViewProductId = useCacaoStore((s) => s.setQuickViewProductId);
  const setCartOpen = useCacaoStore((s) => s.setCartOpen);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return filterProductsByQuery(products, searchQuery);
  }, [products, searchQuery]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Collections', href: '/collections' },
    { label: 'Contact', href: '/contact' },
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setActiveCategory('All');
    setSearchFocused(true);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setSearchFocused(false);
    setActiveCategory('All');
    if (pathname !== '/shop') {
      router.push('/shop');
    }
  };

  const isAccountActive =
    pathname === '/account' || pathname === '/login' || pathname === '/dashboard';

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled || pathname !== '/'
            ? 'bg-[#FBF8F4]/92 backdrop-blur-md shadow-[0_6px_24px_-12px_rgba(37,19,25,0.16)] border-b border-[#222B4A]/10'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 h-[74px] flex items-center justify-between gap-4">
          {/* Left Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 leading-none group shrink-0"
          >
            <img
              src="https://theaudiobooksnook.com/wp-content/uploads/2026/02/red-velvet-cheesecake-cake-red-velvet-cheesecake-article-37435-1.webp"
              alt="The Bakehouse logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 shrink-0 rounded-full object-cover border border-[#6B0F2B]/25 shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col items-start">
              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.38em] text-[#6B0F2B]">
                THE
              </span>
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.04em] text-[#251319] mt-0.5">
                BAKEHOUSE
              </span>
            </div>
          </Link>

          {/* Center Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#251319]/85"
          >
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`hover:text-[#6B0F2B] transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[#6B0F2B] after:transition-all ${
                    active
                      ? 'text-[#6B0F2B] font-semibold after:w-full'
                      : 'after:w-0 hover:after:w-full'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Pill Search + Cart Bag + Mobile Hamburger */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div ref={searchBoxRef} className="relative hidden sm:block">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-white/90 focus-within:bg-white border border-[#222B4A]/15 focus-within:border-[#6B0F2B]/40 rounded-full px-3.5 py-1.5 w-44 md:w-56 shadow-sm transition-all"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={handleSearchChange}
                  placeholder="Search treats..."
                  aria-label="Search bakery treats"
                  className="bg-transparent text-xs sm:text-sm text-[#251319] placeholder:text-[#5C434A]/55 focus:outline-none w-full"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="text-[#6B0F2B]/70 hover:text-[#251319] p-0.5 mr-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search"
                  className="text-[#6B0F2B] hover:text-[#222B4A] transition-colors ml-1"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Live Search Results Dropdown (shows only searched products) */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div
                  data-lenis-prevent
                  className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-[#FBF8F4] border border-[#222B4A]/15 shadow-elevated overflow-hidden z-50"
                >
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#5C434A]">
                      No products matched “{searchQuery.trim()}”
                    </div>
                  ) : (
                    <div
                      data-lenis-prevent
                      className="max-h-80 overflow-y-auto overscroll-contain divide-y divide-[#251319]/8"
                    >
                      {searchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            setSearchQuery(item.shortName);
                            setActiveCategory('All');
                            if (pathname !== '/shop') {
                              router.push('/shop');
                            } else {
                              setQuickViewProductId(item.id);
                            }
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-[#F4ECE6] transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-serif text-sm font-medium text-[#251319] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#6B0F2B]">
                              {item.category}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#222B4A] shrink-0">
                            {formatINR(item.basePrice)}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          if (pathname !== '/shop') router.push('/shop');
                        }}
                        className="w-full py-2.5 px-4 text-center text-xs font-semibold text-[#6B0F2B] bg-[#F4ECE6] hover:bg-[#EADBE0] transition-colors"
                      >
                        Show only {searchResults.length} searched{' '}
                        {searchResults.length === 1 ? 'product' : 'products'} in Shop →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              id="nav-cart-target"
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${totalCount} items)`}
              className="relative p-2.5 rounded-full bg-white/90 hover:bg-white border border-[#222B4A]/15 text-[#222B4A] shadow-sm transition-all hover:scale-105"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#6B0F2B] text-white text-[10px] font-semibold flex items-center justify-center shadow">
                {totalCount}
              </span>
            </button>

            <Link
              href={user ? '/dashboard' : '/login'}
              className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium shadow-soft transition-all hover:scale-[1.03] ${
                isAccountActive
                  ? 'bg-[#222B4A] text-white ring-2 ring-[#6B0F2B]/50 ring-offset-2 ring-offset-[#FBF8F4]'
                  : 'bg-[#6B0F2B] hover:bg-[#500A1F] text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2.5 rounded-full bg-white/90 hover:bg-white border border-[#222B4A]/15 text-[#251319]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#251319]/45 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              data-lenis-prevent
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 max-w-[82vw] h-full bg-[#FBF8F4] p-6 flex flex-col justify-between shadow-2xl overflow-y-auto overscroll-contain"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#251319]/10">
                  <div className="flex items-center gap-2.5 leading-none">
                    <img
                      src="https://theaudiobooksnook.com/wp-content/uploads/2026/02/red-velvet-cheesecake-cake-red-velvet-cheesecake-article-37435-1.webp"
                      alt="The Bakehouse logo"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 shrink-0 rounded-full object-cover border border-[#6B0F2B]/25 shadow-sm"
                    />
                    <div className="flex flex-col items-start">
                      <span className="text-[9px] font-semibold tracking-[0.38em] text-[#6B0F2B]">
                        THE
                      </span>
                      <span className="font-serif text-lg font-semibold tracking-[0.04em] text-[#251319] mt-0.5">
                        BAKEHOUSE
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-full hover:bg-[#F4ECE6]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSearchSubmit} className="mt-5">
                  <div className="flex items-center bg-white border border-[#222B4A]/15 rounded-full px-3.5 py-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      placeholder="Search treats..."
                      className="bg-transparent text-sm text-[#251319] focus:outline-none w-full"
                    />
                    <Search className="w-4 h-4 text-[#6B0F2B]" />
                  </div>
                </form>

                <nav className="mt-6 flex flex-col gap-2">
                  {navLinks.map((link) => {
                    const active = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`text-left px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
                          active
                            ? 'bg-[#6B0F2B] text-white'
                            : 'text-[#251319] hover:bg-[#F4ECE6]'
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                  <Link
                    href={user ? '/dashboard' : '/login'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-left px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
                      isAccountActive
                        ? 'bg-[#222B4A] text-white'
                        : 'text-[#6B0F2B] hover:bg-[#F4ECE6]'
                    }`}
                  >
                    {user ? user.name : 'Login'}
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-[#251319]/10 text-xs text-[#6B0F2B]">
                Freshly baked daily · Eggless options available
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
