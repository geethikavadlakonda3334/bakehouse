'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CustomerReview, SAMPLE_REVIEWS } from '../../data/reviews';
import { useCacaoStore } from '../../store/useStore';

export const ReviewsCarousel: React.FC = () => {
  const [reviews, setReviews] = useState<CustomerReview[]>(SAMPLE_REVIEWS);
  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedReview, setSelectedReview] = useState<CustomerReview | null>(null);
  const touchStartX = useRef<number | null>(null);

  const likedReviews = useCacaoStore((s) => s.likedReviews);
  const toggleLikeReview = useCacaoStore((s) => s.toggleLikeReview);

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { reviews?: CustomerReview[] } | null) => {
        if (data?.reviews && data.reviews.length > 0) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
  }, []);

  const total = reviews.length;

  const next = () => setStartIndex((i) => (i + 1) % total);
  const prev = () => setStartIndex((i) => (i - 1 + total) % total);

  // Auto-play that pauses on hover or when reading full review
  useEffect(() => {
    if (isPaused || selectedReview) return;
    const id = setInterval(() => {
      setStartIndex((i) => (i + 1) % total);
    }, 4500);
    return () => clearInterval(id);
  }, [isPaused, selectedReview, total]);

  const visibleCards = [0, 1, 2].map(
    (offset) => reviews[(startIndex + offset) % total]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 45) {
      if (diff < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      id="reviews"
      className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 bg-[#F4ECE6]/70"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <p className="text-xs font-semibold tracking-[0.26em] uppercase text-[#6B0F2B]">
            Sweet Words
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#251319]">
            Loved by Our Customers
          </h2>
        </div>

        <div className="relative mt-10 flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous customer reviews"
            className="shrink-0 w-10 h-10 rounded-full bg-white border border-[#222B4A]/15 shadow-soft hover:bg-[#6B0F2B] hover:text-white text-[#251319] flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCards.map((review, idx) => {
              const liked = likedReviews.includes(review.id);
              const likeCount = review.initialLikes + (liked ? 1 : 0);
              return (
                <article
                  key={`${review.id}-${startIndex}`}
                  className={`rounded-2xl bg-white border border-[#222B4A]/10 p-6 shadow-soft flex flex-col justify-between gap-4 transition-all ${
                    idx === 1 ? 'hidden md:flex' : idx === 2 ? 'hidden lg:flex' : 'flex'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div
                        style={{ backgroundColor: review.avatarBg }}
                        className="w-11 h-11 rounded-full text-white font-serif font-semibold text-sm flex items-center justify-center shrink-0 shadow-sm ring-2 ring-[#F4ECE6]"
                      >
                        {review.initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-serif text-base font-semibold text-[#251319] truncate">
                          {review.name}
                        </h3>
                        <p className="text-[11px] text-[#6B0F2B]">
                          {review.city} · {review.productTag}
                        </p>
                      </div>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-1 text-[#C88E4B]" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>

                    <p className="text-sm text-[#5C434A] leading-relaxed line-clamp-3">
                      “{review.shortText}”
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#251319]/8">
                    <button
                      type="button"
                      onClick={() => setSelectedReview(review)}
                      className="text-xs font-semibold text-[#222B4A] hover:text-[#6B0F2B] underline underline-offset-4 transition-colors"
                    >
                      Read More
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLikeReview(review.id)}
                      aria-label={`Like review by ${review.name}`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#5C434A] hover:text-[#6B0F2B] transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 transition-all ${
                          liked
                            ? 'fill-[#6B0F2B] text-[#6B0F2B] scale-110'
                            : 'text-[#6B0F2B]/55'
                        }`}
                      />
                      <span>{likeCount}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next customer reviews"
            className="shrink-0 w-10 h-10 rounded-full bg-white border border-[#222B4A]/15 shadow-soft hover:bg-[#6B0F2B] hover:text-white text-[#251319] flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="mt-7 flex items-center justify-center gap-2">
          {reviews.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              aria-label={`Show review ${idx + 1}`}
              onClick={() => setStartIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                startIndex === idx
                  ? 'w-6 bg-[#6B0F2B]'
                  : 'w-2 bg-[#6B0F2B]/28 hover:bg-[#6B0F2B]/55'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Full Review Modal */}
      <AnimatePresence>
        {selectedReview && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#251319]/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedReview(null)}
          >
            <motion.div
              data-lenis-prevent
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-[#FBF8F4] p-6 sm:p-7 shadow-2xl border border-[#222B4A]/12 space-y-4"
            >
              <button
                type="button"
                aria-label="Close review modal"
                onClick={() => setSelectedReview(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#251319]/10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: selectedReview.avatarBg }}
                  className="w-12 h-12 rounded-full text-white font-serif font-semibold flex items-center justify-center"
                >
                  {selectedReview.initials}
                </div>
                <div>
                  <h4 className="font-serif text-lg font-semibold text-[#251319]">
                    {selectedReview.name}
                  </h4>
                  <p className="text-xs text-[#6B0F2B]">
                    {selectedReview.city} · {selectedReview.productTag}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[#C88E4B]">
                {Array.from({ length: selectedReview.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>

              <p className="text-sm text-[#5C434A] leading-relaxed">
                “{selectedReview.fullText}”
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
