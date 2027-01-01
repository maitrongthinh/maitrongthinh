'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Props = {
  text: string;
  className?: string;
  /** Seconds before the first character moves. */
  delay?: number;
  /** Animate when scrolled into view instead of immediately on mount. */
  onScroll?: boolean;
  /** The caller already provides the text to assistive tech. */
  decorative?: boolean;
};

/**
 * Splits `text` into characters and raises each from behind its own baseline.
 *
 * Every character sits in a clipping box. The box is padded and pulled back by the
 * same amount: with a bare `overflow: hidden` the tight tracking left each box
 * narrower than its glyph, so round letters lost their right edge, and the marks
 * under `Ọ` and `Ị` were cut off.
 *
 * Without JavaScript the text is simply there; it is hidden only once the script
 * that will reveal it is running.
 */
export default function RevealText({
  text,
  className = '',
  delay = 0,
  onScroll = true,
  decorative = false,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    gsap.registerPlugin(ScrollTrigger);

    const tween = gsap.fromTo(
      el.querySelectorAll('[data-char]'),
      { yPercent: 130 },
      {
        yPercent: 0,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.022,
        delay,
        scrollTrigger: onScroll ? { trigger: el, start: 'top 88%', once: true } : undefined,
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  }, [delay, onScroll, reduced, text]);

  const words = text.split(' ');

  return (
    <span ref={ref} className={className}>
      {!decorative && <span className="sr-only">{text}</span>}
      {words.map((word, wi) => (
        <span key={wi} aria-hidden translate="no">
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, ci) => (
              <span
                key={ci}
                className="-mx-[0.06em] -mb-[0.24em] -mt-[0.1em] inline-block overflow-hidden px-[0.06em] pb-[0.24em] pt-[0.1em] align-top"
              >
                <span data-char className="inline-block">
                  {char}
                </span>
              </span>
            ))}
          </span>
          {wi < words.length - 1 && ' '}
        </span>
      ))}
    </span>
  );
}
