'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Product } from '../../data/products';

interface InteractivePhoto3DStageProps {
  product: Product;
  reducedMotion: boolean;
  isHovered?: boolean;
  zoomEnabled?: boolean;
  onImageError?: () => void;
  className?: string;
}

export const InteractivePhoto3DStage: React.FC<InteractivePhoto3DStageProps> = ({
  product,
  reducedMotion,
  isHovered = false,
  zoomEnabled = true,
  onImageError,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rot, setRot] = useState({ x: 4, y: -12 });
  const [zoom, setZoom] = useState(1);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  // Smooth idle auto-rotation when not hovered/dragged
  useEffect(() => {
    if (reducedMotion || isHovered) return;
    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!isDraggingRef.current) {
        setRot((prev) => ({
          x: prev.x,
          y: prev.y + dt * 18,
        }));
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [reducedMotion, isHovered]);

  // Non-passive wheel listener to zoom smoothly ONLY when zoomEnabled is active
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !zoomEnabled) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const step = e.deltaY < 0 ? 0.12 : -0.12;
      setZoom((prev) => Math.min(2.5, Math.max(0.65, Number((prev + step).toFixed(2)))));
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [zoomEnabled]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomEnabled && e.pointerType !== 'mouse') return;
    e.stopPropagation();
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    setRot((prev) => ({
      x: Math.max(-55, Math.min(55, prev.x - dy * 0.55)),
      y: prev.y + dx * 0.75,
    }));
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      data-lenis-prevent={zoomEnabled ? true : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ perspective: '950px', touchAction: zoomEnabled ? 'none' : 'pan-y' }}
      className={`w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none overflow-hidden ${className}`}
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: `scale(${zoom}) rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
        }}
        className="relative w-[76%] h-[76%] transition-transform duration-75 ease-out"
      >
        {/* Front Face: Uploaded Product Image */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 rounded-2xl overflow-hidden bg-white shadow-[0_18px_32px_rgba(46,33,27,0.22)] border-2 border-white/90"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={onImageError}
            draggable={false}
            className="w-full h-full object-cover pointer-events-none"
          />
        </div>

        {/* Back Face: Artisanal Tasting Notes Card when rotated 180° */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#FAF6F1] to-[#EFE5DD] p-4 shadow-[0_18px_32px_rgba(37,19,25,0.22)] border-2 border-white/80 flex flex-col items-center justify-center text-center gap-1.5"
        >
          <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#6B0F2B]">
            {product.category}
          </span>
          <p className="font-serif text-sm sm:text-base font-semibold text-[#251319] leading-tight">
            {product.shortName}
          </p>
          <p className="text-[10px] text-[#5C434A] line-clamp-2 max-w-[90%]">
            {product.ingredients.join(' · ')}
          </p>
          <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#222B4A]/10 text-[10px] font-medium text-[#222B4A]">
            {product.calories}
          </span>
        </div>
      </div>
    </div>
  );
};
