'use client';

/** Something in the page threw. The bar and the menu around it still work. */
export default function PageError({ error }: { error: unknown }) {
  return (
    <main id="main" className="flex min-h-[100svh] flex-col justify-end bg-ground px-5 pb-10 pt-32 sm:px-8">
      <h1 className="font-display text-[clamp(3.25rem,11vw,11rem)]">It burnt down</h1>
      <p className="mt-8 max-w-[46ch] text-lg text-ink-dim">
        Something on this page broke. Reloading usually brings it back.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="button mt-8 self-start"
      >
        Reload
      </button>
      <p className="mt-10 max-w-[80ch] font-mono text-xs text-ink-dim [overflow-wrap:anywhere]">
        {error instanceof Error ? `${error.name}: ${error.message}` : String(error)}
      </p>
    </main>
  );
}
