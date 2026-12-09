import { cn } from '@/lib/utils/cn'
import { Check } from 'lucide-react'

interface SupportBarProps {
  currentSupport: number
  targetSupport: number | null
  className?: string
  showText?: boolean
  animated?: boolean
  tone?: 'light' | 'dark'
  /** Show the percentage next to the count (off on compact cards). */
  showPercent?: boolean
}

/** Supporters against a goal: one number, one percentage, one bar. */
export function SupportBar({
  currentSupport,
  targetSupport,
  className,
  showText = true,
  animated = true,
  tone = 'light',
  showPercent = true,
}: SupportBarProps) {
  const dark = tone === 'dark'
  if (!targetSupport) {
    return (
      <p className={cn('text-sm', dark ? 'text-white/80' : 'text-ink-600', className)}>
        <span className={cn('tabular font-semibold', dark ? 'text-white' : 'text-ink-950')}>{currentSupport.toLocaleString()}</span> supporters
      </p>
    )
  }

  const percentage = Math.min(100, Math.round((currentSupport / targetSupport) * 100))
  const complete = currentSupport >= targetSupport

  return (
    <div className={cn('space-y-2', className)}>
      {showText && (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <p className={dark ? 'text-white/75' : 'text-ink-600'}>
            <span className={cn('tabular text-base font-bold', dark ? 'text-white' : 'text-ink-950')}>{currentSupport.toLocaleString()}</span>{' '}
            of {targetSupport.toLocaleString()} supporters
          </p>
          {complete ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <Check aria-hidden="true" className="h-4 w-4" /> Goal reached
            </span>
          ) : showPercent ? (
            <span className={cn('tabular font-semibold', dark ? 'text-white' : 'text-ink-950')}>{percentage}%</span>
          ) : null}
        </div>
      )}
      <div
        role="meter"
        aria-label="Supporters toward goal"
        aria-valuemin={0}
        aria-valuemax={targetSupport}
        aria-valuenow={currentSupport}
        aria-valuetext={currentSupport + ' of ' + targetSupport + ' supporters'}
        className={cn('h-1.5 w-full overflow-hidden rounded-full', dark ? 'bg-white/15' : 'bg-ink-100')}
      >
        <div
          className={cn('h-full origin-left rounded-full', complete ? 'bg-emerald-500' : 'bg-signal-500', animated && 'animate-fill')}
          style={{ width: percentage + '%' }}
        />
      </div>
    </div>
  )
}
