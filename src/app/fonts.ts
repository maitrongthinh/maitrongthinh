import localFont from 'next/font/local';

/**
 * Self-hosted faces, so a build never depends on reaching Google Fonts.
 *
 * The display face is Archivo at weight 900, slightly widened. It replaces Archivo
 * Black because that cut has no Vietnamese glyphs: `Ọ` and `Ị` were missing, and
 * the name had to be set without its marks or in another font. Each Vietnamese
 * subset is its own small file behind the Latin one in the stack (see the
 * `--font-*` variables in globals.css); the browser only reaches for it when a
 * glyph is missing from the first.
 *
 * All three families are under the SIL Open Font License; the licences sit next to
 * the files in `src/fonts/`.
 */
const display = localFont({
  src: '../fonts/archivo-black-latin.woff2',
  weight: '900',
  variable: '--font-archivo',
  display: 'swap',
});

const displayVi = localFont({
  src: '../fonts/archivo-black-vietnamese.woff2',
  weight: '900',
  variable: '--font-archivo-vi',
  display: 'swap',
  adjustFontFallback: false,
});

const body = localFont({
  src: [
    { path: '../fonts/inter-latin-400.woff2', weight: '400' },
    { path: '../fonts/inter-latin-600.woff2', weight: '600' },
  ],
  variable: '--font-inter',
  display: 'swap',
});

const bodyVi = localFont({
  src: [
    { path: '../fonts/inter-vietnamese-400.woff2', weight: '400' },
    { path: '../fonts/inter-vietnamese-600.woff2', weight: '600' },
  ],
  variable: '--font-inter-vi',
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

const mono = localFont({
  src: '../fonts/jetbrains-mono-latin-400.woff2',
  weight: '400',
  variable: '--font-mono-jb',
  display: 'swap',
  adjustFontFallback: false,
});

export const fontVariables = [display, displayVi, body, bodyVi, mono]
  .map((f) => f.variable)
  .join(' ');
