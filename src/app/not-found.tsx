import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'

export default function NotFound() {
  const home = process.env.RALLYPOINT_MOCK_MODE === 'true' ? '/demo' : '/feed'
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center bg-board px-5 py-16">
      <Link href="/" aria-label="RallyPoint home" className="mb-10">
        <Logo />
      </Link>
      <div className="w-full max-w-md -rotate-[0.8deg] rounded-[4px] bg-paper shadow-lift ring-1 ring-ink-950/[0.06]">
        <div aria-hidden="true" className="h-2 rounded-t-[4px] bg-stock-other" />
        <div className="px-7 pb-7 pt-6">
          <p className="kicker text-ink-600">Error 404</p>
          <h1 className="mt-2 font-display wdth-62 text-6xl font-black uppercase leading-[0.88] text-ink-950">This flyer came down</h1>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-700">
            The page you are looking for is not on the board. It may have moved, or the link may be wrong.
          </p>
        </div>
        <div aria-hidden="true" className="perforation text-ink-300" />
        <div className="grid grid-cols-2">
          <Link href={home} className="flex h-14 items-center justify-center text-sm font-bold text-ink-950 hover:bg-signal-50">
            Back to the board
          </Link>
          <Link href="/" className="flex h-14 items-center justify-center border-l border-dashed border-ink-300 text-sm font-semibold text-ink-700 hover:bg-ink-50">
            Home page
          </Link>
        </div>
      </div>
    </main>
  )
}
