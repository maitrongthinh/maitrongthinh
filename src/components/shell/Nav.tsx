'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { channels, contact, nav, site } from '@/content/content';
import Roll from '@/components/ui/Roll';
import SoundToggle from '@/components/audio/SoundToggle';

/**
 * In-page links are plain anchors, so SmoothScroll alone moves the page. Through
 * `next/link` the router scrolled as well, and the two took turns winning.
 */
function Go({ href, ...rest }: React.ComponentProps<'a'> & { href: string }) {
  return href.startsWith('#') ? <a href={href} {...rest} /> : <Link href={href} {...rest} />;
}

/**
 * Fixed top bar, plus a fullscreen menu below `lg`.
 *
 * The links switch to the menu at `lg` rather than `md`: at 768px the row and the
 * contact button do not both fit, and the button sat on top of the last link.
 *
 * The bar stays above the open menu, so the button that opened it is the button that
 * closes it. Escape closes it too, and `inert` keeps its links out of the tab order
 * while it is shut.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState('');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const onHome = pathname === '/' || pathname === '';

  // Section links are bare hashes at home and rooted (`/#work`) everywhere else.
  const resolve = (href: string) => (href.startsWith('#') && !onHome ? `/${href}` : href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Which section is under the middle of the screen.
  useEffect(() => {
    if (!onHome) return;
    const targets = nav.flatMap((n) =>
      n.href.startsWith('#') ? (document.querySelector(n.href) ?? []) : [],
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = `#${e.target.id}`;
          setCurrent((cur) => (e.isIntersecting ? id : cur === id ? '' : cur));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    // Rotating or resizing past the breakpoint hides the menu; unlock with it.
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const isCurrent = (href: string) =>
    href.startsWith('#') ? onHome && current === href : pathname.startsWith(href);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[120] flex h-[72px] items-center justify-between px-5 lg:grid lg:grid-cols-[1fr_auto_1fr] transition-colors duration-300 sm:px-8 ${
          scrolled || !onHome || open ? 'bg-ground' : ''
        }`}
      >
        {/* How far down the page this is. */}
        <span aria-hidden className="read-line absolute inset-x-0 bottom-0 h-[2px] bg-ember" />
        <Go
          href={onHome ? '#hero' : '/'}
          onClick={() => setOpen(false)}
          data-cursor="link"
          aria-label={`${site.shortName}, home`}
          className="font-display justify-self-start text-2xl leading-none"
        >
          {site.shortName}
        </Go>

        <nav aria-label="Sections" className="hidden items-center gap-8 lg:flex">
          {nav.map((item) => (
            <Go
              key={item.href}
              href={resolve(item.href)}
              data-cursor="link"
              aria-current={isCurrent(item.href) ? 'true' : undefined}
              className={`label flex items-center gap-2 py-2 transition-colors ${
                isCurrent(item.href) ? 'text-ember' : 'text-ink'
              }`}
            >
              <Roll text={item.label} />
            </Go>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-self-end lg:gap-3">
        <SoundToggle />
        <a
          href={contact.discordInvite}
          target="_blank"
          rel="noreferrer"
          data-cursor="link"
          className="button hidden px-4 py-2.5 lg:block"
        >
          Join Discord
        </a>

        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
          className="-mr-2.5 flex h-11 w-11 flex-col items-center justify-center gap-[7px] lg:hidden"
        >
          <span
            className={`h-[2px] w-6 bg-ink transition-transform duration-300 ${open ? 'translate-y-[4.5px] rotate-45' : ''}`}
          />
          <span
            className={`h-[2px] w-6 bg-ink transition-transform duration-300 ${open ? '-translate-y-[4.5px] -rotate-45' : ''}`}
          />
        </button>
        </div>
      </header>

      <div
        id="menu"
        inert={!open}
        className={`fixed inset-0 z-[115] flex flex-col overflow-y-auto bg-ground px-5 pb-10 pt-24 transition-opacity duration-300 sm:px-8 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <nav aria-label="Menu" className="my-auto">
          {nav.map((item, i) => (
            <Go
              key={item.href}
              href={resolve(item.href)}
              onClick={() => setOpen(false)}
              className="block border-b border-rule py-3 active:text-ember"
              style={{
                transform: open ? 'none' : 'translateY(24px)',
                opacity: open ? 1 : 0,
                transition: `transform 600ms var(--ease-brut) ${i * 40}ms, opacity 400ms ${i * 40}ms`,
              }}
            >
              <span className="font-display text-[clamp(2.2rem,11vw,5rem)]">{item.label}</span>
            </Go>
          ))}
        </nav>

        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
          {channels.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="label link-line"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
