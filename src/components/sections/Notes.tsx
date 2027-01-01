import { notes } from '@/content/content';
import NoteRow from '@/components/notes/NoteRow';

/** Notes teaser. Full bodies live at `/notes/<slug>/` as MDX routes. */
export default function Notes() {
  if (!notes.length) return null;
  return (
    <section id="notes" className="slab-invert wedge relative z-10">
      <div className="px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="label mb-6 text-ink">Written down</h2>
        <ul>
          {notes.slice(0, 3).map((n) => (
            <NoteRow key={n.slug} note={n} />
          ))}
        </ul>
      </div>
    </section>
  );
}
