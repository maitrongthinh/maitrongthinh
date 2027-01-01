import { timeline } from '@/content/content';
import SectionHeading from '@/components/ui/SectionHeading';
import Digits from '@/components/ui/Digits';
import Rise from '@/components/ui/Rise';

/**
 * Path. The year is the largest thing in each entry, because on a timeline it is the
 * point; the rule above it draws itself as the entry arrives.
 */
export default function Experience() {
  return (
    <section id="path" className="slab-invert wedge wedge-left relative z-10">
      <div className="px-5 py-24 sm:px-8 sm:py-36">
        <SectionHeading title="Path" />

        <ol className="mt-14 space-y-16 sm:mt-24 sm:space-y-28">
          {timeline.map((entry) => (
            <li key={entry.title}>
              <span aria-hidden className="grow-width mb-6 block h-[3px] bg-ink" />
              <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
                <p className="font-display text-[clamp(3rem,8vw,8.5rem)]">
                  <Digits value={entry.from} />
                  <span className="label ml-3 inline-block align-top text-ink">to {entry.to}</span>
                </p>
                <Rise>
                  <h3 className="text-[clamp(1.6rem,3vw,3rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
                    {entry.title}
                  </h3>
                  <p className="label mt-3">{entry.org}</p>
                  {entry.points.map((point) => (
                    <p key={point} className="mt-4 max-w-[58ch] text-base leading-relaxed text-ink-dim sm:text-lg">
                      {point}
                    </p>
                  ))}
                </Rise>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
