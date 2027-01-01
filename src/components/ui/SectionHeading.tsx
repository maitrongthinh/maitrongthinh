import RevealText from './RevealText';

/** Oversized section title with an optional line of context beside it. */
export default function SectionHeading({ title, aside }: { title: string; aside?: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
      <h2 className="font-display text-[clamp(3.25rem,11vw,11rem)]">
        <RevealText text={title} className="block" />
      </h2>
      {aside && <p className="label max-w-[34ch] pb-2 sm:text-right">{aside}</p>}
    </header>
  );
}
