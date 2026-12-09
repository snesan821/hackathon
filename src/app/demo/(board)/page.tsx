import Link from 'next/link'
import { Search, SearchX } from 'lucide-react'
import { CivicItemCard } from '@/components/civic/CivicItemCard'
import { ChangeFeed } from '@/components/demo/ChangeFeed'
import { MeetingsList } from '@/components/demo/MeetingsList'
import { TopicSelect } from '@/components/demo/TopicSelect'
import { EmptyState } from '@/components/ui/EmptyState'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import {
  PLACES,
  changesSoFar,
  daysUntil,
  findItems,
  getDataset,
  listMeetings,
  matchCategory,
  matchPlace,
  nextAction,
} from '@/data/civic'
import { cardTabs, toCardData } from '@/lib/demo/view'
import { cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'

type Params = { place?: string | string[]; category?: string | string[]; q?: string | string[] }
const one = (value: string | string[] | undefined) => (typeof value === 'string' ? value : undefined)

function hrefWith(current: { place?: string; category?: string; q?: string }, change: Partial<Record<'place' | 'category' | 'q', string | undefined>>) {
  const next = { ...current, ...change }
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(next)) if (value) params.set(key, value)
  const query = params.toString()
  return query ? '/demo?' + query : '/demo'
}

export default async function DemoBoardPage({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = await searchParams
  const place = matchPlace(one(raw.place))
  const category = matchCategory(one(raw.category))
  const q = one(raw.q)?.trim().slice(0, 80) || undefined
  const current = { place, category, q }

  const now = new Date()
  const all = getDataset(now).items
  const items = findItems({ place, category, query: q }, now)
  const closingSoon = all.filter((item) => {
    const next = nextAction(item, now)
    return next?.due && daysUntil(next.due, now) <= 5
  }).length
  const changes = changesSoFar(place ? { places: [place] } : {}, now).slice(0, 5)
  const meetings = listMeetings({ place, daysAhead: 21 }, now).slice(0, 4)
  const filtered = Boolean(place || category || q)

  const categories = CIVIC_CATEGORIES.map((meta) => ({
    meta,
    count: all.filter((item) => item.categories.includes(meta.value as (typeof item.categories)[number])).length,
  })).filter((entry) => entry.count > 0)

  const chip = (active: boolean) =>
    cn(
      'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[3px] px-2.5 text-sm font-semibold transition-colors sm:px-3',
      active ? 'bg-ink-950 text-white' : 'bg-paper text-ink-800 ring-1 ring-inset ring-ink-950/10 hover:ring-ink-950/30'
    )

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      <header className="mb-7 flex flex-col gap-5 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display wdth-62 text-display-lg font-black uppercase text-ink-950">What&rsquo;s on the board</h1>
          <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed text-ink-700">
            <span className="tabular font-semibold text-ink-950">{all.length} open items.</span>{' '}
            <span className="tabular font-semibold text-red-700">{closingSoon} close within 5 days.</span>
          </p>
        </div>
        <form action="/demo" method="get" role="search" className="w-full lg:w-[22rem]">
          {place && <input type="hidden" name="place" value={place} />}
          {category && <input type="hidden" name="category" value={category} />}
          <label htmlFor="board-search" className="sr-only">
            Search the board
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-500" />
            <input
              id="board-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search: rent, buses, water…"
              className="h-12 w-full rounded-[3px] border-0 bg-paper pl-11 pr-4 text-[0.9375rem] text-ink-950 shadow-paper ring-1 ring-inset ring-ink-950/10 placeholder:text-ink-500 focus:outline-none focus:ring-2 focus:ring-ink-950"
            />
          </div>
        </form>
      </header>

      <nav aria-label="Filter by place" className="flex flex-wrap gap-2">
        <Link href={hrefWith(current, { place: undefined })} aria-current={!place ? 'page' : undefined} className={chip(!place)}>
          All<span className="hidden sm:inline">&nbsp;places</span>
        </Link>
        {PLACES.map((entry) => (
          <Link key={entry} href={hrefWith(current, { place: entry })} aria-current={place === entry ? 'page' : undefined} className={chip(place === entry)}>
            {entry}
          </Link>
        ))}
      </nav>
      <TopicSelect
        className="mt-3 sm:hidden"
        options={categories.map(({ meta, count }) => ({ value: meta.value, label: meta.label, count }))}
        value={category}
        baseQuery={new URLSearchParams(Object.entries({ place, q }).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString()}
      />
      <nav aria-label="Filter by topic" className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
        {categories.map(({ meta, count }) => {
          const active = category === meta.value
          return (
            <Link
              key={meta.value}
              href={hrefWith(current, { category: active ? undefined : meta.value })}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex h-8 shrink-0 items-center gap-2 rounded-[3px] px-2.5 text-[0.8125rem] font-semibold transition-colors',
                active ? 'bg-ink-950 text-white' : 'text-ink-700 hover:bg-paper'
              )}
            >
              <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-[2px] ring-1 ring-inset ring-ink-950/15', meta.color)} />
              {meta.label}
              <span className={cn('tabular', active ? 'text-white/70' : 'text-ink-500')}>{count}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-7 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-labelledby="results-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="results-heading" className="text-sm font-semibold text-ink-700" aria-live="polite">
              {filtered
                ? items.length + (items.length === 1 ? ' item matches' : ' items match') + (q ? ' “' + q + '”' : '') + (items.length > 1 ? ', soonest deadline first' : '')
                : 'Soonest deadline first'}
            </h2>
            {filtered && (
              <Link href="/demo" className="shrink-0 whitespace-nowrap text-sm font-semibold text-signal-700 underline-offset-4 hover:underline">
                Clear filters
              </Link>
            )}
          </div>
          {items.length ? (
            <div className="stagger grid grid-cols-1 gap-5 sm:grid-cols-2">
              {items.map((item) => (
                <CivicItemCard
                  key={item.slug}
                  item={toCardData(item)}
                  href={'/demo/issues/' + item.slug}
                  tabs={cardTabs(item, now)}
                  readOnly
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="Nothing on the board matches"
              description={'No open items match' + (q ? ' “' + q + '”' : ' these filters') + '. Try another word or a wider place.'}
              action={{ label: 'Show everything', href: '/demo' }}
            />
          )}
        </section>

        <aside className="space-y-5" aria-label="Changes and meetings">
          <section aria-labelledby="changes-heading" className="rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 id="changes-heading" className="font-display wdth-75 text-xl font-extrabold text-ink-950">
                What changed
              </h2>
              <span className="kicker text-ink-500">This week</span>
            </div>
            <ChangeFeed changes={changes} now={now} />
          </section>
          <section aria-labelledby="meetings-heading" className="rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
            <h2 id="meetings-heading" className="mb-4 font-display wdth-75 text-xl font-extrabold text-ink-950">
              Next meetings
            </h2>
            <MeetingsList meetings={meetings} />
          </section>
          <p className="px-1 text-xs leading-relaxed text-ink-600">
            Sample data: these items are fictional, made for this demo. Dates move with today so the board never goes stale.
          </p>
        </aside>
      </div>
    </div>
  )
}
