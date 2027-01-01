'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { soundtrack } from '@/content/content';
import { asset } from '@/lib/asset';
import { startAmbient } from '@/lib/ambient';
import { onTick, PRIORITY } from '@/lib/ticker';

/**
 * Frequency-band energies, 0..1. Held in a ref, not state: the landscape reads them
 * every frame, and state would re-render the tree at frame rate. All zero while
 * nothing is playing — the meter used to move on its own in silence.
 */
export type AudioLevels = { bass: number; mid: number; treble: number; level: number };

type AudioApi = { playing: boolean; failed: boolean; toggle: () => void };

const ApiCtx = createContext<AudioApi | null>(null);
const LevelsCtx = createContext<React.RefObject<AudioLevels> | null>(null);

/** Bin ranges for a 2048-point FFT (about 21.5Hz per bin). */
const BANDS = { bass: [1, 8], mid: [8, 93], treble: [93, 372] } as const;

type Graph = { ctx: AudioContext; analyser: AnalyserNode; el?: HTMLAudioElement };

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const levels = useRef<AudioLevels>({ bass: 0, mid: 0, treble: 0, level: 0 });
  const graph = useRef<Graph | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  /** Built on the first press: browsers refuse an AudioContext before a gesture. */
  const ensure = useCallback((): Graph => {
    if (graph.current) return graph.current;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.86;
    analyser.connect(ctx.destination);

    let el: HTMLAudioElement | undefined;
    if (soundtrack.src) {
      el = new Audio(asset(soundtrack.src));
      el.loop = true;
      ctx.createMediaElementSource(el).connect(analyser);
    } else {
      startAmbient(ctx).out.connect(analyser);
    }
    graph.current = { ctx, analyser, el };
    return graph.current;
  }, []);

  const toggle = useCallback(async () => {
    try {
      const { ctx, el } = ensure();
      if (playing) {
        el?.pause();
        await ctx.suspend();
        setPlaying(false);
      } else {
        await ctx.resume();
        await el?.play();
        setPlaying(true);
        setFailed(false);
      }
    } catch {
      setPlaying(false);
      setFailed(true);
    }
  }, [ensure, playing]);

  useEffect(() => {
    const g = graph.current;
    const l = levels.current;
    if (!playing || !g) return;
    const data = new Uint8Array(new ArrayBuffer(g.analyser.frequencyBinCount));
    const avg = ([from, to]: readonly [number, number]) => {
      let sum = 0;
      for (let i = from; i < to; i++) sum += data[i];
      return sum / (to - from) / 255;
    };

    const release = onTick(() => {
      g.analyser.getByteFrequencyData(data);
      l.bass = avg(BANDS.bass);
      l.mid = avg(BANDS.mid);
      l.treble = avg(BANDS.treble);
      l.level = l.bass * 0.6 + l.mid * 0.3 + l.treble * 0.1;
    }, PRIORITY.store);

    return () => {
      release();
      l.bass = l.mid = l.treble = l.level = 0;
    };
  }, [playing]);

  useEffect(
    () => () => {
      void graph.current?.ctx.close();
      graph.current = null;
    },
    [],
  );

  const api = useMemo(() => ({ playing, failed, toggle }), [playing, failed, toggle]);

  return (
    <LevelsCtx.Provider value={levels}>
      <ApiCtx.Provider value={api}>{children}</ApiCtx.Provider>
    </LevelsCtx.Provider>
  );
}

export function useAudio(): AudioApi {
  const ctx = useContext(ApiCtx);
  if (!ctx) throw new Error('useAudio must be used inside <AudioProvider>');
  return ctx;
}

/** Levels only. Never re-renders, so it is the one to use inside a frame loop. */
export function useAudioLevels(): React.RefObject<AudioLevels> {
  const ctx = useContext(LevelsCtx);
  if (!ctx) throw new Error('useAudioLevels must be used inside <AudioProvider>');
  return ctx;
}
