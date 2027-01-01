import Link from 'next/link';
import { notes } from '@/content/content';

/** End of a note: the next one if there is one, and a way to get in touch. */
export default function NoteFooter({ slug }: { slug: string }) {
  const index = notes.findIndex((n) => n.slug === slug);
  const next = index >= 0 && notes.length > 1 ? notes[(index + 1) % notes.length] : undefined;

  return (
    <footer className="mt-20 border-t border-rule pt-8">
      {next && (
        <Link href={`/notes/${next.slug}/`} data-cursor="Read" className="group mb-10 block">
          <span className="label">Next note</span>
          <span className="mt-3 block text-3xl font-semibold tracking-[-0.04em] transition-colors group-hover:text-ember">
            {next.title}
          </span>
        </Link>
      )}
      <Link href="/#contact" data-cursor="link" className="button inline-block">
        Work with me
      </Link>
    </footer>
  );
}
