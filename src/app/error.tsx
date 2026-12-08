'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Global error boundary caught:', error)
  }, [error])

  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center bg-board px-5 py-16">
      <Link href="/" aria-label="RallyPoint home" className="mb-10">
        <Logo />
      </Link>
      <div role="alert" className="w-full max-w-md rounded-[4px] bg-paper shadow-lift ring-1 ring-ink-950/[0.06]">
        <div aria-hidden="true" className="h-2 rounded-t-[4px] bg-stock-safety" />
        <div className="px-7 pb-7 pt-6">
          <p className="kicker text-ink-600">Something went wrong</p>
          <h1 className="mt-2 font-display wdth-62 text-5xl font-black uppercase leading-[0.9] text-ink-950">This page did not load</h1>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-700">
            Nothing you did caused this. Try again, and if it keeps happening, come back in a few minutes.
          </p>
          {error.digest && <p className="tabular mt-4 text-xs text-ink-600">Error ID: {error.digest}</p>}
        </div>
        <div aria-hidden="true" className="perforation text-ink-300" />
        <div className="grid grid-cols-2">
          <button type="button" onClick={reset} className="flex h-14 items-center justify-center text-sm font-bold text-ink-950 hover:bg-signal-50">
            Try again
          </button>
          <Link href="/" className="flex h-14 items-center justify-center border-l border-dashed border-ink-300 text-sm font-semibold text-ink-700 hover:bg-ink-50">
            Home page
          </Link>
        </div>
      </div>
    </main>
  )
}
