import { showcaseRepos, site, type Project } from '@/content/content';

/**
 * Build-time GitHub data.
 *
 * The site is a static export, so these calls run once during `next build` and
 * the results are baked into the HTML. That means the numbers are as fresh as the
 * last deploy — the GitHub Actions workflow rebuilds on a daily schedule so they
 * do not go stale.
 *
 * Every request is individually guarded: an offline build, a rate-limited
 * unauthenticated call, or a renamed account never fails the build. What is missing
 * stays missing: a number that could not be fetched is `null` and its block is left
 * out of the page. Nothing here invents a stand-in.
 */

export type Repo = {
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  url: string;
  /** Repo homepage field, when the project is deployed somewhere. */
  homepage: string | null;
  topics: string[];
  pushedAt: string;
};

export type ContributionDay = { date: string; count: number; level: number };

export type GithubData = {
  ok: boolean;
  login: string;
  followers: number;
  publicRepos: number;
  totalStars: number;
  /** Year the account was created, for the timeline. */
  joinedYear: string;
  repos: Repo[];
  /** Flat list of days, oldest first. */
  contributions: ContributionDay[] | null;
  contributionTotal: number | null;
  languages: { name: string; count: number }[];
};

const HEADERS: HeadersInit = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-build',
  // Actions provides GITHUB_TOKEN, which lifts the 60/hour anonymous limit.
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function safeJson<T>(url: string, headers?: HeadersInit): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, next: { revalidate: false } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getGithubData(): Promise<GithubData> {
  const user = site.githubUser;

  type ApiUser = {
    login: string;
    followers: number;
    public_repos: number;
    created_at: string;
  };
  type ApiRepo = {
    name: string;
    description: string | null;
    stargazers_count: number;
    forks_count: number;
    language: string | null;
    html_url: string;
    homepage: string | null;
    topics?: string[];
    pushed_at: string;
    fork: boolean;
  };
  type ApiContrib = {
    total: Record<string, number>;
    contributions: { date: string; count: number; level: number }[];
  };

  const [apiUser, apiRepos, apiContrib] = await Promise.all([
    safeJson<ApiUser>(`https://api.github.com/users/${user}`, HEADERS),
    safeJson<ApiRepo[]>(
      `https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`,
      HEADERS,
    ),
    // Public, tokenless service — the REST API does not expose contribution counts.
    safeJson<ApiContrib>(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`),
  ]);

  const ownRepos = (apiRepos ?? []).filter((r) => !r.fork);

  const repos: Repo[] = ownRepos
    .map((r) => ({
      name: r.name,
      description: r.description,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      url: r.html_url,
      homepage: r.homepage,
      topics: r.topics ?? [],
      pushedAt: r.pushed_at,
    }))
    .sort((a, b) => b.stars - a.stars || b.pushedAt.localeCompare(a.pushedAt));

  const languageCounts = new Map<string, number>();
  for (const r of ownRepos) {
    if (!r.language) continue;
    languageCounts.set(r.language, (languageCounts.get(r.language) ?? 0) + 1);
  }

  const contributions = apiContrib?.contributions?.length
    ? apiContrib.contributions.slice(-365)
    : null;

  return {
    ok: Boolean(apiUser && apiRepos),
    login: apiUser?.login ?? user,
    followers: apiUser?.followers ?? 0,
    publicRepos: apiUser?.public_repos ?? ownRepos.length,
    totalStars: repos.reduce((sum, r) => sum + r.stars, 0),
    joinedYear: (apiUser?.created_at ?? '').slice(0, 4),
    // The full list is kept so the work index can look up allowlisted names;
    // the stats panel slices what it needs.
    repos,
    contributions,
    contributionTotal: contributions?.reduce((sum, d) => sum + d.count, 0) ?? null,
    languages: [...languageCounts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
  };
}

/**
 * The work index: the rows written in `showcaseRepos`, with year and link refreshed
 * from the API when the repo was found there.
 */
export function workIndex(data: GithubData): Project[] {
  const byName = new Map(data.repos.map((r) => [r.name.toLowerCase(), r]));

  return showcaseRepos.map((row) => {
    const live = byName.get(row.repo.toLowerCase());
    return {
      id: row.repo,
      title: row.title,
      year: live?.pushedAt.slice(0, 4) ?? row.year,
      blurb: row.blurb,
      stack: row.stack,
      href: live?.homepage || live?.url || `https://github.com/${site.githubUser}/${row.repo}`,
    };
  });
}
