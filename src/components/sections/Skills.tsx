import { skills } from '@/content/content';
import RevealText from '@/components/ui/RevealText';

/**
 * The stack as one block of type.
 *
 * It replaced eight progress bars with self-scored percentages. Where a tool is in
 * use on this page, the small print under it says where; pointing at one dims the
 * others.
 */
export default function Skills() {
  return (
    <section id="stack" className="relative z-10 bg-ground">
      <div className="px-5 py-24 sm:px-8 sm:py-36">
        <h2 className="label mb-10 text-ink sm:mb-14">What I work with</h2>
        <ul className="group/stack flex flex-wrap items-start gap-x-[3.4vw] gap-y-6 sm:gap-y-9">
          {skills.map((s) => (
            <li
              key={s.name}
              className="transition-[opacity,color] duration-300 hover:text-ember hover:!opacity-100 group-has-[li:hover]/stack:opacity-25"
            >
              <span className="font-display block text-[clamp(2.35rem,9vw,10rem)] normal-case leading-[0.95]">
                <RevealText text={s.name} className="block" />
              </span>
              <span className="label mt-2 block min-h-[1.5em]">{s.seen}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
