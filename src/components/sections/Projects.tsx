import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/content/content';
import RowMotion from '@/components/ui/RowMotion';

/**
 * The rest of the work, on paper.
 *
 * The description is always there: it used to open on hover, so on a phone it did not
 * exist. Hover only turns the row dark and heats the title; the dark comes in from whichever
 * edge the cursor crossed.
 */
export default function Projects({ projects }: { projects: Project[] }) {
  return (
    <section aria-label="More work" className="slab-invert wedge relative z-10">
      <RowMotion>
        {projects.map((p) => (
          <li key={p.id} className="group/row relative">
            <span aria-hidden data-rule className="absolute inset-x-0 bottom-0 h-px bg-rule group-last/row:hidden" />
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              data-cursor="Open"
              className="wipe group grid gap-x-10 gap-y-4 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[1.1fr_1fr_auto]"
            >
              <h3 className="font-display overflow-clip text-[clamp(2.1rem,5vw,5.25rem)] transition-[color,transform] duration-500 [overflow-clip-margin:0.12em] [overflow-wrap:anywhere] group-hover:translate-x-[0.18em] group-hover:text-[#ff6a2b] group-focus-visible:text-[#ff6a2b] motion-reduce:transform-none">
                <span data-lift className="block">
                  {p.title}
                </span>
              </h3>
              <div data-fade>
                <p className="max-w-[56ch] text-base leading-relaxed text-ink-dim transition-colors duration-300 group-hover:text-[#c9c7c0] group-focus-visible:text-[#c9c7c0]">
                  {p.blurb}
                </p>
                <p className="label mt-4 transition-colors duration-300 group-hover:text-[#a09f99] group-focus-visible:text-[#a09f99]">
                  {p.stack.join(' / ')}
                </p>
              </div>
              <span className="label flex items-center gap-3 self-start transition-colors duration-300 group-hover:text-[#f2f0eb] group-focus-visible:text-[#f2f0eb]">
                {p.year}
                <ArrowUpRight
                  size={18}
                  aria-hidden
                  className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </span>
            </a>
          </li>
        ))}
      </RowMotion>
    </section>
  );
}
