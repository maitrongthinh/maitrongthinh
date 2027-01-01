import type { Metadata } from 'next';
import { notes } from '@/content/content';
import NoteRow from '@/components/notes/NoteRow';

export const metadata: Metadata = {
  title: 'Notes',
  description: 'Working notes on the things that were harder than they looked.',
};

/** Notes index. Deliberately plain: this is where someone reads. */
export default function NotesIndex() {
  return (
    <main id="main" className="min-h-[100svh] px-5 pb-32 pt-32 sm:px-8 sm:pt-40">
      <h1 className="font-display text-[clamp(3.5rem,13vw,13rem)]">Notes</h1>
      <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-ink-dim sm:text-lg">
        Things that were harder than they looked, written down while they were still fresh.
      </p>
      <ul className="mt-16 sm:mt-24">
        {notes.map((n) => (
          <NoteRow key={n.slug} note={n} />
        ))}
      </ul>
    </main>
  );
}
