'use client';

import { useEffect, useState } from 'react';

let cachedSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    cachedSupport = Boolean(gl);
  } catch {
    cachedSupport = false;
  }
  return cachedSupport;
}

export function useWebGLSupport(): boolean {
  // Start false so SSR and initial client hydration render identically
  const [supported, setSupported] = useState<boolean>(false);

  useEffect(() => {
    setSupported(detectWebGLSupport());
  }, []);

  return supported;
}
