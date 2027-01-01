'use client';

import { useEffect, useRef } from 'react';
import { VolumeX } from 'lucide-react';
import { onTick } from '@/lib/ticker';
import { useAudio, useAudioLevels } from './AudioProvider';

const BARS = [0.7, 1, 0.55, 0.85];

/**
 * Sound on, sound off: one square in the top bar.
 *
 * It replaced a 340px docked player that sat on top of the copy on every screen and
 * could not be dismissed. In the bar it covers nothing. While it plays, four bars follow the real
 * signal.
 */
export default function SoundToggle() {
  const { playing, failed, toggle } = useAudio();
  const levels = useAudioLevels();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bars = ref.current?.children;
    if (!bars || !playing) return;
    const release = onTick(() => {
      const { bass, mid, treble, level } = levels.current;
      [bass, mid * 1.6, level, treble * 2.4].forEach((v, i) => {
        const h = Math.min(1, 0.15 + v * BARS[i]);
        (bars[i] as HTMLElement).style.transform = `scaleY(${h.toFixed(3)})`;
      });
    });
    return release;
  }, [playing, levels]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={failed ? 'Sound unavailable, try again' : 'Sound'}
      title={failed ? 'Sound unavailable' : playing ? 'Sound off' : 'Sound on'}
      data-cursor={playing ? 'Mute' : 'Listen'}
      className={`flex h-11 w-11 items-center justify-center transition-colors hover:text-ember ${
        playing ? 'text-ember' : 'text-ink'
      }`}
    >
      {playing ? (
        <span ref={ref} aria-hidden className="flex h-4 items-end gap-[3px]">
          {BARS.map((_, i) => (
            <span key={i} className="h-full w-[3px] origin-bottom scale-y-[0.15] bg-current" />
          ))}
        </span>
      ) : (
        <VolumeX size={19} strokeWidth={1.75} aria-hidden />
      )}
    </button>
  );
}
