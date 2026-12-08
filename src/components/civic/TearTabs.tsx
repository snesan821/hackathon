import { cn } from '@/lib/utils/cn'

export interface TearTab {
  kicker: string
  value: string
  tone?: 'default' | 'urgent' | 'soon' | 'done'
}

const toneDot = {
  default: null,
  urgent: 'bg-red-600',
  soon: 'bg-signal-500',
  done: 'bg-emerald-500',
}

/** The bottom of a flyer: a perforated line and tabs you could tear off. */
export function TearTabs({ tabs, className }: { tabs: TearTab[]; className?: string }) {
  if (!tabs.length) return null
  return (
    <div className={cn('relative', className)}>
      <div aria-hidden="true" className="perforation text-ink-300" />
      <dl className="grid" style={{ gridTemplateColumns: 'repeat(' + tabs.length + ', minmax(0, 1fr))' }}>
        {tabs.map((tab, index) => (
          <div key={tab.kicker + index} className={cn('relative px-4 py-3', index > 0 && 'border-l border-dashed border-ink-300')}>
            <dt className="kicker text-ink-500">{tab.kicker}</dt>
            <dd
              className={cn(
                'mt-1 flex items-center gap-1.5 text-[0.875rem] font-semibold leading-snug',
                tab.tone === 'urgent' ? 'text-red-700' : 'text-ink-950'
              )}
            >
              {tab.tone && toneDot[tab.tone] && <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', toneDot[tab.tone])} />}
              {tab.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
