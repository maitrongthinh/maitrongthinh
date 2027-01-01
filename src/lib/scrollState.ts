'use client';

/**
 * Shared scroll position, same pattern as `lib/pointer.ts`: one listener, one mutable
 * record, read from inside frame loops. Nothing re-renders on scroll.
 */
export const scrollState = { y: 0 };

let refCount = 0;

const update = () => {
  scrollState.y = window.scrollY;
};

/** Starts (or joins) the shared listener. Returns a release function. */
export function acquireScroll(): () => void {
  if (typeof window === 'undefined') return () => {};

  refCount += 1;
  if (refCount === 1) {
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    refCount -= 1;
    if (refCount === 0) window.removeEventListener('scroll', update);
  };
}
