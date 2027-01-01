'use client';

import { useEffect, useRef } from 'react';
import { acquirePointer, pointer } from '@/lib/pointer';
import { damp, onTick } from '@/lib/ticker';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Leans its content towards the cursor while the cursor is over it. */
export default function Tilt({
  children,
  className,
  max = 5,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || isMobile || reduced) return;
    const release = acquirePointer(0.1);
    let over = false;
    let x = 0;
    let y = 0;
    let still = true;
    const enter = () => {
      over = true;
      still = false;
    };
    const leave = () => (over = false);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);

    const releaseTick = onTick((dt) => {
      if (still) return;
      const r = el.getBoundingClientRect();
      const tx = over ? ((pointer.rawX - r.left) / r.width - 0.5) * 2 : 0;
      const ty = over ? ((pointer.rawY - r.top) / r.height - 0.5) * 2 : 0;
      x += (tx - x) * damp(0.1, dt);
      y += (ty - y) * damp(0.1, dt);
      if (!over && Math.abs(x) + Math.abs(y) < 0.004) {
        still = true;
        el.style.transform = '';
        return;
      }
      el.style.transform = `perspective(1300px) rotateY(${(x * max).toFixed(2)}deg) rotateX(${(-y * max).toFixed(2)}deg)`;
    });
    return () => {
      releaseTick();
      release();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.style.transform = '';
    };
  }, [isMobile, reduced, max]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
