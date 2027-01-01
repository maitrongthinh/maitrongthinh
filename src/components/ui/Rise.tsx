'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Raises its children into place, once, as they scroll in.
 *
 * Transform and opacity only. The earlier version also animated a blur, which
 * repaints the text on every frame of the animation.
 */
export default function Rise({
  children,
  className,
  as: Tag = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'ul' | 'ol' | 'dl';
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.from(Array.from(el.children), {
      y: 32,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.07,
      scrollTrigger: { trigger: el, start: 'top 84%', once: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  }, [reduced]);

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
