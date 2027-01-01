import type { Metadata, Viewport } from 'next';
import './globals.css';
import { fontVariables } from './fonts';
import { site } from '@/content/content';
import SmoothScroll from '@/components/shell/SmoothScroll';
import CustomCursor from '@/components/shell/CustomCursor';
import Nav from '@/components/shell/Nav';
import { AudioProvider } from '@/components/audio/AudioProvider';

const title = `${site.name} — ${site.role}`;
const description = `${site.tagline} ${site.about[0]}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s — ${site.name}` },
  description,
  openGraph: {
    title,
    description,
    type: 'website',
    siteName: site.name,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#060607',
  colorScheme: 'dark',
};

/**
 * Runs before the first paint. Marks the tab as already seen, so the opening curtain
 * plays once per tab instead of on every page load.
 */
const SEEN = `try{if(sessionStorage.seen)document.documentElement.dataset.seen='';sessionStorage.seen=1}catch(e){}`;

/**
 * Lets the page survive being translated by the browser.
 *
 * Google Translate swaps text nodes for elements of its own. React still holds the old
 * ones, and the next time it inserts or removes something beside them the browser throws
 * and the whole page is replaced by an error screen. These two methods now work on
 * whatever stands where the missing node was, and only then.
 */
const TRANSLATABLE = `(function(p){var i=p.insertBefore,r=p.removeChild;function at(o,n){while(n&&n.parentNode!==o)n=n.parentNode;return n||null}p.insertBefore=function(n,b){return i.call(this,n,b&&b.parentNode!==this?at(this,b):b)};p.removeChild=function(c){if(c&&c.parentNode!==this){var a=at(this,c);if(a)r.call(this,a);return c}return r.call(this,c)}})(Node.prototype)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${SEEN};${TRANSLATABLE}` }} />
      </head>
      <body>
        <a
          href="#main"
          className="button fixed left-4 top-4 z-[400] -translate-y-24 bg-ground focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <AudioProvider>
          <CustomCursor />
          <Nav />
          <SmoothScroll>{children}</SmoothScroll>
        </AudioProvider>
      </body>
    </html>
  );
}
