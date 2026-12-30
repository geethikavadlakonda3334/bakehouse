'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PRODUCTS, Product, WeightOption, calculatePrice } from '../data/products';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  shortName: string;
  category: Product['category'];
  modelKind: Product['modelKind'];
  weight: string;
  eggless: boolean;
  cakeMessage: string;
  unitPrice: number;
  quantity: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface FlyAnimationPayload {
  id: number;
  startX: number;
  startY: number;
  color: string;
}

interface CacaoStore {
  products: Product[];
  user: AuthUser | null;
  cart: CartItem[];
  wishlist: string[];
  likedReviews: string[];
  cartOpen: boolean;
  checkoutOpen: boolean;
  offersOpen: boolean;
  loginOpen: boolean;
  pendingCheckoutAfterLogin: boolean;
  bespokeOpen: boolean;
  quickViewProductId: string | null;
  searchQuery: string;
  activeCategory: 'All' | Product['category'];
  toastMessage: string | null;
  flyPayload: FlyAnimationPayload | null;
  appliedCoupon: string | null;

  setProducts: (products: Product[]) => void;
  setUser: (user: AuthUser | null) => void;
  setWishlist: (wishlist: string[]) => void;
  addToCart: (params: {
    product: Product;
    weight?: WeightOption;
    eggless?: boolean;
    cakeMessage?: string;
    quantity?: number;
    customPrice?: number;
    customWeightLabel?: string;
    originRect?: { left: number; top: number; width: number; height: number } | null;
  }) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleLikeReview: (reviewId: string) => void;
  setCartOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
  setOffersOpen: (open: boolean) => void;
  setLoginOpen: (open: boolean) => void;
  setPendingCheckoutAfterLogin: (pending: boolean) => void;
  setBespokeOpen: (open: boolean) => void;
  setQuickViewProductId: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  setActiveCategory: (cat: 'All' | Product['category']) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  clearFly: () => void;
  applyCoupon: (code: string | null) => void;
}

export const useCacaoStore = create<CacaoStore>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,
      user: null,
      cart: [],
      wishlist: ['blueberry-cheesecake'],
      likedReviews: [],
      cartOpen: false,
      checkoutOpen: false,
      offersOpen: false,
      loginOpen: false,
      pendingCheckoutAfterLogin: false,
      bespokeOpen: false,
      quickViewProductId: null,
      searchQuery: '',
      activeCategory: 'All',
      toastMessage: null,
      flyPayload: null,
      appliedCoupon: null,

      setProducts: (products) => set({ products }),
      setUser: (user) => set({ user }),
      setWishlist: (wishlist) => set({ wishlist }),

      addToCart: ({
        product,
        weight = '500 g',
        eggless = true,
        cakeMessage = '',
        quantity = 1,
        customPrice,
        customWeightLabel,
        originRect,
      }) => {
        const weightLabel =
          customWeightLabel ??
          (product.hasWeightOptions ? weight : product.fixedWeightLabel ?? product.baseWeightLabel);
        const unitPrice = customPrice ?? calculatePrice(product, weight);
        const cleanMsg = cakeMessage.trim();
        const key = `${product.id}__${weightLabel}__${eggless ? 'eggless' : 'classic'}__${cleanMsg}`;

        const current = get().cart;
        const existingIndex = current.findIndex((item) => item.key === key);

        let updated: CartItem[];
        if (existingIndex >= 0) {
          updated = current.map((item, idx) =>
            idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
          );
        } else {
          updated = [
            ...current,
            {
              key,
              productId: product.id,
              name: product.name,
              shortName: product.shortName,
              category: product.category,
              modelKind: product.modelKind,
              weight: weightLabel,
              eggless,
              cakeMessage: cleanMsg,
              unitPrice,
              quantity,
            },
          ];
        }

        const flyPayload: FlyAnimationPayload | null = originRect
          ? {
              id: Date.now(),
              startX: originRect.left + originRect.width / 2,
              startY: originRect.top + originRect.height / 2,
              color: product.accentColor,
            }
          : null;

        set({
          cart: updated,
          toastMessage: `Added ${product.shortName} (${weightLabel}) to bag`,
          flyPayload,
        });
      },

      updateQuantity: (key, delta) => {
        const updated = get()
          .cart.map((item) =>
            item.key === key ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
          )
          .filter((item) => item.quantity > 0);
        set({ cart: updated });
      },

      removeFromCart: (key) => {
        set({ cart: get().cart.filter((item) => item.key !== key) });
      },

      clearCart: () => set({ cart: [], appliedCoupon: null }),

      toggleWishlist: (productId) => {
        const list = get().wishlist;
        const exists = list.includes(productId);
        const nextList = exists ? list.filter((id) => id !== productId) : [...list, productId];
        set({
          wishlist: nextList,
          toastMessage: exists ? 'Removed from wishlist' : 'Saved to wishlist',
        });

        if (get().user) {
          fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId }),
          }).catch(() => {});
        }
      },

      toggleLikeReview: (reviewId) => {
        const likes = get().likedReviews;
        const exists = likes.includes(reviewId);
        set({
          likedReviews: exists ? likes.filter((id) => id !== reviewId) : [...likes, reviewId],
        });

        fetch(`/api/reviews/${encodeURIComponent(reviewId)}/like`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ delta: exists ? -1 : 1 }),
        }).catch(() => {});
      },

      setCartOpen: (open) => set({ cartOpen: open }),
      setCheckoutOpen: (open) => set({ checkoutOpen: open }),
      setOffersOpen: (open) => set({ offersOpen: open }),
      setLoginOpen: (open) => set({ loginOpen: open }),
      setPendingCheckoutAfterLogin: (pending) => set({ pendingCheckoutAfterLogin: pending }),
      setBespokeOpen: (open) => set({ bespokeOpen: open }),
      setQuickViewProductId: (id) => set({ quickViewProductId: id }),
      setSearchQuery: (q) => set({ searchQuery: q }),
      setActiveCategory: (cat) => set({ activeCategory: cat }),
      showToast: (msg) => set({ toastMessage: msg }),
      clearToast: () => set({ toastMessage: null }),
      clearFly: () => set({ flyPayload: null }),
      applyCoupon: (code) => set({ appliedCoupon: code }),
    }),
    {
      name: 'cacao-cream-storage-v1',
      skipHydration: true,
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        likedReviews: state.likedReviews,
        appliedCoupon: state.appliedCoupon,
      }),
    }
  )
);
