'use client'

import { useEffect, useState } from 'react'
import { Check, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'
import type { WayToTakePart } from '@/data/civic'

export interface TornTab {
  slug: string
  title: string
  label: string
  at: string
}

export const WALL_KEY = 'rallypoint:wall'

export function readWall(): TornTab[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(WALL_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeWall(tabs: TornTab[]) {
  try {
    window.localStorage.setItem(WALL_KEY, JSON.stringify(tabs))
  } catch {
    // Private browsing can block storage; the page still works for this visit.
  }
}

interface Step extends WayToTakePart {
  when: string | null
  daysLeft: number | null
}

/** The action ladder as a strip of tear-off tabs. Marking a step done tears it off and pins it to your wall. */
export function TakePart({ slug, title, steps, officialUrl }: { slug: string; title: string; steps: Step[]; officialUrl: string | null }) {
  const [torn, setTorn] = useState<Set<string>>(new Set())
  const [justTorn, setJustTorn] = useState<string | null>(null)

  useEffect(() => {
    setTorn(new Set(readWall().filter((tab) => tab.slug === slug).map((tab) => tab.label)))
  }, [slug])

  const toggle = (step: Step) => {
    const wall = readWall()
    const next = new Set(torn)
    if (next.has(step.label)) {
      next.delete(step.label)
      writeWall(wall.filter((tab) => !(tab.slug === slug && tab.label === step.label)))
      setJustTorn(null)
    } else {
      next.add(step.label)
      writeWall([...wall, { slug, title, label: step.label, at: new Date().toISOString() }])
      setJustTorn(step.label)
      toast.success('Pinned to your wall', { description: step.label })
    }
    setTorn(next)
  }

  const done = steps.filter((step) => torn.has(step.label)).length

  return (
    <section id="take-part" aria-labelledby="take-part-heading" className="scroll-mt-20 overflow-hidden rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]">
      <div className="flex items-end justify-between gap-4 bg-ink-950 px-5 py-4 text-white">
        <div>
          <h2 id="take-part-heading" className="font-display wdth-75 text-2xl font-extrabold leading-none">
            Take part
          </h2>
          <p className="mt-1.5 text-sm text-white/70">Tear off each step as you do it.</p>
        </div>
        <p className="tabular text-sm font-semibold text-white/85" aria-live="polite">
          {done} of {steps.length} done
        </p>
      </div>
      <ol>
        {steps.map((step, index) => {
          const isTorn = torn.has(step.label)
          return (
            <li key={step.label} className={cn('relative', index > 0 && 'border-t border-dashed border-ink-300')}>
              <div
                className={cn(
                  'grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-3 px-5 py-4 transition-colors sm:grid-cols-[2rem_minmax(0,1fr)_auto]',
                  isTorn && 'torn-top bg-ink-50',
                  isTorn && justTorn === step.label && 'animate-tear'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 flex h-8 w-8 items-center justify-center rounded-full font-display wdth-75 text-base font-extrabold',
                    isTorn ? 'bg-emerald-600 text-white' : 'bg-ink-100 text-ink-950'
                  )}
                >
                  {isTorn ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                </span>
                <div className="min-w-0">
                  <p className={cn('font-semibold leading-snug text-ink-950', isTorn && 'text-ink-600 line-through decoration-ink-400')}>{step.label}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-600">{step.detail}</p>
                  {step.when && (
                    <p
                      className={cn(
                        'tabular mt-1.5 text-[0.8125rem] font-semibold',
                        step.daysLeft !== null && step.daysLeft <= 3 ? 'text-red-700' : 'text-ink-800'
                      )}
                    >
                      By {step.when}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => toggle(step)}
                  aria-pressed={isTorn}
                  aria-label={(isTorn ? 'Done: ' : 'Mark done: ') + step.label}
                  className={cn(
                    'col-start-2 inline-flex h-10 w-fit items-center justify-center gap-1.5 self-start rounded-[3px] px-3.5 text-sm font-semibold transition-colors sm:col-start-3',
                    isTorn ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-700/25' : 'bg-ink-950 text-white hover:bg-ink-800'
                  )}
                >
                  {isTorn ? (
                    <>
                      <Check aria-hidden="true" className="h-4 w-4" /> Done
                    </>
                  ) : (
                    'Mark done'
                  )}
                </button>
              </div>
            </li>
          )
        })}
      </ol>
      {officialUrl && (
        <a
          href={officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 border-t border-ink-950/10 bg-ink-50 px-5 py-3.5 text-sm font-semibold text-ink-950 hover:bg-ink-100"
        >
          Official meetings page
          <ExternalLink aria-hidden="true" className="h-4 w-4 text-ink-600" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
    </section>
  )
}
