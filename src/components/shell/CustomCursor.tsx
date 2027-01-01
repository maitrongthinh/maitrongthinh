'use client';

import { useEffect, useRef } from 'react';
import { acquirePointer, pointer } from '@/lib/pointer';
import { damp, onTick } from '@/lib/ticker';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Two-part cursor: a dot on the pointer itself and a square that lags behind it.
 *
 * Both invert against the page with `mix-blend-mode: difference`, which is what keeps
 * them visible on the dark ground and on paper alike. Each is a fixed element of its
 * own, and that is load-bearing: inside a shared fixed wrapper the blend could only
 * see the wrapper, so on the paper sections the cursor was white on white.
 *
 * Any component can label the cursor with `data-cursor="Read"`; `data-cursor="link"`
 * grows it without a word. Buttons lean towards it while it is over them.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const enabled = !isMobile && !reduced;

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!enabled || !dot || !ring || !label) return;

    const release = acquirePointer(0.1);

    let ringX = 0;
    let ringY = 0;
    let scale = 1;
    let targetScale = 1;
    let current = '';
    let shown = false;
    let hoverAge = 0;
    let magnet: HTMLElement | null = null;

    const readHover = () => {
      const el = document.elementFromPoint(pointer.rawX, pointer.rawY);
      const button = el?.closest<HTMLElement>('.button') ?? null;
      if (button !== magnet) {
        // `translate`, so it adds to whatever `transform` the button already has.
        if (magnet) magnet.style.translate = '';
        magnet = button;
      }
      const next = el?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
      if (next === current) return;
      current = next;
      label.textContent = next === 'link' ? '' : next;
      targetScale = next ? 1.7 : 1;
    };

    const releaseTick = onTick((dt) => {
      if (!pointer.active) return;
      if (!shown) {
        // The native cursor is only hidden once there is something in its place.
        shown = true;
        ringX = pointer.rawX;
        ringY = pointer.rawY;
        dot.style.opacity = ring.style.opacity = '1';
        document.body.setAttribute('data-custom-cursor', 'on');
      }

      const k = damp(0.2, dt);
      ringX += (pointer.rawX - ringX) * k;
      ringY += (pointer.rawY - ringY) * k;
      scale += (targetScale - scale) * damp(0.16, dt);

      dot.style.transform = `translate3d(${pointer.rawX}px, ${pointer.rawY}px, 0)`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;

      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const [mx = 0, my = 0] = magnet.style.translate.split(' ').map(parseFloat);
        // From where the button rests, not from where it has been pulled to.
        const gx = (pointer.rawX - (r.left - mx + r.width / 2)) * 0.22;
        const gy = (pointer.rawY - (r.top - my + r.height / 2)) * 0.3;
        magnet.style.translate = `${(mx + (gx - mx) * k).toFixed(1)}px ${(my + (gy - my) * k).toFixed(1)}px`;
      }

      // elementFromPoint is a layout read; 10Hz is plenty for hover state.
      hoverAge += dt;
      if (hoverAge >= 0.1) {
        hoverAge = 0;
        readHover();
      }
    });

    return () => {
      releaseTick();
      release();
      if (magnet) magnet.style.translate = '';
      document.body.removeAttribute('data-custom-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;

  const base =
    'pointer-events-none fixed left-0 top-0 z-[200] opacity-0 mix-blend-difference will-change-transform';

  return (
    <>
      <div ref={ringRef} aria-hidden className={`${base} h-8 w-8 border border-white`} />
      <div ref={dotRef} aria-hidden className={base}>
        <span className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 bg-white" />
        <span ref={labelRef} className="label absolute left-9 top-3 whitespace-nowrap text-white" />
      </div>
    </>
  );
}
