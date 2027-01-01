'use client';

import { useMediaQuery } from './useMediaQuery';

/**
 * True when the viewport is narrow *or* the pointer is coarse: devices that either
 * cannot afford the heavy layer or have no hovering cursor to drive it.
 */
export const useIsMobile = () => useMediaQuery('(max-width: 1023px), (pointer: coarse)');
