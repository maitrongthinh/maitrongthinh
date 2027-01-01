'use client';

import './globals.css';
import { fontVariables } from './fonts';
import PageError from './error';

/** The same screen for when the layout itself is what broke. It brings its own document. */
export default function GlobalError({ error }: { error: unknown }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <title>Something broke</title>
        <PageError error={error} />
      </body>
    </html>
  );
}
