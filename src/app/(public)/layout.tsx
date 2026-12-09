import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'
import { Footer } from '@/components/layout/Footer'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { getCurrentUser } from '@/lib/auth/server'
import { isMockMode } from '@/lib/demo/mode'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const mock = isMockMode()
  let user = null
  if (!mock) {
    try {
      user = await getCurrentUser()
    } catch {
      // The database may not be available yet.
    }
  }

  const account = user ? (
    <>
      <Link
        href="/feed"
        className="inline-flex h-10 items-center rounded-[3px] bg-signal-500 px-4 text-sm font-bold text-ink-950 hover:bg-signal-400"
      >
        Go to your feed
      </Link>
      <UserButton afterSignOutUrl="/" />
    </>
  ) : undefined

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader mock={mock} account={account} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}
