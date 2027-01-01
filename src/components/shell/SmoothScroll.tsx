'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Wires Lenis inertial scrolling into GSAP's ticker and ScrollTrigger.
 *
 * Both libraries want to own the scroll loop. Letting each run its own RAF
 * causes ScrollTrigger to read stale positions and pin/unpin a frame late, so
 * instead Lenis is stepped manually from GSAP's ticker and ScrollTrigger is
 * told to update on every Lenis scroll event.
 *
 * When the user prefers reduced motion, Lenis is skipped entirely and native
 * scrolling is used — smoothing is the exact kind of motion they opted out of.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (reduced) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      // Long, slightly overshoot-free easing; matches --ease-brut in CSS.
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.6,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      // GSAP ticker reports seconds; Lenis expects milliseconds.
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    // GSAP's default lag smoothing skips frames on a stall, which desyncs Lenis.
    gsap.ticker.lagSmoothing(0);

    // Anchor links go through Lenis or they jump. The clearance under the fixed bar
    // comes from `scroll-margin-top` in globals.css, which Lenis reads itself.
    const onAnchorClick = (e: MouseEvent) => {
      const id = (e.target as HTMLElement | null)
        ?.closest<HTMLAnchorElement>('a[href^="#"]')
        ?.getAttribute('href');
      const target = id && id.length > 1 ? document.querySelector<HTMLElement>(id) : null;
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', id);
      lenis.scrollTo(target, { duration: 1.4 });
      // What the browser would have done: the next Tab continues from the target.
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };

    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [reduced]);

  return <>{children}</>;
}
