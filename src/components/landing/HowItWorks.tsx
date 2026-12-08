import Link from 'next/link'
import { TearTabs } from '@/components/civic/TearTabs'
import { ChangeFeed } from '@/components/demo/ChangeFeed'
import { PLACES, changesSoFar, findItems, formatDay, getItem, nextAction } from '@/data/civic'
import { cardTabs } from '@/lib/demo/view'
import { cn } from '@/lib/utils/cn'

/** The four steps, each shown with the real piece of the product that does it. */
export function HowItWorks({ now, itemHref, className }: { now: Date; itemHref: (slug: string) => string; className?: string }) {
  const tempe = findItems({ place: 'Tempe' }, now).slice(0, 2)
  const housing = getItem('tempe-apache-housing', now)
  const moved = changesSoFar({}, now).find((change) => change.kind === 'deadline_moved')
  const card = 'flex flex-col rounded-[4px] bg-paper p-6 shadow-paper ring-1 ring-ink-950/[0.06]'

  return (
    <ol className={cn('grid grid-cols-1 gap-5 md:grid-cols-2', className)}>
      <li className={card}>
        <Step n={1} title="See what is open near you" text="Filter by place and topic. Every item says who decides it and when it closes." />
        <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">
          {PLACES.map((place, index) => (
            <span
              key={place}
              className={cn('inline-flex h-8 items-center rounded-[3px] px-3 text-sm font-semibold', index === 0 ? 'bg-ink-950 text-white' : 'bg-board text-ink-800')}
            >
              {place}
            </span>
          ))}
        </div>
        <ul className="mt-4 divide-y divide-dashed divide-ink-200 border-t border-dashed border-ink-200">
          {tempe.map((item) => {
            const next = nextAction(item, now)
            return (
              <li key={item.slug} className="flex items-baseline justify-between gap-4 py-2.5">
                <Link href={itemHref(item.slug)} className="text-[0.9375rem] font-semibold text-ink-950 hover:underline hover:decoration-signal-500 hover:decoration-2 hover:underline-offset-4">
                  {item.title}
                </Link>
                {next?.due && <span className="tabular shrink-0 text-sm text-ink-600">Closes {formatDay(next.due)}</span>}
              </li>
            )
          })}
        </ul>
      </li>
      <li className={card}>
        <Step n={2} title="Understand it in a minute" text="A plain summary, who it affects, what changes, and both sides given the same space." />
        {housing && (
          <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-[3px] bg-ink-950/10 text-sm sm:grid-cols-2">
            <div className="bg-board/60 p-3.5">
              <dt className="font-semibold text-ink-950">Who it affects</dt>
              <dd className="mt-1 leading-relaxed text-ink-800">{housing.whoAffected}</dd>
            </div>
            <div className="bg-board/60 p-3.5">
              <dt className="font-semibold text-ink-950">What changes</dt>
              <dd className="mt-1 leading-relaxed text-ink-800">{housing.whatChanges}</dd>
            </div>
          </dl>
        )}
      </li>
      <li className={cn(card, 'pb-0')}>
        <Step n={3} title="Tear off the next step" text="Start small: read, save, share. Then comment, show up, or write to your representative." />
        {housing && (
          <>
            <ol className="mt-5 flex flex-wrap gap-2" aria-label="Ways to take part, smallest first">
              {housing.waysToTakePart.map((way, index) => (
                <li key={way.label} className="inline-flex h-8 items-center gap-2 rounded-[3px] bg-board px-2.5 text-[0.8125rem] font-semibold text-ink-800">
                  <span aria-hidden="true" className="tabular text-ink-500">{index + 1}</span>
                  {way.label}
                </li>
              ))}
            </ol>
            <TearTabs className="-mx-6 mt-auto pt-6" tabs={cardTabs(housing, now)} />
          </>
        )}
      </li>
      <li className={card}>
        <Step n={4} title="Hear when something moves" text="When a deadline shifts or a hearing is added, you see the change itself: the old value and the new one." />
        {moved && <ChangeFeed className="mt-5 rounded-[3px] bg-board/60 p-3.5" changes={[moved]} now={now} showTitles={false} />}
      </li>
    </ol>
  )
}

function Step({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="flex gap-4">
      <span aria-hidden="true" className="font-display wdth-62 tabular text-5xl font-black leading-[0.8] text-signal-600">
        {n}
      </span>
      <div>
        <h3 className="font-display wdth-75 text-2xl font-extrabold leading-tight text-ink-950">{title}</h3>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-700">{text}</p>
      </div>
    </div>
  )
}
