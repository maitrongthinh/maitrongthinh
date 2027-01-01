'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Brings its columns up one after another, left to right, like a fuse. Decorative. */
export default function Ignite({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.from(el.children, {
      scaleY: 0,
      opacity: 0,
      transformOrigin: '50% 100%',
      duration: 0.7,
      ease: 'back.out(1.7)',
      stagger: 0.022,
      scrollTrigger: { trigger: el, start: 'top 82%', once: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  }, [reduced]);

  return (
    <div ref={ref} aria-hidden className={className}>
      {children}
    </div>
  );
}
