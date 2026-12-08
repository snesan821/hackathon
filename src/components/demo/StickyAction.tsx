'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils/cn'

/** The phone's one primary action. It appears once the deadline card has scrolled away, so the date is never shown twice. */
export function StickyAction({ watchId, label, detail, urgent }: { watchId: string; label: string; detail: string; urgent: boolean }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById(watchId)
    if (!target || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    observer.observe(target)
    return () => observer.disconnect()
  }, [watchId])

  return (
    <div
      data-capture-hide
      aria-hidden={!visible}
      className={cn(
        'fixed inset-x-0 bottom-16 z-20 border-t border-ink-950/10 bg-paper/95 px-4 py-3 backdrop-blur transition-[transform,opacity] duration-200 lg:hidden',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink-950">{label}</p>
          <p className={cn('tabular text-xs font-semibold', urgent ? 'text-red-700' : 'text-ink-600')}>{detail}</p>
        </div>
        <a
          href="#take-part"
          tabIndex={visible ? 0 : -1}
          className="inline-flex h-11 shrink-0 items-center rounded-[3px] bg-signal-500 px-4 text-sm font-bold text-ink-950"
        >
          Take part
        </a>
      </div>
    </div>
  )
}
