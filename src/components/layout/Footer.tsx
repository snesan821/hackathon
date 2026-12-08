import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { isMockMode } from '@/lib/demo/mode'

const TEAM = ['Sri Nesan', 'George J.', 'Allan Binu', 'Kaustav Kalra']

export function Footer() {
  const mock = isMockMode()
  const links = [
    { href: mock ? '/demo' : '/discover', label: mock ? 'The board' : 'Discover' },
    { href: '/about', label: 'How it works' },
    { href: '/community', label: 'Community' },
    ...(mock ? [{ href: '/demo/agent', label: 'Connect your agent' }] : []),
  ]
  return (
    <footer className="bg-ink-950 text-white">
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo tone="light" />
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              What Tempe, Phoenix and Maricopa County are deciding, in plain words, with a clear way to take part before the deadline.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-1 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex h-10 items-center font-medium text-white/80 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://github.com/snesan821/hackathonrallypoint"
                  className="inline-flex h-10 items-center font-medium text-white/80 hover:text-white"
                >
                  Source on GitHub
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div aria-hidden="true" className="perforation mt-10 text-white/20" />
        <p className="mt-6 text-sm leading-relaxed text-white/60">
          Built at ASU&rsquo;s Claude Builder Club Hackathon, March 2026, by {TEAM.slice(0, -1).join(', ')} and {TEAM[TEAM.length - 1]}.
        </p>
      </div>
    </footer>
  )
}
