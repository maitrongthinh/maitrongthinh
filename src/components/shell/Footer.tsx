import { channels, site } from '@/content/content';
import RevealText from '@/components/ui/RevealText';
import LandPlate from '@/components/land/LandPlate';

/**
 * Closing plate: the hero's frame again, with the rock overgrown.
 *
 * Same name, same ridge, same crop. It arrives burnt, and the moss crosses it as the
 * page reaches its end, so the last screen answers the first one. Rendered at build time, which is why the
 * year here can never disagree with itself between server and browser.
 */
export default function Footer() {
  return (
    <footer className="stage grain relative z-10 isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ground">
      <p
        aria-hidden
        className="font-display stage-name left-5 z-10 sm:left-8"
      >
        {site.nameLines.map((line) => (
          <RevealText key={line} text={line} decorative className="block whitespace-nowrap" />
        ))}
      </p>

      <LandPlate mode="grow" className="z-20" />

      <div className="copy-scrim relative z-30 flex flex-col items-start gap-5 self-start px-5 pb-8 sm:px-8 md:items-end md:self-end md:text-right">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                target={c.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                data-cursor="link"
                className="label link-line text-ink"
              >
                {c.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="label">
          &copy; {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
