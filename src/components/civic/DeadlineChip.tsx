import { formatDeadline, getDeadlineUrgency } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'

interface DeadlineChipProps {
  deadline: Date | null
  className?: string
  showIcon?: boolean
}

const dots = {
  critical: 'bg-red-600',
  high: 'bg-signal-500',
  medium: 'bg-stock-housing',
  low: 'bg-emerald-500',
  ended: 'bg-ink-300',
}

/** A deadline with an urgency dot; color is never the only signal, the words say it too. */
export function DeadlineChip({ deadline, className, showIcon = true }: DeadlineChipProps) {
  if (!deadline) return null
  const urgency = getDeadlineUrgency(deadline)

  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-2 rounded-[3px] bg-paper px-2.5 text-[0.8125rem] font-semibold text-ink-900 ring-1 ring-inset ring-ink-950/10',
        className
      )}
    >
      {showIcon && <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', dots[urgency])} />}
      {formatDeadline(deadline)}
    </span>
  )
}
