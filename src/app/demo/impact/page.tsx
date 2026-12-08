import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { categoryStock } from '@/components/civic/CategoryBadge'
import { WallTabs, type WallTab } from '@/components/demo/WallTabs'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { formatDay, formatDaysLeft, getDataset, upcomingDeadlines } from '@/data/civic'
import { cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Your wall' }

const SAMPLE_TORN = [
  { slug: 'maricopa-shade-stops', label: 'Pin a hot spot on the map', daysAgo: 1 },
  { slug: 'phoenix-heat-workers', label: 'Read what the ordinance requires', daysAgo: 2 },
  { slug: 'tempe-library-sundays', label: 'Add your support', daysAgo: 3 },
  { slug: 'tempe-apache-housing', label: 'Save it to your wall', daysAgo: 4 },
  { slug: 'tempe-rural-bike-lanes', label: 'See the street design', daysAgo: 6 },
  { slug: 'tempe-library-sundays', label: 'Email the council', daysAgo: 9 },
  { slug: 'phoenix-evening-buses', label: 'Share with riders you know', daysAgo: 12 },
]
const FOLLOWING = ['tempe-apache-housing', 'phoenix-heat-workers', 'maricopa-shade-stops', 'tempe-rural-bike-lanes']
const ACTIVE_DAYS = [true, true, false, true, true, false, true, true, true, false, false, true, true, true]

export default function DemoWallPage() {
  const now = new Date()
  const items = getDataset(now).items
  const bySlug = new Map(items.map((item) => [item.slug, item]))
  const stocks = Object.fromEntries(items.map((item) => [item.slug, categoryStock(item.categories[0])]))

  const sample: WallTab[] = SAMPLE_TORN.map((tab) => ({
    slug: tab.slug,
    label: tab.label,
    title: bySlug.get(tab.slug)?.title ?? tab.slug,
    at: new Date(now.getTime() - tab.daysAgo * 86_400_000).toISOString(),
    stock: stocks[tab.slug] ?? 'bg-stock-other',
    when: tab.daysAgo === 1 ? 'Yesterday' : tab.daysAgo + ' days ago',
  }))

  const mix = new Map<string, number>()
  for (const tab of SAMPLE_TORN) {
    const category = bySlug.get(tab.slug)?.categories[0]
    if (category) mix.set(category, (mix.get(category) ?? 0) + 1)
  }
  const mixEntries = [...mix.entries()].sort((a, b) => b[1] - a[1])
  const total = SAMPLE_TORN.length

  const due = upcomingDeadlines({ days: 14 }, now).filter((entry) => FOLLOWING.includes(entry.slug)).slice(0, 4)

  const stats = [
    { value: total, label: 'Steps taken', note: 'in the last two weeks' },
    { value: FOLLOWING.length, label: 'Items you follow', note: 'across 3 places' },
    { value: '2 of 2', label: 'Deadlines met', note: 'none missed' },
    { value: ACTIVE_DAYS.filter(Boolean).length, label: 'Active days', note: 'of the last 14' },
  ]

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      <header>
        <p className="kicker text-ink-600">Sample activity · Tempe, AZ</p>
        <h1 className="mt-2 font-display wdth-62 text-display-lg font-black uppercase text-ink-950">Your wall</h1>
        <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed text-ink-700">
          Every step you take comes off a flyer and lands here. Small steps count: reading, saving and sharing are how most people start.
        </p>
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] bg-ink-950/10 shadow-paper ring-1 ring-ink-950/10 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-paper px-5 py-5">
            <dt className="text-sm font-semibold text-ink-700">{stat.label}</dt>
            <dd className="mt-1 font-display wdth-62 tabular text-5xl font-black leading-none text-ink-950">{stat.value}</dd>
            <dd className="mt-1.5 text-xs text-ink-600">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="torn-heading">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 id="torn-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
              Torn-off tabs
            </h2>
            <Link href="/demo" className="text-sm font-semibold text-signal-700 underline-offset-4 hover:underline">
              Find more on the board
            </Link>
          </div>
          <WallTabs sample={sample} stocks={stocks} />
        </section>

        <aside className="space-y-5">
          <section aria-labelledby="due-heading" className="overflow-hidden rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]">
            <h2 id="due-heading" className="bg-ink-950 px-5 py-3.5 font-display wdth-75 text-xl font-extrabold text-white">
              Coming up for you
            </h2>
            <ol>
              {due.map((entry, index) => (
                <li key={entry.slug + entry.action.label} className={cn(index > 0 && 'border-t border-dashed border-ink-200')}>
                  <Link href={'/demo/issues/' + entry.slug} className="group flex items-center gap-3 px-5 py-3.5 hover:bg-signal-50">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink-950">{entry.action.label}</span>
                      <span className="block truncate text-xs text-ink-600">{entry.title}</span>
                    </span>
                    <span className={cn('tabular shrink-0 text-right text-xs font-semibold', entry.daysLeft <= 3 ? 'text-red-700' : 'text-ink-700')}>
                      {formatDay(entry.action.due as string)}
                      <br />
                      {formatDaysLeft(entry.daysLeft)}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-ink-400 group-hover:text-ink-950" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="mix-heading" className="rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
            <h2 id="mix-heading" className="font-display wdth-75 text-xl font-extrabold text-ink-950">
              What you show up for
            </h2>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full ring-1 ring-inset ring-ink-950/10" role="img" aria-label={mixEntries.map(([category, count]) => (CIVIC_CATEGORIES.find((meta) => meta.value === category)?.label ?? category) + ' ' + count).join(', ')}>
              {mixEntries.map(([category, count]) => (
                <span key={category} className={cn('h-full border-r-2 border-paper last:border-r-0', categoryStock(category))} style={{ width: (count / total) * 100 + '%' }} />
              ))}
            </div>
            <ul className="mt-4 space-y-2">
              {mixEntries.map(([category, count]) => (
                <li key={category} className="flex items-center gap-2.5 text-sm">
                  <span aria-hidden="true" className={cn('h-3 w-3 rounded-[2px] ring-1 ring-inset ring-ink-950/15', categoryStock(category))} />
                  <span className="flex-1 text-ink-800">{CIVIC_CATEGORIES.find((meta) => meta.value === category)?.label}</span>
                  <span className="tabular font-semibold text-ink-950">{count}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="days-heading" className="rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
            <h2 id="days-heading" className="text-sm font-semibold text-ink-800">
              Last 14 days
            </h2>
            <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label={ACTIVE_DAYS.filter(Boolean).length + ' active days in the last 14'}>
              {ACTIVE_DAYS.map((active, index) => (
                <li key={index} className={cn('aspect-square rounded-[3px]', active ? 'bg-ink-950' : 'bg-ink-100')}>
                  <span className="sr-only">{(13 - index === 0 ? 'Today' : 13 - index + ' days ago') + (active ? ', active' : ', no activity')}</span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  )
}
