'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Check, Image as ImageIcon, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import {
  WeightOption,
  calculatePrice,
  formatINR,
} from '../../data/products';
import { useCacaoStore } from '../../store/useStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { InteractivePhoto3DStage } from './InteractivePhoto3DStage';

const QuickViewCanvas = dynamic(
  () => import('../../three/QuickViewCanvas').then((m) => m.QuickViewCanvas),
  { ssr: false }
);

const WEIGHT_OPTIONS: WeightOption[] = ['500 g', '1 kg', '2 kg'];

export const QuickViewModal: React.FC = () => {
  const products = useCacaoStore((s) => s.products);
  const quickViewProductId = useCacaoStore((s) => s.quickViewProductId);
  const setQuickViewProductId = useCacaoStore((s) => s.setQuickViewProductId);
  const addToCart = useCacaoStore((s) => s.addToCart);
  const reducedMotion = useReducedMotion();

  const product = products.find((p) => p.id === quickViewProductId) ?? null;

  const [weight, setWeight] = useState<WeightOption>('500 g');
  const [eggless, setEggless] = useState(true);
  const [cakeMessage, setCakeMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('3d');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (product) {
      setWeight('500 g');
      setEggless(product.isEgglessDefault ?? true);
      setCakeMessage('');
      setQuantity(1);
      setImgError(false);
      setViewMode(product.imageUrl ? 'photo' : '3d');
    }
  }, [product]);

  const unitPrice = product ? calculatePrice(product, weight) : 0;
  const totalPrice = unitPrice * quantity;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!product) return;
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart({
      product,
      weight,
      eggless,
      cakeMessage,
      quantity,
      originRect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
    });
    setQuickViewProductId(null);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#251319]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQuickViewProductId(null)}
        >
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl bg-[#FBF8F4] shadow-2xl border border-[#222B4A]/12 grid grid-cols-1 md:grid-cols-12"
          >
            <button
              type="button"
              aria-label="Close quick view"
              onClick={() => setQuickViewProductId(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-white text-[#251319] shadow-sm transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left 3D Interactive Stage */}
            <div className="md:col-span-6 relative h-72 sm:h-96 md:h-auto min-h-[340px] bg-gradient-to-br from-[#FAF6F1] to-[#EFE5DD] flex flex-col">
            {product.imageUrl && !imgError && (
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'photo' ? '3d' : 'photo'))}
                className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-white/90 hover:bg-white text-[#222B4A] text-xs font-medium shadow-sm flex items-center gap-1.5 transition-colors"
              >
                {viewMode === 'photo' ? (
                  <>
                    <Box className="w-3.5 h-3.5 text-[#6B0F2B]" />
                    3D Model
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-3.5 h-3.5 text-[#6B0F2B]" />
                    Photo
                  </>
                )}
              </button>
            )}
            <div className="flex-1 w-full h-full">
              {viewMode === 'photo' && product.imageUrl && !imgError ? (
                <InteractivePhoto3DStage
                  product={product}
                  reducedMotion={reducedMotion}
                  onImageError={() => {
                    setImgError(true);
                    setViewMode('3d');
                  }}
                />
              ) : (
                <QuickViewCanvas
                  modelKind={product.modelKind}
                  reducedMotion={reducedMotion}
                />
              )}
            </div>
          </div>

          {/* Right Configuration Panel */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6B0F2B]">
                  {product.category} · {product.calories}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#251319] mt-1">
                  {product.shortName}
                </h3>
                <p className="text-xl font-bold text-[#222B4A] mt-1.5">
                  {formatINR(unitPrice)}
                </p>
              </div>

              <p className="text-sm text-[#5C434A] leading-relaxed">
                {product.description}
              </p>

              {/* Ingredients tags */}
              <div className="flex flex-wrap gap-1.5">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-[#F4ECE6] text-[#222B4A] font-medium"
                  >
                    {ing}
                  </span>
                ))}
              </div>

              {/* Weight Selector */}
              {product.hasWeightOptions ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#251319]/75">
                    Select Weight
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {WEIGHT_OPTIONS.map((opt) => {
                      const active = weight === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setWeight(opt)}
                          className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                            active
                              ? 'bg-[#6B0F2B] text-white border-[#6B0F2B] shadow-sm'
                              : 'bg-white text-[#251319] border-[#222B4A]/15 hover:border-[#6B0F2B]'
                          }`}
                        >
                          <div>{opt}</div>
                          <div
                            className={`text-[10px] ${
                              active ? 'text-white/85' : 'text-[#6B0F2B]'
                            }`}
                          >
                            {formatINR(calculatePrice(product, opt))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#6B0F2B] font-medium">
                  Portion: {product.fixedWeightLabel ?? product.baseWeightLabel}
                </div>
              )}

              {/* Eggless Toggle */}
              {product.category === 'Cakes' || product.category === 'Cupcakes' ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#222B4A]/12">
                  <div>
                    <p className="text-xs font-semibold text-[#251319]">
                      100% Eggless Preparation
                    </p>
                    <p className="text-[11px] text-[#5C434A]">
                      Prepared in a dedicated eggless kitchen
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={eggless}
                    onClick={() => setEggless(!eggless)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                      eggless ? 'bg-[#346E3E] justify-end' : 'bg-[#D6C7CC] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow flex items-center justify-center">
                      {eggless && <Check className="w-3 h-3 text-[#346E3E]" />}
                    </span>
                  </button>
                </div>
              ) : null}

              {/* Message on Cake */}
              {product.category === 'Cakes' && (
                <div className="space-y-1">
                  <label
                    htmlFor="cake-message-input"
                    className="text-xs font-semibold uppercase tracking-wider text-[#251319]/75"
                  >
                    Message on Cake (Optional)
                  </label>
                  <input
                    id="cake-message-input"
                    type="text"
                    maxLength={40}
                    value={cakeMessage}
                    onChange={(e) => setCakeMessage(e.target.value)}
                    placeholder="e.g. Happy Birthday Aarav!"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#222B4A]/15 text-sm text-[#251319] focus:outline-none focus:border-[#6B0F2B]"
                  />
                </div>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-3 pt-2 border-t border-[#251319]/10">
              <div className="flex items-center bg-white border border-[#222B4A]/15 rounded-full px-2 py-1">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 rounded-full hover:bg-[#F4ECE6] text-[#251319]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="p-2 rounded-full hover:bg-[#F4ECE6] text-[#251319]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#6B0F2B] hover:bg-[#500A1F] text-white text-sm font-medium shadow-soft flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Bag · {formatINR(totalPrice)}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
};
