'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Box, Eye, Heart, Image as ImageIcon, ShoppingBag } from 'lucide-react';
import { Product, formatINR } from '../../data/products';
import { useCacaoStore } from '../../store/useStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useInView } from '../../hooks/useInView';
import { InteractivePhoto3DStage } from './InteractivePhoto3DStage';

const ProductCardCanvas = dynamic(
  () => import('../../three/ProductCardCanvas').then((m) => m.ProductCardCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-24 h-24 rounded-full bg-[#DFD3C3] animate-pulse" />
      </div>
    ),
  }
);

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const wishlist = useCacaoStore((s) => s.wishlist);
  const toggleWishlist = useCacaoStore((s) => s.toggleWishlist);
  const setQuickViewProductId = useCacaoStore((s) => s.setQuickViewProductId);
  const addToCart = useCacaoStore((s) => s.addToCart);
  const reducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(stageRef, '160px');
  const [isHovered, setIsHovered] = useState(false);
  const [isZoomActive, setIsZoomActive] = useState(false);

  const [imgError, setImgError] = useState(false);

  // Allow switching between custom photo (when imageUrl exists) and 3D model
  const [viewMode, setViewMode] = useState<'photo' | '3d'>(
    product.imageUrl ? 'photo' : '3d'
  );

  useEffect(() => {
    if (product.imageUrl && !imgError) {
      setViewMode('photo');
    }
  }, [product.imageUrl, imgError]);

  const isWishlisted = wishlist.includes(product.id);

  // Lock page scroll only while user tapped/activated zoom inside this card
  useEffect(() => {
    if (!isZoomActive) return;

    const el = stageRef.current;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
    };
    const handleOutsidePointer = (e: PointerEvent) => {
      if (el && !el.contains(e.target as Node)) {
        setIsZoomActive(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomActive(false);
    };

    el?.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('pointerdown', handleOutsidePointer);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      el?.removeEventListener('wheel', handleWheel);
      document.removeEventListener('pointerdown', handleOutsidePointer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomActive]);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart({
      product,
      weight: '500 g',
      eggless: product.isEgglessDefault ?? true,
      quantity: 1,
      originRect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
    });
  };

  const stageGradient =
    product.category === 'Cakes'
      ? 'from-[#FAF6F1] to-[#EFE5DD]'
      : product.category === 'Pastries'
        ? 'from-[#FAF5EC] to-[#EFE3CE]'
        : product.category === 'Macarons'
          ? 'from-[#FAF2F3] to-[#EFE0E3]'
          : 'from-[#F6F4FA] to-[#E9EAF2]';

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group rounded-2xl bg-white border border-[#222B4A]/10 shadow-soft hover:shadow-elevated transition-shadow duration-300 overflow-hidden flex flex-col"
    >
      {/* Interactive 3D / Zoomable Inspection Stage (tap to unlock scroll-zoom) */}
      <div
        ref={stageRef}
        data-lenis-prevent={isZoomActive ? true : undefined}
        onClick={() => setIsZoomActive(true)}
        onMouseLeave={() => setIsZoomActive(false)}
        className={`relative h-56 sm:h-64 bg-gradient-to-b ${stageGradient} overflow-hidden select-none`}
      >
        {/* Top-left New badge + Photo/3D toggle when product has a custom photo */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          {product.isNew && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#6B0F2B] text-white text-[10px] font-semibold tracking-wider uppercase shadow-sm">
              New
            </span>
          )}
          {product.imageUrl && !imgError && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setViewMode((m) => (m === 'photo' ? '3d' : 'photo'));
              }}
              className="px-2.5 py-0.5 rounded-full bg-white/90 hover:bg-white text-[#222B4A] text-[10px] font-medium shadow-sm flex items-center gap-1 transition-colors"
              title={viewMode === 'photo' ? 'Switch to 3D model' : 'Switch to photo'}
            >
              {viewMode === 'photo' ? (
                <>
                  <Box className="w-3 h-3 text-[#6B0F2B]" />
                  3D
                </>
              ) : (
                <>
                  <ImageIcon className="w-3 h-3 text-[#6B0F2B]" />
                  Photo
                </>
              )}
            </button>
          )}
        </div>

        {/* Top-right Action buttons: Wishlist & Quick View */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Quick view ${product.shortName}`}
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProductId(product.id);
            }}
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#222B4A] flex items-center justify-center shadow-sm transition-all hover:scale-105"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={
              isWishlisted
                ? `Remove ${product.shortName} from wishlist`
                : `Add ${product.shortName} to wishlist`
            }
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition-all hover:scale-105"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted
                  ? 'fill-[#6B0F2B] text-[#6B0F2B]'
                  : 'text-[#222B4A]/70'
              }`}
            />
          </button>
        </div>

        {/* Interactive Stage: 360° 3D Photo Inspector OR Live 3D Canvas */}
        {viewMode === 'photo' && product.imageUrl && !imgError ? (
          <InteractivePhoto3DStage
            product={product}
            reducedMotion={reducedMotion}
            isHovered={isHovered}
            zoomEnabled={isZoomActive}
            onImageError={() => {
              setImgError(true);
              setViewMode('3d');
            }}
          />
        ) : (
          <div className="w-full h-full">
            <ProductCardCanvas
              modelKind={product.modelKind}
              reducedMotion={reducedMotion}
              isHovered={isHovered}
              isInView={isInView}
              zoomEnabled={isZoomActive}
            />
          </div>
        )}

        {/* Slide-up Add to Cart bar (always accessible on mobile, hover slide-up on desktop) */}
        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-0 opacity-100 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-300 pointer-events-none">
          <button
            type="button"
            onClick={handleAdd}
            className="pointer-events-auto w-full py-2.5 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-xs font-medium tracking-wide shadow-elevated flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Cart
          </button>
        </div>
      </div>

      {/* Product Info (Click opens Quick View Modal) */}
      <button
        type="button"
        onClick={() => setQuickViewProductId(product.id)}
        className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2 bg-white text-left hover:bg-[#FBF8F4] transition-colors"
      >
        <div className="w-full">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#6B0F2B] font-semibold">
            {product.category}
          </p>
          <h3 className="font-serif text-base sm:text-lg font-medium text-[#251319] mt-0.5 leading-snug line-clamp-2">
            {product.name}
          </h3>
        </div>

        <div className="w-full flex items-center justify-between pt-1">
          <span className="text-sm sm:text-base font-bold text-[#222B4A]">
            {formatINR(product.basePrice)}
          </span>
          <span className="text-[11px] text-[#5C434A]">
            {product.baseWeightLabel}
          </span>
        </div>
      </button>
    </article>
  );
};
