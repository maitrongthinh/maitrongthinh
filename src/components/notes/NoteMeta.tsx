import Link from 'next/link';
import { formatDate, notes } from '@/content/content';

/** Top of every note. Reads the index row, so date and length cannot drift from it. */
export default function NoteMeta({ slug }: { slug: string }) {
  const note = notes.find((n) => n.slug === slug);
  if (!note) return null;

  return (
    <div className="flex flex-wrap items-baseline justify-between gap-4">
      <Link href="/notes/" data-cursor="link" className="label link-line text-ink">
        All notes
      </Link>
      <span className="label">
        {formatDate(note.date, 'long')}, {note.readingTime} read
      </span>
    </div>
  );
}
