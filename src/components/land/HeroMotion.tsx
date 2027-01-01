'use client';

import { useEffect, useRef } from 'react';
import { acquirePointer, pointer } from '@/lib/pointer';
import { damp, onTick } from '@/lib/ticker';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Depth for the hero. Name, rock and copy are three layers that move by different
 * amounts, with the cursor and with scroll. Renders nothing of its own.
 */
export default function HeroMotion() {
  const ref = useRef<HTMLSpanElement>(null);
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const stage = ref.current?.parentElement;
    const pin = stage?.parentElement;
    if (!stage || !pin || reduced) return;
    const lines = stage.querySelectorAll<HTMLElement>('[data-line]');
    const rock = stage.querySelector<HTMLElement>('[data-rock]')!;
    const copy = stage.querySelector<HTMLElement>('[data-copy]')!;

    const release = acquirePointer(0.1);
    let x = 0;
    let y = 0;
    let p = 0;
    let key = '';

    const releaseTick = onTick((dt) => {
      const r = pin.getBoundingClientRect();
      if (r.bottom < 0) return;
      const goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      p += (goal - p) * damp(0.18, dt);
      if (!isMobile) {
        x += (pointer.nx - x) * damp(0.06, dt);
        y += (pointer.ny - y) * damp(0.06, dt);
      }
      const next = `${x.toFixed(3)},${y.toFixed(3)},${p.toFixed(4)}`;
      if (next === key) return;
      key = next;

      const w = window.innerWidth;
      lines.forEach((el, i) => {
        // The halves part as the fire crosses; the short line has further to go.
        const dx = (i % 2 ? 0.34 : -0.16) * p * p * w + x * (i % 2 ? 9 : 14);
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${(y * 6).toFixed(1)}px, 0)`;
      });
      rock.style.transform = `translate3d(${(-x * 16).toFixed(1)}px, ${(-y * 8 - p * 46).toFixed(1)}px, 0) scale(${(1.02 + p * 0.09).toFixed(4)})`;
      const out = Math.min(1, Math.max(0, (p - 0.12) / 0.3));
      copy.style.opacity = String(1 - out);
      copy.style.transform = `translate3d(0, ${(out * -30).toFixed(1)}px, 0)`;
      copy.style.visibility = out >= 1 ? 'hidden' : '';
    });

    return () => {
      releaseTick();
      release();
      for (const el of [...lines, rock, copy]) el.removeAttribute('style');
    };
  }, [isMobile, reduced]);

  return <span ref={ref} hidden />;
}
