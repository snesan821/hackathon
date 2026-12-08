'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { CommandLine } from './CommandLine'

export interface InstallOption {
  client: string
  tab: string
  note: string
  command?: string
  config?: string
}

/** One install block with a tab per client. */
export function InstallSwitcher({ options }: { options: InstallOption[] }) {
  const [active, setActive] = useState(0)
  const base = useId()
  const current = options[active]

  const onKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (active + (event.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length
    setActive(next)
    document.getElementById(base + '-tab-' + next)?.focus()
  }

  return (
    <div className="overflow-hidden rounded-[4px] bg-ink-950 text-white shadow-lift">
      <div role="tablist" aria-label="Choose your agent" className="scrollbar-none flex overflow-x-auto border-b border-white/10">
        {options.map((option, index) => (
          <button
            key={option.tab}
            id={base + '-tab-' + index}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={base + '-panel'}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={onKey}
            className={cn(
              'relative h-12 shrink-0 px-4 text-sm font-semibold transition-colors',
              index === active ? 'text-white' : 'text-white/60 hover:text-white'
            )}
          >
            {option.tab}
            <span aria-hidden="true" className={cn('absolute inset-x-3 bottom-0 h-[3px] rounded-t-full', index === active ? 'bg-signal-500' : 'bg-transparent')} />
          </button>
        ))}
      </div>
      <div id={base + '-panel'} role="tabpanel" aria-labelledby={base + '-tab-' + active}>
        {current.command && <CommandLine command={current.command} className="rounded-none ring-0" />}
        {current.config && (
          <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[0.8125rem] leading-6 text-white/90">{current.config}</pre>
        )}
        <p className="border-t border-white/10 px-4 py-3 text-sm text-white/70">{current.note}</p>
      </div>
    </div>
  )
}
