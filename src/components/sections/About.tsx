import { ArrowUpRight } from 'lucide-react';
import { channels, site } from '@/content/content';
import ScrubWords from '@/components/ui/ScrubWords';
import Rise from '@/components/ui/Rise';

/**
 * About. The statement is the heading: no title above it and no fact table beside it
 * repeating the name and the role from the first screen.
 */
export default function About() {
  return (
    <section id="about" className="relative z-10 bg-ground">
      <div className="px-5 pb-24 pt-28 sm:px-8 sm:pb-36 sm:pt-44">
        <h2 className="max-w-[17ch] text-[clamp(2.1rem,5.6vw,6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
          <ScrubWords text={site.about[0]} />
        </h2>

        <div className="mt-16 grid gap-14 sm:mt-28 lg:grid-cols-[1fr_1fr] lg:gap-24">
          <Rise className="space-y-6 text-base leading-relaxed text-ink-dim sm:text-lg">
            <p className="max-w-[52ch]">{site.about[1]}</p>
            <p className="max-w-[52ch]">
              This page is part of the work. The landscape is one rock in two states: you burn the
              moss off it, and it grows back behind you. With the sound on, the lava follows it.
            </p>
          </Rise>

          <Rise as="ul" className="border-t border-rule">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  data-cursor="link"
                  className="group flex items-baseline justify-between gap-4 border-b border-rule py-4 transition-colors hover:border-ember hover:text-ember"
                >
                  <span className="text-lg sm:text-xl">{c.label}</span>
                  <span className="flex items-center gap-2 font-mono text-sm text-ink-dim transition-colors group-hover:text-ember">
                    {c.handle}
                    <ArrowUpRight size={14} aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </Rise>
        </div>
      </div>
    </section>
  );
}
