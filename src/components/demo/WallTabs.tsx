'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils/cn'
import { readWall, type TornTab } from './TakePart'

export interface WallTab extends TornTab {
  stock: string
  when: string
}

// Tilted only from the sm breakpoint up: rotated small text renders unevenly on phone screens.
const tilt = ['sm:-rotate-[1.2deg]', 'sm:rotate-[0.8deg]', 'sm:-rotate-[0.4deg]', 'sm:rotate-[1.4deg]', 'sm:-rotate-[0.9deg]']

/** Torn-off tabs pinned to the wall: the sample history plus anything torn in this browser. */
export function WallTabs({ sample, stocks }: { sample: WallTab[]; stocks: Record<string, string> }) {
  const [mine, setMine] = useState<WallTab[]>([])

  useEffect(() => {
    setMine(
      readWall()
        .reverse()
        .map((tab) => ({ ...tab, stock: stocks[tab.slug] ?? 'bg-stock-other', when: 'Just now' }))
    )
  }, [stocks])

  const tabs = [...mine, ...sample]

  return (
    <ul className="stagger grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
      {tabs.map((tab, index) => (
        <li key={tab.slug + tab.label + index} className={cn('relative pt-1.5', tilt[index % tilt.length])}>
          <span aria-hidden="true" className="absolute top-0 left-1/2 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-signal-500 shadow-[0_1px_2px_rgba(0,0,0,0.35)] ring-2 ring-paper" />
          <Link
            href={'/demo/issues/' + tab.slug}
            className="relative block h-full rounded-b-[3px] bg-paper px-4 pb-4 pt-5 shadow-paper ring-1 ring-ink-950/[0.06] transition-transform hover:-translate-y-0.5"
          >
            <span aria-hidden="true" className="torn-top absolute inset-x-0 -top-1.5 h-2.5 bg-paper" />
            <span aria-hidden="true" className={cn('mb-3 block h-1.5 w-10 rounded-full', tab.stock)} />
            <span className="block text-[0.9375rem] font-semibold leading-snug text-ink-950">{tab.label}</span>
            <span className="mt-1 block text-sm leading-snug text-ink-600">{tab.title}</span>
            <span className="kicker mt-3 block text-ink-500">{tab.when}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
