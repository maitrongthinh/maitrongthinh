'use client';

import { useEffect, useRef } from 'react';
import { onTick, damp } from '@/lib/ticker';
import { acquireScroll, scrollState } from '@/lib/scrollState';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * A band of running type that is also a link. It drifts by itself, and scrolling drives
 * it: faster down the page, backwards on the way up.
 */
export default function Ribbon({ items, href }: { items: string[]; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    const track = el?.querySelector<HTMLElement>('[data-track]');
    if (!el || !track || reduced) return;
    const release = acquireScroll();
    let visible = false;
    let hover = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(el);
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);

    let width = 1;
    const ro = new ResizeObserver(() => {
      width = track.scrollWidth / 2;
    });
    ro.observe(track);

    let x = 0;
    let last = scrollState.y;
    let v = 0;
    const releaseTick = onTick((dt) => {
      const dy = scrollState.y - last;
      last = scrollState.y;
      if (!visible) return;
      v += (Math.max(-2600, Math.min(2600, dy / Math.max(dt, 0.001))) - v) * damp(0.1, dt);
      x = (x + ((hover ? 24 : 90) + v * 0.55) * dt) % width;
      if (x < 0) x += width;
      const skew = Math.max(-14, Math.min(14, v * -0.007));
      track.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
    });

    return () => {
      releaseTick();
      release();
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      track.style.transform = '';
    };
  }, [reduced]);

  // Two identical halves, each wider than any screen, so the loop has no seam.
  const half = Array.from({ length: 4 }, () => items).flat();

  return (
    <a
      ref={ref}
      href={href}
      data-cursor="Write"
      className="relative z-10 block overflow-hidden bg-[#ff6a2b] py-5 text-[#060607] sm:py-8"
    >
      <span className="sr-only">{items.join('. ')}</span>
      <span data-track aria-hidden translate="no" className="flex w-max will-change-transform">
        {[0, 1].map((n) => (
          <span key={n} className="flex shrink-0">
            {half.map((t, i) => (
              <span
                key={i}
                className="font-display flex items-center whitespace-nowrap text-[clamp(2.75rem,8vw,8rem)]"
              >
                {t}
                <span className="mx-[0.35em] inline-block h-[0.2em] w-[0.2em] bg-current" />
              </span>
            ))}
          </span>
        ))}
      </span>
    </a>
  );
}
