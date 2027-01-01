'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Motion for a list of full-width rows.
 *
 * As a row arrives its rule draws itself, the title (`data-lift`) rises from behind the
 * line and the text (`data-fade`) follows. It also tells each `.wipe` which edge the
 * cursor came in by, and left by.
 */
export default function RowMotion({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const edge = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>('.wipe');
      // Moves between two children of one row are not a crossing.
      if (!row || row.contains(e.relatedTarget as Node | null)) return;
      const r = row.getBoundingClientRect();
      row.style.setProperty('--edge', e.clientY < r.top + r.height / 2 ? '0%' : '100%');
    };
    el.addEventListener('pointerover', edge);
    el.addEventListener('pointerout', edge);
    return () => {
      el.removeEventListener('pointerover', edge);
      el.removeEventListener('pointerout', edge);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      for (const row of Array.from(el.children)) {
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 90%', once: true } })
          .from(row.querySelectorAll('[data-rule]'), {
            scaleX: 0,
            transformOrigin: '0 50%',
            duration: 1.2,
            ease: 'power3.inOut',
          })
          .from(row.querySelectorAll('[data-lift]'), { yPercent: 115, duration: 1, ease: 'power4.out' }, 0.1)
          .from(
            row.querySelectorAll('[data-fade]'),
            { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out' },
            0.28,
          );
      }
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return <ul ref={ref}>{children}</ul>;
}
