import Link from 'next/link'
import { CategoryBadge, categoryStock } from '@/components/civic/CategoryBadge'
import { daysUntil, formatDay, formatDaysLeft, nextAction, type CivicItem } from '@/data/civic'
import { cn } from '@/lib/utils/cn'

/** A compact flyer pinned to the hero board. */
export function PinnedFlyer({ item, now, href, className }: { item: CivicItem; now: Date; href: string; className?: string }) {
  const next = nextAction(item, now)
  const days = next?.due ? daysUntil(next.due, now) : null
  const tabs = [
    { kicker: 'Next step', value: next?.label ?? 'Read the summary' },
    { kicker: 'Closes', value: next?.due && days !== null ? formatDay(next.due).replace(/ /g, '\u{a0}') + ' · ' + formatDaysLeft(days).replace(/ /g, '\u{a0}') : 'Open' },
  ]
  return (
    <article
      className={cn(
        'relative w-full max-w-[22rem] rounded-[4px] bg-paper text-ink-950 shadow-pinned',
        className
      )}
    >
      <span aria-hidden="true" className="absolute -top-2 left-1/2 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-signal-500 ring-[3px] ring-black/15" />
      <div className="rounded-t-[4px] bg-paper">
        <div aria-hidden="true" className={cn('h-2 rounded-t-[4px]', categoryStock(item.categories[0]))} />
        <div className="px-5 pb-4 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={item.categories[0]} size="sm" />
            <span className="kicker text-ink-500">{item.place}</span>
          </div>
          <h3 className="mt-3 font-display wdth-75 text-[1.5rem] font-extrabold leading-[1.02]">
            <Link
              href={href}
              className="after:absolute after:inset-0 after:content-[''] hover:underline hover:decoration-signal-500 hover:decoration-2 hover:underline-offset-4"
            >
              {item.title}
            </Link>
          </h3>
        </div>
        <div aria-hidden="true" className="perforation text-ink-300" />
      </div>
      <dl className="grid grid-cols-2">
        {tabs.map((tab, index) => (
          <div
            key={tab.kicker}
            className={cn(
              'bg-paper px-4 py-3',
              index === 0 && 'rounded-bl-[4px]',
              index === 1 && 'rounded-br-[4px]',
              index > 0 && 'border-l border-dashed border-ink-300'
            )}
          >
            <dt className="kicker text-ink-500">{tab.kicker}</dt>
            <dd
              className={cn(
                'mt-1 text-[0.8125rem] font-semibold leading-snug',
                index === 1 && days !== null && days <= 3 ? 'text-red-700' : 'text-ink-950'
              )}
            >
              {tab.value}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
