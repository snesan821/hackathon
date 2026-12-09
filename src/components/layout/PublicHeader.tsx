import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { cn } from '@/lib/utils/cn'

interface PublicHeaderProps {
  mock: boolean
  /** Signed-in controls from the full app, rendered on the right. */
  account?: React.ReactNode
}

export function PublicHeader({ mock, account }: PublicHeaderProps) {
  const links = [
    { href: mock ? '/demo' : '/discover', label: mock ? 'The board' : 'Explore issues' },
    { href: '/about', label: 'How it works' },
    { href: '/community', label: 'Community' },
    ...(mock ? [{ href: '/demo/agent', label: 'For agents' }] : []),
  ]
  const primary = 'hidden h-10 items-center rounded-[3px] sm:inline-flex bg-signal-500 px-4 text-sm font-bold text-ink-950 transition-colors hover:bg-signal-400'
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-950/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <Link href="/" aria-label="RallyPoint home" className="rounded-[3px]">
          <Logo tone="light" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex h-10 items-center rounded-[3px] px-3 text-sm font-medium text-white/75 hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {mock ? (
            <Link href="/demo" className={primary}>
              Open the demo
            </Link>
          ) : (
            account ?? (
              <>
                <Link href="/sign-in" className="hidden text-sm font-medium text-white/75 hover:text-white sm:inline">
                  Sign in
                </Link>
                <Link href="/sign-up" className={cn(primary)}>
                  Get started
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </header>
  )
}
