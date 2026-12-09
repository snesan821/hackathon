import Link from 'next/link'
import { CHANGE_LABELS, formatChangeValue, getItem, type Change } from '@/data/civic'
import { cn } from '@/lib/utils/cn'

const ago = (iso: string, now: Date) => {
  const hours = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 3_600_000))
  if (hours < 1) return 'just now'
  if (hours < 24) return hours + 'h ago'
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : days + ' days ago'
}

/** Changes shown as the change itself: the old value struck, the new one set. */
export function ChangeFeed({ changes, now, linkBase = '/demo/issues/', showTitles = true, className }: {
  changes: Change[]
  now: Date
  linkBase?: string
  showTitles?: boolean
  className?: string
}) {
  if (!changes.length) return <p className={cn('text-sm text-ink-600', className)}>No changes yet.</p>
  return (
    <ol className={cn('divide-y divide-dashed divide-ink-200', className)}>
      {changes.map((change) => {
        const item = getItem(change.slug, now)
        return (
          <li key={change.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-3">
              <p className="kicker text-ink-500">{CHANGE_LABELS[change.kind]}</p>
              <p className="tabular shrink-0 text-xs text-ink-500">{ago(change.at, now)}</p>
            </div>
            {showTitles && item && (
              <Link href={linkBase + item.slug} className="mt-1 block text-[0.9375rem] font-semibold leading-snug text-ink-950 hover:underline hover:decoration-signal-500 hover:decoration-2 hover:underline-offset-4">
                {item.title}
              </Link>
            )}
            {(change.from || change.to) && (
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                {change.field && <span className="text-ink-600">{change.field}:</span>}
                {change.from && (
                  <del className="tabular text-ink-500 decoration-red-600/70 decoration-[1.5px]">
                    <span className="sr-only">was </span>
                    {formatChangeValue(change.from)}
                  </del>
                )}
                {change.to && (
                  <span className="inline-flex items-baseline gap-2">
                    {change.from && <span aria-hidden="true" className="text-ink-500">→</span>}
                    <ins className="tabular rounded-[2px] bg-stock-jobs/60 px-1 font-semibold text-ink-950 no-underline">
                      <span className="sr-only">now </span>
                      {formatChangeValue(change.to)}
                    </ins>
                  </span>
                )}
              </p>
            )}
            {!showTitles && <p className="mt-1 text-sm text-ink-600">{change.note}</p>}
          </li>
        )
      })}
    </ol>
  )
}
