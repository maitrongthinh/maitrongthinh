'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Text that lights up word by word at the pace it is scrolled, and back again. */
export default function ScrubWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.fromTo(
      el.children,
      { opacity: 0.16 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.4,
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  }, [reduced, text]);

  return (
    <span ref={ref} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i}>{w} </span>
      ))}
    </span>
  );
}
