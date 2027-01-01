import { ArrowDown } from 'lucide-react';
import { site } from '@/content/content';
import RevealText from '@/components/ui/RevealText';
import LandPlate from './LandPlate';
import HeroMotion from './HeroMotion';

/**
 * Opening frame: the name, and the rock standing in front of it.
 *
 * The name sits behind the ridge, which is why the plates are cut out of their
 * background. The copy goes in the void under the overhang at the lower right, the one
 * place the picture leaves empty.
 *
 * The frame holds still for most of a screen of scrolling. In that time the moss burns
 * off from left to right and the two halves of the name part (see HeroMotion).
 */
export default function Hero() {
  return (
    <section id="hero" data-pin className="relative z-10 h-[185svh] bg-ground motion-reduce:h-auto">
      <div className="stage grain sticky top-0 isolate h-[100svh] min-h-[560px] overflow-hidden bg-ground">
        <HeroMotion />
        <h1 className="font-display stage-name left-5 z-10 sm:left-8">
          <span className="sr-only">{site.name}</span>
          {site.nameLines.map((line, i) => (
            <span key={line} data-line className="block will-change-transform">
              <RevealText
                text={line}
                decorative
                onScroll={false}
                delay={0.55 + i * 0.12}
                className="block whitespace-nowrap"
              />
            </span>
          ))}
        </h1>

        <div data-rock className="anim-rock absolute inset-0 z-20 will-change-transform">
          <LandPlate mode="burn" eager />
        </div>

        <div
          data-copy
          className="copy-scrim absolute inset-x-5 bottom-8 z-30 sm:inset-x-8 md:left-auto md:bottom-10 md:w-[min(30rem,38vw)]"
        >
          <p className="label anim-fade-up mb-3 flex items-center gap-2.5" style={{ animationDelay: '0.9s' }}>
            {site.available && (
              <span aria-hidden className="animate-blink h-2 w-2 shrink-0 bg-ember" />
            )}
            <span>
              {site.role}, {site.location}
              {site.available && '. Open to work'}
            </span>
          </p>
          <p
            className="anim-fade-up text-[clamp(1.25rem,1.9vw,1.9rem)] leading-[1.15] tracking-[-0.025em]"
            style={{ animationDelay: '1s' }}
          >
            {site.tagline}
          </p>
          <a
            href="#work"
            data-cursor="link"
            className="button anim-fade-up mt-6 inline-flex items-center gap-2 bg-ground"
            style={{ animationDelay: '1.1s' }}
          >
            See the work
            <ArrowDown size={15} aria-hidden className="animate-nudge" />
          </a>
        </div>
      </div>
    </section>
  );
}
