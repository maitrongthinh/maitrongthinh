'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * A number on counter wheels. They spin up to the value when it scrolls into view.
 *
 * Each wheel takes its width from the digit it stops on, so the number is spaced like
 * ordinary type. Without JavaScript it is already on the right value.
 */
export default function Digits({ value, className }: { value: string | number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const text = String(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.fromTo(
      el.querySelectorAll('[data-wheel]'),
      { '--d': 0 },
      {
        '--d': (_: number, wheel: HTMLElement) => Number(wheel.dataset.wheel),
        duration: 1.9,
        ease: 'expo.out',
        stagger: 0.14,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  }, [reduced, text]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} aria-hidden translate="no" className="relative inline-block overflow-hidden align-top">
            <span className="invisible">{c}</span>
            <span
              data-wheel={c}
              className="absolute -inset-x-4 top-0 flex flex-col items-center"
              style={
                { '--d': Number(c), transform: 'translateY(calc(var(--d) * -10%))' } as React.CSSProperties
              }
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden>
            {c}
          </span>
        ),
      )}
    </span>
  );
}
