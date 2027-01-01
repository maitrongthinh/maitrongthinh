'use client';

import { damp, onTick, PRIORITY } from './ticker';

/**
 * One shared pointer state for the whole page.
 *
 * Every cursor-driven effect on this site (the burning moss, custom cursor, the
 * turning head, hero parallax) needs the same smoothed pointer position. If
 * each ran its own `mousemove` + `requestAnimationFrame` + `setState`, we would
 * pay N listeners and N React re-renders per frame at 60Hz.
 *
 * Instead this module keeps a single mutable record, updated from the shared
 * ticker at `PRIORITY.store` so it is always fresh before anything reads it.
 * Consumers read `pointer.*` from inside their own tick and write straight to the
 * DOM — React never re-renders for pointer movement.
 */

export type PointerState = {
  /** Raw viewport coordinates from the last `pointermove`, in CSS pixels. */
  rawX: number;
  rawY: number;
  /** Eased coordinates. This is what visuals should follow. */
  x: number;
  y: number;
  /** Eased position normalised to -1..1 across the viewport, for parallax. */
  nx: number;
  ny: number;
  /** False until the pointer has moved at least once. */
  active: boolean;
};

export const pointer: PointerState = {
  rawX: -9999,
  rawY: -9999,
  x: -9999,
  y: -9999,
  nx: 0,
  ny: 0,
  active: false,
};

/**
 * Requested easing factors, one entry per live consumer.
 *
 * There is a single smoothed position, so there is a single ease — and it used to
 * be whatever the last caller of `acquirePointer` happened to pass, which made the
 * feel of the cursor depend on component mount order. The tightest request wins
 * instead: a consumer can never be given a laggier pointer than it asked for, and
 * releasing one restores whatever the rest asked for. Anything that genuinely
 * wants its own lag eases locally off `pointer.x/y` (see `CustomCursor`'s ring).
 */
const requested: number[] = [];
let ease = 0.1;

const resolveEase = () => {
  ease = requested.length ? Math.max(...requested) : 0.1;
};

let releaseTick: (() => void) | null = null;
let refCount = 0;

function onPointerMove(e: PointerEvent) {
  if (!pointer.active) {
    // Snap on the first sample so followers do not fly in from -9999.
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }
  pointer.rawX = e.clientX;
  pointer.rawY = e.clientY;
}

function tick(dt: number) {
  // Nothing to report until the pointer has been seen once. The coordinates rest at
  // -9999 until then, and normalising that gave every parallax consumer a target
  // about fifteen screens away: parallax layers left the frame on load and stayed out
  // until the first mouse move — for good on a phone.
  if (!pointer.active) return;

  const k = damp(ease, dt);

  pointer.x += (pointer.rawX - pointer.x) * k;
  pointer.y += (pointer.rawY - pointer.y) * k;

  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;

  pointer.nx = (pointer.x / w) * 2 - 1;
  pointer.ny = (pointer.y / h) * 2 - 1;
}

/**
 * Starts the shared loop, or joins the running one. Returns a stop function;
 * the loop only tears down once every consumer has released it.
 */
export function acquirePointer(easing = 0.1): () => void {
  if (typeof window === 'undefined') return () => {};

  requested.push(easing);
  resolveEase();

  refCount += 1;
  if (refCount === 1) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    releaseTick = onTick(tick, PRIORITY.store);
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;

    const i = requested.indexOf(easing);
    if (i >= 0) requested.splice(i, 1);
    resolveEase();

    refCount -= 1;
    if (refCount === 0) {
      window.removeEventListener('pointermove', onPointerMove);
      releaseTick?.();
      releaseTick = null;
    }
  };
}
