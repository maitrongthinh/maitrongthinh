/**
 * Single source of truth for every piece of copy and data on the site.
 *
 * Anything still marked TODO is a guess or a gap — those are the lines worth
 * changing first. Everything else is real.
 *
 * Local media is wrapped in `asset()` so the sub-path deploy resolves it. Doing it
 * here rather than at each `<img>` keeps the components ignorant of the
 * deployment shape; see `src/lib/asset.ts` for why the prefix is needed at all.
 */
import { asset } from '@/lib/asset';

export const site = {
  name: 'MAI TRỌNG THỊNH',
  /** The name broken for the two walls that open and close the page. */
  nameLines: ['MAI TRỌNG', 'THỊNH'],
  shortName: 'MTT',
  /** Public address; every absolute URL (share image, sitemap) is built from it. */
  url: 'https://thinh.2bd.net',
  role: 'Full-stack developer',
  // TODO: city if you want it shown; this is a guess from your language, not a fact.
  location: 'Vietnam',
  githubUser: 'maitrongthinh',
  available: true,
  /** One line, hero only. About does not repeat it. */
  tagline: 'I build software that runs without me watching it.',
  about: [
    'Discord agents, backend services, and the interfaces that sit on top of them.',
    'C++, JavaScript and Python by habit; Node.js and React for anything that ends up in a browser. Self-taught, and in public since 2024.',
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/maitrongthinh' },
    { label: 'Discord', href: 'https://discord.gg/X3TT4k9jnT' },
    { label: 'YouTube', href: 'https://www.youtube.com/@thinhdzs1vn' },
    { label: 'TikTok', href: 'https://www.tiktok.com/@em_la_dev' },
    { label: 'Facebook', href: 'https://www.facebook.com/trong.thinh.379410' },
  ],
} as const;

/**
 * Contact routes. With `email` set, the address is listed everywhere the other channels
 * are and the contact form offers Gmail and the mail app next to Discord. Leave it empty
 * and the site falls back to Discord alone.
 */
export const contact = {
  email: 'trongthinhm@gmail.com',
  discordId: 'thinh_0107',
  discordInvite: 'https://discord.gg/X3TT4k9jnT',
};

export const hasEmail = contact.email.trim().length > 0;

/** Every place to find him, with the handle as it is actually typed. */
export type Channel = { label: string; handle: string; href: string };

export const channels: Channel[] = [
  ...(hasEmail
    ? [{ label: 'Email', handle: contact.email, href: `mailto:${contact.email}` }]
    : []),
  { label: 'Discord', handle: `@${contact.discordId}`, href: contact.discordInvite },
  { label: 'GitHub', handle: `@${site.githubUser}`, href: site.socials[0].href },
  { label: 'YouTube', handle: '@thinhdzs1vn', href: site.socials[2].href },
  { label: 'TikTok', handle: '@em_la_dev', href: site.socials[3].href },
  { label: 'Facebook', handle: 'trong.thinh', href: site.socials[4].href },
];

/**
 * The two landscape plates: the same rock, bare and overgrown.
 *
 * They carry the story of the page. It opens overgrown, the cursor and the scroll burn
 * the moss off, and it grows back over the last screen. Both are cut out of their black
 * background by `scripts/bake-land.py`, so type can sit behind the ridge.
 */
export const land = {
  bare: asset('/images/land-bare.webp'),
  grown: asset('/images/land-grown.webp'),
  width: 1280,
  height: 724,
};

/**
 * Head-track sprite sheet, baked by `scripts/bake-sprites.py` from `assets/hero.mp4`.
 * `frames`/`cols` must match the constants in that script.
 */
export const headSprites = {
  src: asset('/images/hero-sprites.webp'),
  frames: 24,
  cols: 6,
};

/**
 * Sound.
 *
 * With `src` empty the site plays its own generated piece (see `lib/ambient.ts`):
 * nothing to download and nothing to license. Point `src` at an mp3 in
 * `public/audio/` to use a track instead — only one you have the rights to publish.
 */
export const soundtrack: { title: string; src: string } = {
  title: 'Generated ambient',
  src: '',
};

/** The one project that gets a full screen. Copy follows nemobot.bond. */
export const featured = {
  name: 'NemoBot',
  status: 'Public beta',
  year: '2026',
  role: 'Designed, built and run solo',
  href: 'https://nemobot.bond/en',
  host: 'nemobot.bond',
  image: asset('/images/nemobot.webp'),
  imageAlt:
    'NemoBot home page: a Discord request to clean spam, with the agent waiting for the admin to confirm.',
  lead: 'An AI agent that runs a Discord server from plain instructions. You ask, it proposes the action, you confirm.',
  points: [
    'Sensitive actions wait for approval, and can be undone.',
    'Runs on a built-in model, or on your own API key per server.',
    'Memory, jobs and data stay separate for every server.',
  ],
  stack: ['Node.js', 'Discord API', 'AI agents'],
};

export type Project = {
  id: string;
  title: string;
  year: string;
  blurb: string;
  stack: string[];
  href: string;
};

/**
 * Repositories in the work index, in order.
 *
 * Title, blurb and stack are written here, from each repo's own README, so the
 * index survives a build with no network. Year and link are refreshed from GitHub
 * when it answers.
 */
export type ShowcaseRepo = { repo: string; title: string; year: string; blurb: string; stack: string[] };

export const showcaseRepos: ShowcaseRepo[] = [
  {
    repo: 'ai-minecraft',
    title: 'MindOS',
    year: '2026',
    blurb:
      'An event-driven agent for Minecraft. A slow loop plans while a fast one reacts, and recordings of failed runs are fed back to the model so it can rewrite the skill that failed.',
    stack: ['JavaScript', 'LLM agents', 'Mineflayer'],
  },
  {
    repo: 'craftVN-',
    title: 'CraftVN',
    year: '2026',
    blurb:
      'A Minecraft bot you direct in plain language, built on the open-source mindcraft. Adds multi-agent coordination, persistent memory and cost tracking across 15+ model providers.',
    stack: ['Node.js', 'Mineflayer', 'Socket.IO'],
  },
  {
    repo: 'lunaproxy-remake',
    title: 'LunaProxy',
    year: '2026',
    blurb:
      'A local proxy that gives Qwen’s web chat an OpenAI- and Anthropic-compatible API, with streaming, tool calls and a React admin panel. For research and personal use.',
    stack: ['TypeScript', 'Koa', 'React'],
  },
  {
    repo: 'webtrasua',
    title: 'Lumi Tea',
    year: '2026',
    blurb:
      'A storefront for a bubble-tea shop, in Slovak, with an animated menu and an admin area where the owner edits drinks, photos and copy.',
    stack: ['Next.js', 'TypeScript', 'Tailwind'],
  },
  {
    repo: 'bot-afk-aternos',
    title: 'Bot AFK Aternos',
    year: '2026',
    blurb:
      'Keeps a player online on a Minecraft server: signs in, eats, sleeps, defends itself and reconnects when the connection drops.',
    stack: ['Node.js', 'Minecraft'],
  },
  {
    repo: 'mindscraft-ver-remake',
    title: 'Mindcraft, patched',
    year: '2026',
    blurb:
      'A working copy of the open-source mindcraft project with my own patches and bot profiles on top.',
    stack: ['JavaScript', 'LLM agents'],
  },
];

/**
 * What he works with. `seen` names where it is in use on this page; leave it out
 * rather than guess. This replaced a set of self-scored percentages.
 */
export const skills: { name: string; seen?: string }[] = [
  { name: 'JavaScript', seen: 'MindOS, CraftVN' },
  { name: 'C++' },
  { name: 'Node.js', seen: 'NemoBot, CraftVN' },
  { name: 'React', seen: 'LunaProxy, Lumi Tea' },
  { name: 'Git' },
  { name: 'Python' },
  { name: 'HTML' },
  { name: 'CSS', seen: 'This site' },
];

export type TimelineEntry = {
  from: string;
  to: string;
  title: string;
  org: string;
  points: string[];
};

/**
 * Only entries that can be backed up.
 *
 * TODO: school and any job or collaboration years — nothing is invented here, so
 * this section stays short until you add those.
 */
export const timeline: TimelineEntry[] = [
  {
    from: '2026',
    to: 'now',
    title: 'Building NemoBot',
    org: 'nemobot.bond',
    points: [
      'A Discord agent platform: the agent handles server administration end to end.',
      'Node.js backend, Discord API and agent tooling, designed and shipped solo.',
    ],
  },
  {
    from: '2024',
    to: 'now',
    title: 'Shipping in public',
    org: 'github.com/maitrongthinh',
    points: [
      'First public repository pushed in August 2024, and most of the work has been public since.',
      'Self-taught across C++, JavaScript, Python, Node.js and React.',
    ],
  },
];

export const nav = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'Path', href: '#path' },
  { label: 'Notes', href: '/notes/' },
  { label: 'Contact', href: '#contact' },
] as const;

/**
 * Notes index. Each entry needs a matching route at `src/app/notes/<slug>/page.mdx`.
 * To add one: create the folder and `page.mdx`, then add a row here.
 */
export type Note = {
  slug: string;
  title: string;
  date: string;
  readingTime: string;
  summary: string;
  tags: string[];
};

export const notes: Note[] = [
  {
    slug: 'sixty-frames',
    title: 'Sixty frames is a budget, not a goal',
    date: '2026-08-20',
    readingTime: '6 min',
    summary:
      'Why every cursor effect on this page reads from one requestAnimationFrame loop instead of React state, and what it cost to get there.',
    tags: ['WebGL', 'Performance'],
  },
];

/** Same output on every machine: parsed and printed in UTC. */
export const formatDate = (iso: string, month: 'short' | 'long' = 'short') =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month,
    year: 'numeric',
    timeZone: 'UTC',
  });
