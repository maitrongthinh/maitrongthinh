import type { ContributionDay, GithubData } from '@/lib/github';
import { formatDate, site } from '@/content/content';
import Digits from '@/components/ui/Digits';
import Ignite from '@/components/ui/Ignite';

/** Ember steps, from a quiet day to the busiest. */
const LEVELS = ['bg-ground-2', 'bg-[#55200c]', 'bg-[#93350f]', 'bg-[#d24f17]', 'bg-ember'];

/**
 * A year on GitHub, as heat.
 *
 * Server component with the data baked in at build time; the page leaves the whole
 * section out when GitHub did not answer, and this leaves the grid out when only the
 * contribution count is missing. Followers and stars are not shown: they measure an
 * audience, and this is about the work.
 */
export default function GithubStats({ data }: { data: GithubData }) {
  const { contributions, contributionTotal } = data;
  const total = data.languages.reduce((n, l) => n + l.count, 0);

  return (
    <section id="github" className="relative z-10 bg-ground">
      <div className="px-5 py-24 sm:px-8 sm:py-36">
        <h2 className="max-w-[20ch] text-[clamp(2rem,4.8vw,5rem)] font-semibold leading-[1.03] tracking-[-0.045em]">
          {contributionTotal !== null && (
            <>
              <Digits value={contributionTotal} className="text-ember" /> contributions in the last year,
              across{' '}
            </>
          )}
          {data.publicRepos} public repositories.
        </h2>

        {contributions && <Year days={contributions} />}

        {total > 0 && (
          <div className="mt-16">
            <h3 className="label mb-4">Languages, by number of repositories</h3>
            <ul className="flex flex-wrap gap-x-8 gap-y-3 lg:flex-nowrap lg:gap-1">
              {data.languages.map((l) => (
                <li key={l.name} className="lg:min-w-[6rem]" style={{ flexGrow: l.count, flexBasis: 0 }}>
                  <span aria-hidden className="grow-width hidden h-3 bg-ink lg:block" />
                  <span className="mt-3 flex items-baseline gap-2 whitespace-nowrap text-base">
                    {l.name}
                    <span className="label">{l.count}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <a
          href={`https://github.com/${site.githubUser}`}
          target="_blank"
          rel="noreferrer"
          data-cursor="link"
          className="button mt-14 inline-block"
        >
          Full profile
        </a>
      </div>
    </section>
  );
}

/**
 * The contribution grid, a column per week, filling the width it is given.
 *
 * The API returns a flat list of days, so the first column is padded up to the weekday
 * the year started on; without that the weekday rows stop meaning anything. Narrow
 * screens show the most recent half rather than shrinking the cells to dots.
 */
function Year({ days }: { days: ContributionDay[] }) {
  const pad = days.length ? new Date(days[0].date).getUTCDay() : 0;
  const cells: (ContributionDay | null)[] = [...Array<null>(pad).fill(null), ...days];
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );

  return (
    <Ignite className="mt-14 flex gap-[2px] sm:mt-20 sm:gap-1">
      {weeks.map((week, wi) => (
        <div
          key={wi}
          className={`min-w-0 flex-1 flex-col gap-[2px] sm:flex sm:gap-1 ${
            wi < weeks.length - 26 ? 'hidden' : 'flex'
          }`}
        >
          {Array.from({ length: 7 }, (_, di) => {
            const day = week[di];
            return (
              <span
                key={di}
                title={day ? `${formatDate(day.date)}: ${day.count}` : undefined}
                className={`aspect-square w-full ${day ? LEVELS[Math.min(day.level, 4)] : ''}`}
              />
            );
          })}
        </div>
      ))}
    </Ignite>
  );
}
