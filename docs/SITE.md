# Portfolio

Next.js static export on GitHub Pages. No server and no database.

The page tells one story. The hero opens on a rock covered in moss and flowers. The moss
burns off around the cursor and grows back behind it; scrolling burns the rest. Over the
last screen, on the same rock, it grows back.

The root [`README.md`](../README.md) is the GitHub **profile** README. This is the project
documentation; deployment lives in [`DEPLOY.md`](../DEPLOY.md).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export into out/
npm run serve:out  # serve out/ at http://localhost:4173, check this before deploying
npm run lint
npm run typecheck
```

---

## 1. Content

**Edit one file: [`src/content/content.ts`](../src/content/content.ts).**

| What | Where |
| --- | --- |
| Name, role, tagline, about text, socials, public URL | `site` |
| Email and Discord | `contact` |
| The project with its own screen | `featured` |
| The other projects | `showcaseRepos` |
| Tools, and where each is in use | `skills` |
| Timeline | `timeline` |
| Sound | `soundtrack` |
| Notes index | `notes` |
| Menu | `nav` |

**Email.** With `contact.email` set, the address is listed with the other channels and the
form offers Gmail and the mail app next to Discord. Empty, it offers Discord alone.

**Projects.** Title, description and stack are written by hand in `showcaseRepos`; year and
link are refreshed from GitHub at build time. A build without network still has every row.

**GitHub section.** Fetched at build time in [`src/lib/github.ts`](../src/lib/github.ts).
What cannot be fetched is left out of the page. Nothing is ever filled in with made-up
numbers.

---

## 2. Assets

| File | What it is | Made by |
| --- | --- | --- |
| `public/images/land-bare.webp`, `land-grown.webp` | The landscape in its two states, cut out of the black so the name can sit behind the ridge | `python scripts/bake-land.py` from `assets/land-*.webp` |
| `public/images/hero-sprites.webp` | The head, 24 tiles from left profile to right | `python scripts/bake-sprites.py` from `assets/hero.mp4` |
| `public/images/nemobot.webp` | The product shot | Screenshot of nemobot.bond |
| `public/og.jpg` | Image shown when the link is shared, 1200x630 | Screenshot of the hero |
| `src/fonts/` | Archivo, Inter, JetBrains Mono, self-hosted (SIL OFL) | |

The Python scripts need `ffmpeg`, Pillow and numpy, and only when an asset changes.

**Sound.** By default the site plays a generated piece ([`src/lib/ambient.ts`](../src/lib/ambient.ts)).
To use a track, put an mp3 in `public/audio/` and set `soundtrack.src` to
`'/audio/your-file.mp3'`. Only publish music you have the rights to.

---

## 3. Notes

1. Create `src/app/notes/<slug>/page.mdx`:

```mdx
import NoteMeta from '@/components/notes/NoteMeta';
import NoteFooter from '@/components/notes/NoteFooter';

export const metadata = { title: 'Your title', description: 'One line.' };

<NoteMeta slug="your-slug" />

# Your title

Plain Markdown from here.

<NoteFooter slug="your-slug" />
```

2. Add a row to `notes` in `content.ts`.

---

## 4. How it is built

- **One frame loop** ([`src/lib/ticker.ts`](../src/lib/ticker.ts)). Cursor and scroll live in
  plain modules; consumers read them inside the loop and write to the DOM or to the
  canvas.
  React never re-renders for movement.
- **The burning rock** ([`src/lib/burn.ts`](../src/lib/burn.ts)) is one WebGL2 rectangle
  mixing two photographs by a heat map; no 3D library. The numbers to play with: `COOL`
  (how fast moss returns), `MAX_HEAT` (how long a spot stays open), and `brush.r` in
  [`LandPlate.tsx`](../src/components/land/LandPlate.tsx) (size of the hole). Until it has
  loaded there is a plain image; without WebGL two CSS masks stand in.
- **Scroll motion** is mostly CSS (`animation-timeline: view()`): `.settle`, `.slide-in`,
  `.wedge`, `.approach`, `.grow-width` in `globals.css`. Browsers without it show the end
  state. What needs a script is a small component in `src/components/ui/`: `RevealText`,
  `ScrubWords`, `Digits`, `RowMotion`, `Ignite`, `Ribbon`, `Tilt`. A section that clips must
  use `overflow-clip`, not `overflow-hidden`, or the CSS ones stop.
- **Colour.** Black, bone, and one accent: `--color-ember`, for what is live, active or
  focused. Every other colour comes from the artwork. `.slab-invert` swaps the tokens for a
  paper section.
- **Browser translation** rewrites text React is holding on to, which used to take the whole
  page down. A small patch in `layout.tsx` makes that safe; display type is `translate="no"`.
- **Reduced motion** turns off smooth scrolling, the pinned hero and every reveal. The
  head and the fire still follow the cursor, because the visitor is the one moving them.
