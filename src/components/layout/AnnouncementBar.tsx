'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export const AnnouncementBar: React.FC = () => {
  const [visible, setVisible] = useState(true);

  const handleOrderNow = () => {
    const el = document.getElementById('creations');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-50 bg-[#F1DACB] text-[#2E211B] text-xs sm:text-sm border-b border-[#2E211B]/5 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-9 py-2 flex items-center justify-center text-center">
            <p className="font-normal tracking-wide">
              Free delivery in city limits on orders above ₹999.{' '}
              <button
                type="button"
                onClick={handleOrderNow}
                className="underline underline-offset-4 font-medium text-[#6B4A36] hover:text-[#2E211B] transition-colors ml-1"
              >
                Order now
              </button>
            </p>
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="Close announcement"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[#2E211B]/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
