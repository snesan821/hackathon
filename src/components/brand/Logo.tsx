import { cn } from '@/lib/utils/cn'

/** The RallyPoint mark: a pin on a tear-off tab. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('h-8 w-8', className)}>
      <rect width="32" height="32" rx="5" fill="#FF6B1A" />
      <path
        d="M16 6.5c-4 0-7 3-7 6.9 0 4.9 5.6 10.3 6.3 10.9a1 1 0 0 0 1.4 0c.7-.6 6.3-6 6.3-10.9 0-3.9-3-6.9-7-6.9Z"
        fill="#0F1216"
      />
      <circle cx="16" cy="13.4" r="2.6" fill="#FF6B1A" />
      <path d="M5 27.5h22" stroke="#0F1216" strokeWidth="1.5" strokeDasharray="2.2 2.2" />
    </svg>
  )
}

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span
        className={cn(
          'font-display wdth-75 text-[1.375rem] font-extrabold leading-none tracking-[-0.01em]',
          tone === 'light' ? 'text-white' : 'text-ink-950'
        )}
      >
        RallyPoint
      </span>
    </span>
  )
}
