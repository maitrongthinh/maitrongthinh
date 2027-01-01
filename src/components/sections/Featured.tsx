import { ArrowUpRight } from 'lucide-react';
import { featured } from '@/content/content';
import RevealText from '@/components/ui/RevealText';
import Tilt from '@/components/ui/Tilt';
import Rise from '@/components/ui/Rise';

/**
 * The one project with a screen of its own.
 *
 * The product shot stands in front of the name the way the ridge does in the hero, so
 * the two read as the same move.
 */
export default function Featured() {
  return (
    <section aria-label="NemoBot" className="relative z-10 overflow-clip bg-ground">
      <div className="px-5 pb-24 pt-24 sm:px-8 sm:pb-36 sm:pt-32">
        <h2 className="font-display slide-in -ml-[0.05em] text-[calc((100vw-2*var(--gutter))/6.05)] leading-[0.8]">
          <RevealText text={featured.name} className="block whitespace-nowrap" />
        </h2>

        <div className="settle relative z-10 -mt-[2.2vw] lg:mx-[9vw]">
          <Tilt>
            <a
              href={featured.href}
              target="_blank"
              rel="noreferrer"
              data-cursor="Visit"
              className="block border border-rule bg-ground-2 transition-colors hover:border-ember"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
              <img
                src={featured.image}
                alt={featured.imageAlt}
                width={1519}
                height={720}
                loading="lazy"
                className="block h-auto w-full"
              />
            </a>
          </Tilt>
        </div>

        <div className="mt-14 grid gap-12 lg:mx-[9vw] lg:mt-20 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div>
            <p className="max-w-[24ch] text-[clamp(1.5rem,2.7vw,2.75rem)] leading-[1.1] tracking-[-0.035em]">
              {featured.lead}
            </p>
            <a
              href={featured.href}
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              className="button mt-8 inline-flex items-center gap-2"
            >
              {featured.host}
              <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>

          <div>
            <p className="label flex items-center gap-2.5 text-ink">
              <span aria-hidden className="animate-blink h-2 w-2 bg-ember" />
              {featured.status}, {featured.year}. {featured.role}
            </p>
            <Rise as="ul" className="mt-6 border-t border-rule text-base leading-relaxed text-ink-dim sm:text-lg">
              {featured.points.map((p) => (
                <li key={p} className="border-b border-rule py-4">
                  {p}
                </li>
              ))}
            </Rise>
            <p className="label mt-5">{featured.stack.join(' / ')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
