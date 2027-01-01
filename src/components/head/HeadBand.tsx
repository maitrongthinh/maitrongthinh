'use client';

import { useEffect, useRef, useState } from 'react';
import { acquirePointer, pointer } from '@/lib/pointer';
import { damp, onTick } from '@/lib/ticker';
import { headSprites } from '@/content/content';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * A bust that turns its head to face the cursor.
 *
 * `scripts/bake-sprites.py` has already cut the source clip into tiles, centred them
 * and replaced the studio backdrop with this page's paper colour, so the component
 * only has to pick a tile and draw it, and the canvas has no visible edge. This is
 * the one place the colours of the artwork are this loud, which is why the band has
 * nothing else in it.
 *
 * On touch screens there is no cursor to face, so it looks around slowly by itself.
 */
export default function HeadBand() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [armed, setArmed] = useState(false);
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  // Well below the fold: fetch the sheet only on approach.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setArmed(true);
        io.disconnect();
      },
      { rootMargin: '800px 0px' },
    );
    io.observe(canvas);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !armed) return;

    const { frames, cols, src } = headSprites;
    const img = new Image();
    let release: (() => void) | undefined;
    let releaseTick: (() => void) | undefined;
    let visible = true;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);

    img.onload = () => {
      const w = img.width / cols;
      const h = img.height / Math.ceil(frames / cols);
      canvas.width = w;
      canvas.height = h;

      let drawn = -1;
      const draw = (u: number) => {
        const i = Math.round(Math.min(1, Math.max(0, u)) * (frames - 1));
        if (i === drawn) return;
        drawn = i;
        // Inset a few pixels: compression bleeds the neighbouring tile across the seam.
        const e = 3;
        ctx.drawImage(
          img,
          (i % cols) * w + e,
          Math.floor(i / cols) * h + e,
          w - e * 2,
          h - e * 2,
          0,
          0,
          w,
          h,
        );
      };
      draw(0.55);

      // Turning to face the cursor is the visitor's own movement, so it stays under
      // reduced motion; looking around unprompted does not.
      if (isMobile) {
        if (reduced) return;
        releaseTick = onTick((_, now) => {
          if (visible) draw(0.5 + Math.sin(now / 2600) * 0.5);
        });
        return;
      }

      release = acquirePointer(0.1);
      let u = 0.55;
      releaseTick = onTick((dt) => {
        if (!visible || !pointer.active) return;
        const target = (pointer.nx + 1) / 2;
        u = reduced ? target : u + (target - u) * damp(0.12, dt);
        draw(u);
      });
    };
    img.src = src;

    return () => {
      img.onload = null;
      io.disconnect();
      releaseTick?.();
      release?.();
    };
  }, [armed, isMobile, reduced]);

  return (
    <div className="slab-invert relative z-10 flex h-[62svh] items-end justify-center overflow-clip sm:h-[88svh]">
      <canvas
        ref={canvasRef}
        aria-hidden
        className="approach h-[94%] w-auto max-w-none"
        style={{ aspectRatio: '620 / 640' }}
      />
      <p aria-hidden className="label absolute bottom-6 left-5 hidden sm:bottom-8 sm:left-8 lg:block">
        It watches you back
      </p>
    </div>
  );
}
