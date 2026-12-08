'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

/** A command line with a copy button. */
export function CommandLine({ command, label, className }: { command: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className={cn('group relative rounded-[4px] bg-ink-950 text-white ring-1 ring-white/10', className)}>
      {label && <p className="kicker border-b border-white/10 px-4 py-2.5 text-white/55">{label}</p>}
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span aria-hidden="true" className="select-none font-mono text-sm leading-6 text-signal-400">
          $
        </span>
        <code className="scrollbar-none min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[0.8125rem] leading-6 text-white/90">{command}</code>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? 'Copied' : 'Copy command'}
          className="-my-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] text-white/60 hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check aria-hidden="true" className="h-4 w-4 text-emerald-400" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Copied to clipboard' : ''}
        </span>
      </div>
    </div>
  )
}
