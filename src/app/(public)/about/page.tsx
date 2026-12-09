import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { boardHref, isMockMode } from '@/lib/demo/mode'

export const metadata: Metadata = { title: 'How it works' }
export const dynamic = 'force-dynamic'

export default function AboutPage() {
  const mock = isMockMode()
  const itemHref = (slug: string) => (mock ? '/demo/issues/' + slug : boardHref())
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8 md:py-20 lg:px-10">
      <header className="max-w-3xl">
        <h1 className="font-display wdth-62 text-display-lg font-black uppercase text-ink-950">Know what your city is deciding before it&rsquo;s decided</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-700">Made for first-time voters and anyone new to local government in Tempe, Phoenix and Maricopa County.</p>
      </header>

      <HowItWorks className="mt-12" now={new Date()} itemHref={itemHref} />

      <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[4px] bg-ink-950 p-8 text-white md:flex-row md:items-center">
        <div>
          <h2 className="font-display wdth-62 text-4xl font-black uppercase leading-none">{mock ? 'See it with sample data' : 'Ready to get started?'}</h2>
          <p className="mt-2 text-white/70">{mock ? 'No account needed. Every item on the demo board is fictional.' : 'Create an account and set your neighborhood.'}</p>
        </div>
        <Link
          href={mock ? boardHref() : '/sign-up'}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[3px] bg-signal-500 px-6 text-[0.9375rem] font-bold text-ink-950 hover:bg-signal-400"
        >
          {mock ? 'Open the demo' : 'Join RallyPoint'}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
