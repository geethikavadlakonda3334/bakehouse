'use client';

import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  // Start false so SSR and initial client hydration match
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
