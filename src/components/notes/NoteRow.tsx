import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { formatDate, type Note } from '@/content/content';

/** One note in a list. Shared by the home page and the notes index. */
export default function NoteRow({ note }: { note: Note }) {
  return (
    <li className="border-t border-rule last:border-b">
      <Link
        href={`/notes/${note.slug}/`}
        data-cursor="Read"
        className="group grid gap-x-16 gap-y-5 py-10 sm:py-14 lg:grid-cols-[1.35fr_1fr]"
      >
        <span className="text-[clamp(1.9rem,4.6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.045em] transition-[color,transform] duration-500 group-hover:translate-x-3 group-hover:text-ember motion-reduce:transform-none">
          {note.title}
        </span>
        <span>
          <span className="block max-w-[52ch] text-base leading-relaxed text-ink-dim sm:text-lg">
            {note.summary}
          </span>
          <span className="label mt-6 flex items-center gap-2">
            {formatDate(note.date)}, {note.readingTime}
            <ArrowUpRight size={15} aria-hidden />
          </span>
        </span>
      </Link>
    </li>
  );
}
