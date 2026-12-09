import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

/** An empty flyer slot on the board: says what happened and what to do next. */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  const actionClass =
    'inline-flex h-11 items-center gap-2 rounded-[3px] bg-ink-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-ink-800'
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[4px] border border-dashed border-ink-300 bg-paper/60 px-6 py-14 text-center',
        className
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ink-100 text-ink-600">
          <Icon aria-hidden="true" className="h-6 w-6" />
        </div>
      )}
      <h3 className="font-display wdth-75 text-2xl font-extrabold text-ink-950">{title}</h3>
      {description && <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-ink-600">{description}</p>}
      {action &&
        (action.href ? (
          <Link href={action.href} className={cn(actionClass, 'mt-6')}>
            {action.label}
          </Link>
        ) : (
          <button type="button" onClick={action.onClick} className={cn(actionClass, 'mt-6')}>
            {action.label}
          </button>
        ))}
    </div>
  )
}
