'use client';

/**
 * The site's own sound: a low drone with sparse bells, generated live.
 *
 * Two detuned saws and a sub sit under a slowly opening filter; a bell from a minor
 * pentatonic scale lands every few seconds and is fed through a long delay. It never
 * repeats exactly, weighs nothing to download, and belongs to the site.
 *
 * Returns the node to connect, and a stop function.
 */
const ROOT = 55; // A1
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17];

const hz = (semitones: number, octave = 0) => ROOT * 2 ** (octave + semitones / 12);

export function startAmbient(ctx: BaseAudioContext): { out: GainNode; stop: () => void } {
  const out = ctx.createGain();
  const now = ctx.currentTime;
  out.gain.setValueAtTime(0, now);
  out.gain.linearRampToValueAtTime(0.5, now + 3);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 260;
  filter.Q.value = 3;
  filter.connect(out);

  const sources: AudioScheduledSourceNode[] = [];
  const osc = (type: OscillatorType, freq: number, gain: number, detune = 0) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    g.gain.value = gain;
    o.connect(g).connect(filter);
    o.start();
    sources.push(o);
  };
  osc('sawtooth', hz(0), 0.22, -6);
  osc('sawtooth', hz(7), 0.14, 7);
  osc('sine', hz(0), 0.55);
  osc('triangle', hz(0, 1), 0.12, 4);

  // The filter breathes: about one swell every fourteen seconds.
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 0.07;
  depth.gain.value = 170;
  lfo.connect(depth).connect(filter.frequency);
  lfo.start();
  sources.push(lfo);

  const delay = ctx.createDelay(2);
  const feedback = ctx.createGain();
  delay.delayTime.value = 0.62;
  feedback.gain.value = 0.55;
  delay.connect(feedback).connect(delay);
  delay.connect(out);

  const bell = (at: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = hz(SCALE[Math.floor(Math.random() * SCALE.length)], 3);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.09, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 2.8);
    o.connect(g);
    g.connect(out);
    g.connect(delay);
    o.start(at);
    o.stop(at + 3);
  };

  // Scheduled a few seconds ahead, so a throttled background tab keeps time.
  let nextBell = now + 2.5;
  const schedule = () => {
    while (nextBell < ctx.currentTime + 6) {
      bell(nextBell);
      nextBell += 1.6 + Math.random() * 3.4;
    }
  };
  schedule();
  const timer = setInterval(schedule, 2000);

  return {
    out,
    stop: () => {
      clearInterval(timer);
      sources.forEach((s) => s.stop());
      out.disconnect();
    },
  };
}
