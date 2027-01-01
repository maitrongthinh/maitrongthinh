'use client';

import { useMediaQuery } from './useMediaQuery';

/** Tracks the OS "reduce motion" setting. */
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
