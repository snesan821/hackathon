import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react'
import { CategoryBadge, categoryStock } from '@/components/civic/CategoryBadge'
import { SupportBar } from '@/components/civic/SupportBar'
import { ChangeFeed } from '@/components/demo/ChangeFeed'
import { TakePart } from '@/components/demo/TakePart'
import {
  daysUntil,
  formatDay,
  formatDaysLeft,
  formatTime,
  formatWhen,
  getDataset,
  getItem,
  nextAction,
  nextKeyDate,
} from '@/data/civic'
import { cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = getItem(slug)
  if (!item) notFound()
  return { title: item.title, description: item.summary }
}

const typeLabel = (type: string) => type.replace(/_/g, ' ').toLowerCase()

export default async function DemoIssuePage({ params }: Props) {
  const { slug } = await params
  const now = new Date()
  const item = getItem(slug, now)
  if (!item) notFound()

  const next = nextAction(item, now)
  const nextDays = next?.due ? daysUntil(next.due, now) : null
  const headline = next?.due ? next : null
  const keyDate = nextKeyDate(item, now)
  const history = getDataset(now)
    .changes.filter((change) => change.slug === item.slug && new Date(change.at).getTime() <= now.getTime())
    .sort((a, b) => b.at.localeCompare(a.at))
  const steps = item.waysToTakePart.map((way) => ({
    ...way,
    when: way.due ? formatWhen(way.due) + ' · ' + formatDaysLeft(daysUntil(way.due, now)) : null,
    daysLeft: way.due ? daysUntil(way.due, now) : null,
  }))
  const primary = item.categories[0]

  return (
    <article className="pb-20 lg:pb-0">
      <header className={cn('relative', categoryStock(primary))}>
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-8 px-5 pb-9 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:px-10 lg:pb-12 lg:pt-8">
          <div>
            <Link
              href="/demo"
              className="inline-flex h-10 items-center gap-2 rounded-[3px] pr-3 text-sm font-semibold text-ink-950/80 hover:text-ink-950"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> The board
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {item.categories.map((category) => (
                <CategoryBadge key={category} category={category} size="sm" className="bg-paper/90" />
              ))}
              <span className="kicker text-ink-950/75">
                {item.place} · {typeLabel(item.type)}
              </span>
            </div>
            <h1 className="mt-4 max-w-[18ch] font-display wdth-62 text-display-lg font-black uppercase text-ink-950 sm:max-w-[20ch]">
              {item.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-950/85 sm:text-lg">{item.summary}</p>
            <p className="mt-4 text-sm font-semibold text-ink-950/75">Decided by {item.body}</p>
          </div>

          {headline && nextDays !== null && (
            <div className="relative z-10 self-end lg:-mb-[5.5rem] lg:rotate-[1.25deg]">
              <div className="rounded-[4px] bg-paper shadow-pinned">
                <div className="px-5 pb-4 pt-5">
                  <p className="kicker text-ink-600">{headline.label}</p>
                  <p className={cn('mt-2 font-display wdth-62 tabular font-black leading-[0.85]', nextDays <= 3 ? 'text-red-700' : 'text-ink-950')}>
                    <span className="text-[4.5rem]">{nextDays <= 0 ? 'Today' : nextDays}</span>
                    {nextDays > 0 && <span className="ml-2 text-2xl uppercase">{nextDays === 1 ? 'day' : 'days'} left</span>}
                  </p>
                  <p className="tabular mt-2 text-sm font-semibold text-ink-800">
                    {formatDay(headline.due as string)}, {formatTime(headline.due as string)}
                  </p>
                </div>
                <div aria-hidden="true" className="perforation text-ink-300" />
                <a
                  href="#take-part"
                  className="flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-ink-950 hover:bg-signal-50"
                >
                  See every way to take part
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-8 px-5 py-9 sm:px-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:px-10 lg:py-14">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="plain-heading">
            <p className="kicker text-ink-600">Plain-language summary · sample text</p>
            <h2 id="plain-heading" className="mt-2 font-display wdth-75 text-3xl font-extrabold text-ink-950">
              In plain words
            </h2>
            <div className="mt-4 max-w-[65ch] space-y-4 text-[1.0625rem] leading-[1.7] text-ink-800">
              {item.plainSummary.split('\n\n').map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <dl className="mt-7 grid gap-px overflow-hidden rounded-[4px] bg-ink-950/10 ring-1 ring-ink-950/10 md:grid-cols-3">
              {[
                ['Who it affects', item.whoAffected],
                ['What changes', item.whatChanges],
                ['Why it matters', item.whyItMatters],
              ].map(([term, description]) => (
                <div key={term} className="bg-paper p-5">
                  <dt className="kicker text-ink-600">{term}</dt>
                  <dd className="mt-2 text-[0.9375rem] leading-relaxed text-ink-900">{description}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="sides-heading">
            <h2 id="sides-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
              Two sides, same weight
            </h2>
            <p className="mt-1.5 text-sm text-ink-600">RallyPoint does not take a position. Here is what each side says.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {[
                { label: 'Arguments for', points: item.argumentsFor, Icon: Plus },
                { label: 'Arguments against', points: item.argumentsAgainst, Icon: Minus },
              ].map(({ label, points, Icon }) => (
                <div key={label} className="rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
                  <h3 className="flex items-center gap-2 text-base font-bold text-ink-950">
                    <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-950 text-white">
                      <Icon className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {label}
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {points.map((point) => (
                      <li key={point} className="flex gap-2.5 text-[0.9375rem] leading-relaxed text-ink-800">
                        <span aria-hidden="true" className="mt-[0.6rem] h-1 w-3 shrink-0 bg-ink-300" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="dates-heading">
            <h2 id="dates-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
              Key dates
            </h2>
            <ol className="mt-5 overflow-hidden rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]">
              {item.keyDates.map((date, index) => {
                const days = daysUntil(date.at, now)
                const isNext = keyDate?.at === date.at
                return (
                  <li key={date.label} className={cn('flex items-center gap-4 px-5 py-4', index > 0 && 'border-t border-dashed border-ink-200', isNext && 'bg-signal-50')}>
                    <span className="tabular w-28 shrink-0 text-sm font-semibold text-ink-950 sm:w-36">{formatDay(date.at)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink-950">{date.label}</span>
                      <span className="tabular text-sm text-ink-600">{formatTime(date.at)} Arizona time</span>
                    </span>
                    <span className={cn('tabular shrink-0 text-sm font-semibold', days <= 3 ? 'text-red-700' : 'text-ink-700')}>{formatDaysLeft(days)}</span>
                  </li>
                )
              })}
            </ol>
          </section>

          {history.length > 0 && (
            <section aria-labelledby="history-heading">
              <h2 id="history-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
                What changed
              </h2>
              <div className="mt-5 rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
                <ChangeFeed changes={history} now={now} showTitles={false} />
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start" aria-label="Take part">
          <TakePart slug={item.slug} title={item.title} steps={steps} officialUrl={item.officialMeetingsPage} />
          <div className="rounded-[4px] bg-paper p-5 shadow-paper ring-1 ring-ink-950/[0.06]">
            <SupportBar currentSupport={item.support.current} targetSupport={item.support.target} />
            <p className="mt-3 text-sm text-ink-600">{item.commentCount} residents have commented.</p>
          </div>
          <p className="px-1 text-xs leading-relaxed text-ink-600">
            Sample data: this item is fictional, made for the demo. The official meetings page is real.
          </p>
        </aside>
      </div>

      {headline && nextDays !== null && (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-ink-950/10 bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-950">{headline.label}</p>
              <p className={cn('tabular text-xs font-semibold', nextDays <= 3 ? 'text-red-700' : 'text-ink-600')}>
                {formatDay(headline.due as string)} · {formatDaysLeft(nextDays)}
              </p>
            </div>
            <a href="#take-part" className="inline-flex h-11 shrink-0 items-center rounded-[3px] bg-signal-500 px-4 text-sm font-bold text-ink-950">
              Take part
            </a>
          </div>
        </div>
      )}
    </article>
  )
}
