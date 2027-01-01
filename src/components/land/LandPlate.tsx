'use client';

import { useEffect, useRef } from 'react';
import { acquirePointer, pointer } from '@/lib/pointer';
import { damp, onTick } from '@/lib/ticker';
import { createBurn, type Burn } from '@/lib/burn';
import { land } from '@/content/content';
import { useAudioLevels } from '@/components/audio/AudioProvider';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The landscape.
 *
 * `burn` — it stands overgrown. The moss around the cursor burns off, shows the bare
 * rock, and grows back once the cursor has gone. Before the cursor has moved, a small
 * fire wanders along the ridge by itself, so the first screen shows what it does without
 * an instruction. On touch screens the finger does it. Scrolling through the hero burns
 * whatever is left.
 *
 * `grow` — it stands bare, and the moss crosses it as the page reaches its end.
 *
 * What the server renders is a plain image of the overgrown rock. The live version is
 * drawn over it once both images are in; without WebGL, two CSS masks do the same with
 * a plain soft edge.
 */
export default function LandPlate({
  mode,
  className = '',
  eager = false,
}: {
  mode: 'burn' | 'grow';
  className?: string;
  /** Load the resting plate at once — for the one on the first screen. */
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const levels = useAudioLevels();
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || (mode === 'grow' && reduced)) return;
    const still = el.querySelector('img')!;
    const pin = el.closest<HTMLElement>('[data-pin]');

    let disposed = false;
    let visible = false;
    const cleanups: (() => void)[] = [];

    const start = async () => {
      // The second plate waits until the first has had the network to itself.
      if (document.readyState !== 'complete') {
        await new Promise((r) => window.addEventListener('load', r, { once: true }));
      }
      const [grown, bare] = await Promise.all([load(land.grown), load(land.bare)]);
      if (disposed) return;

      let burn: Burn | null = null;
      const canvas = document.createElement('canvas');
      canvas.className = 'absolute inset-0 h-full w-full';
      try {
        burn = createBurn(canvas, grown, bare, !reduced);
        el.append(canvas);
        const lost = () => {
          burn = null;
          canvas.remove();
          still.style.opacity = '';
        };
        canvas.addEventListener('webglcontextlost', lost);
        cleanups.push(() => {
          canvas.removeEventListener('webglcontextlost', lost);
          burn?.dispose();
          canvas.remove();
        });
      } catch {
        bare.className = still.className;
        bare.alt = '';
        el.prepend(bare);
        el.dataset.plain = mode;
        cleanups.push(() => {
          bare.remove();
          delete el.dataset.plain;
        });
      }

      const fit = () => {
        // The photographs are 1280px wide; drawing far beyond that only costs fill.
        const w = Math.min(isMobile ? 1100 : 1600, el.offsetWidth * Math.min(2, devicePixelRatio));
        burn?.resize(Math.round(w), Math.round((w * land.height) / land.width));
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      cleanups.push(() => ro.disconnect());

      // A finger only counts while it is down.
      let touch: { x: number; y: number } | null = null;
      if (isMobile && mode === 'burn') {
        const on = (e: TouchEvent) => {
          touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        };
        const off = () => {
          touch = null;
        };
        window.addEventListener('touchstart', on, { passive: true });
        window.addEventListener('touchmove', on, { passive: true });
        window.addEventListener('touchend', off);
        window.addEventListener('touchcancel', off);
        cleanups.push(() => {
          window.removeEventListener('touchstart', on);
          window.removeEventListener('touchmove', on);
          window.removeEventListener('touchend', off);
          window.removeEventListener('touchcancel', off);
        });
      }

      const brush = { x: 0, y: 0, r: 0.1, speed: 0 };
      let held = false;
      let idle = 0;
      let shown = false;
      let front = mode === 'grow' ? 2 : -1;

      cleanups.push(acquirePointer(0.1));
      cleanups.push(
        onTick((dt, now) => {
          if (!visible) return;
          const box = el.getBoundingClientRect();
          const vh = window.innerHeight;

          // 1. Scroll: where the front stands, -0.35 (untouched) to 1.35 (all of it).
          let p = 0;
          if (mode === 'grow') {
            p = 1 - clamp((vh * 0.6 - box.top) / (box.height * 0.55));
          } else if (pin && !reduced) {
            const r = pin.getBoundingClientRect();
            p = clamp((-r.top / Math.max(1, r.height - vh) - 0.06) / 0.8);
          }
          const goal = -0.35 + p * 1.7;
          front += (goal - front) * (front === 2 || front === -1 ? 1 : damp(0.16, dt));
          if (Math.abs(goal - front) < 0.0005) front = goal;

          // 2. The cursor, a finger, or the fire that wanders on its own.
          let active: typeof brush | null = null;
          if (mode === 'burn' && p < 1) {
            const at = isMobile ? touch : pointer.active ? { x: pointer.rawX, y: pointer.rawY } : null;
            idle = at ? 0 : idle + dt;
            let tx = 0;
            let ty = 0;
            let on = false;
            if (at) {
              tx = (at.x - box.left) / box.width;
              ty = (at.y - box.top) / box.height;
              on = tx > -0.2 && tx < 1.2 && ty > -0.3 && ty < 1.2;
            } else if (!reduced && idle > (isMobile ? 1.5 : 0) && p === 0) {
              // Along the ridge, which climbs from lower left to upper right.
              const lo = clamp(-box.left / box.width) + 0.1;
              const hi = clamp((window.innerWidth - box.left) / box.width) - 0.1;
              tx = lo + (hi - lo) * (0.5 - 0.5 * Math.cos(now / 2600));
              ty = 0.8 - tx * 0.48;
              on = true;
            }
            if (on) {
              const k = held ? damp(0.24, dt) : 1;
              const dx = (tx - brush.x) * k;
              const dy = (ty - brush.y) * k;
              brush.x += dx;
              brush.y += dy;
              brush.r = Math.min(190, Math.max(84, box.height * 0.22)) / box.width;
              const v = held ? Math.hypot(dx, dy) / Math.max(dt, 0.001) : 0;
              brush.speed += (Math.min(1, v * 1.6) - brush.speed) * damp(0.12, dt);
              active = brush;
            }
            held = on;
          } else held = false;

          // 3. Draw.
          if (burn) {
            burn.frame(dt, active, front, mode === 'burn' ? 1 : 0.4, levels.current.level * 1.4);
            if (!shown) {
              shown = true;
              still.style.opacity = '0';
            }
          } else {
            el.style.setProperty('--mx', `${(brush.x * 100).toFixed(2)}%`);
            el.style.setProperty('--my', `${(brush.y * 100).toFixed(2)}%`);
            el.style.setProperty('--r', active ? `${Math.round(brush.r * box.width)}px` : '0px');
            el.style.setProperty('--front', `${(front * 100).toFixed(1)}%`);
          }
        }),
      );
    };

    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (!visible || started) return;
        started = true;
        start().catch(() => {
          // An image did not arrive: the still stays, which is a complete picture.
        });
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(el);

    return () => {
      disposed = true;
      io.disconnect();
      cleanups.forEach((fn) => fn());
      still.style.opacity = '';
    };
  }, [mode, isMobile, reduced, levels]);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`land-plate pointer-events-none absolute ${className}`}
      style={{ aspectRatio: `${land.width} / ${land.height}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
      <img
        src={land.grown}
        alt=""
        width={land.width}
        height={land.height}
        className="absolute inset-0 h-full w-full"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
      />
    </div>
  );
}
