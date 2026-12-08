'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { UserRole } from '@prisma/client'
import {
  Bookmark,
  Bot,
  Compass,
  Home,
  Info,
  LayoutDashboard,
  Menu,
  Shield,
  StickyNote,
  TrendingUp,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Logo } from '@/components/brand/Logo'

const ICONS = {
  home: Home,
  compass: Compass,
  trending: TrendingUp,
  bookmark: Bookmark,
  users: Users,
  user: User,
  wall: StickyNote,
  bot: Bot,
  info: Info,
  dashboard: LayoutDashboard,
  shield: Shield,
} satisfies Record<string, LucideIcon>

export type NavIcon = keyof typeof ICONS

export interface NavItem {
  icon: NavIcon
  label: string
  href: string
  requiresRole?: UserRole[]
  /** Match this path exactly instead of by prefix. */
  exact?: boolean
}

interface AppShellProps {
  user?: {
    id: string
    displayName: string
    avatarUrl: string | null
    role: UserRole
    primaryAddress?: { city: string; state: string } | null
  }
  /** Replaces the default navigation (the demo passes its own). */
  navItems?: NavItem[]
  homeHref?: string
  /** A short label under the logo, such as "Sample data". */
  badge?: string
  children: React.ReactNode
}

const DEFAULT_NAV: NavItem[] = [
  { icon: 'home', label: 'Home', href: '/feed' },
  { icon: 'compass', label: 'Discover', href: '/discover' },
  { icon: 'trending', label: 'My impact', href: '/impact' },
  { icon: 'bookmark', label: 'Saved', href: '/saved' },
  { icon: 'users', label: 'Community', href: '/community' },
  { icon: 'user', label: 'Profile', href: '/profile' },
]

const ADMIN_NAV: NavItem[] = [
  { icon: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', requiresRole: ['ORGANIZER', 'ADMIN'] },
  { icon: 'shield', label: 'Moderation', href: '/admin/moderation', requiresRole: ['MODERATOR', 'ADMIN'] },
]

export function AppShell({ user, navItems, homeHref = '/feed', badge, children }: AppShellProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname() ?? ''
  const items = navItems ?? DEFAULT_NAV
  const adminItems = navItems ? [] : ADMIN_NAV.filter((item) => user && item.requiresRole?.includes(user.role))

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href
    if (item.href === '/feed') return pathname === '/feed' || pathname === '/'
    return pathname === item.href || pathname.startsWith(item.href + '/')
  }

  const navLink = (item: NavItem, onClick?: () => void) => {
    const Icon = ICONS[item.icon]
    const active = isActive(item)
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex h-11 items-center gap-3 rounded-[3px] px-3 text-[0.9375rem] font-medium transition-colors',
          active ? 'bg-white/[0.08] text-white' : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
        )}
      >
        <span aria-hidden="true" className={cn('absolute inset-y-2 left-0 w-[3px] rounded-r-full', active ? 'bg-signal-500' : 'bg-transparent')} />
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
        {item.label}
      </Link>
    )
  }

  const identity = user && (
    <div className="flex items-center gap-3 border-t border-white/10 px-5 py-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stock-housing font-display wdth-75 text-base font-extrabold text-ink-950">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          user.displayName[0]?.toUpperCase()
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">{user.displayName}</p>
        {user.primaryAddress && (
          <p className="truncate text-xs text-white/55">
            {user.primaryAddress.city}, {user.primaryAddress.state}
          </p>
        )}
      </div>
    </div>
  )

  const needsMenu = items.length + adminItems.length > 4

  return (
    <div className="min-h-screen bg-board lg:flex">
      <aside className="hidden bg-ink-950 lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 flex h-screen flex-col">
          <div className="flex h-[4.5rem] items-center px-5">
            <Link href={homeHref} className="rounded-[3px]" aria-label="RallyPoint home">
              <Logo tone="light" />
            </Link>
          </div>
          {badge && (
            <p className="mx-5 mb-4 inline-flex w-fit items-center gap-2 rounded-[3px] bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white/70">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-stock-jobs" />
              {badge}
            </p>
          )}
          <nav aria-label="Main" className="flex-1 space-y-1 px-3">
            {items.map((item) => navLink(item))}
            {adminItems.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="kicker mb-2 px-3 text-white/55">Admin</p>
                {adminItems.map((item) => navLink(item))}
              </div>
            )}
          </nav>
          {identity}
        </div>
      </aside>

      {needsMenu && open && (
        <div className="fixed inset-0 z-40 bg-ink-950/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
      )}
      {needsMenu && (
        <aside
          id="mobile-nav"
          aria-label="Menu"
          className={cn(
            'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ink-950 transition-transform duration-200 ease-out lg:hidden',
            open ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex h-16 items-center justify-between px-4">
            <Logo tone="light" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-[3px] text-white/70 hover:text-white"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label="Main" className="flex-1 space-y-1 px-3">
            {[...items, ...adminItems].map((item) => navLink(item, () => setOpen(false)))}
          </nav>
          {identity}
        </aside>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header
          className={cn(
            'sticky top-0 z-30 flex h-14 items-center border-b border-white/10 bg-ink-950 lg:hidden',
            needsMenu ? 'justify-between px-2' : 'px-5'
          )}
        >
          {needsMenu && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="flex h-11 w-11 items-center justify-center rounded-[3px] text-white/80 hover:text-white"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
          )}
          <Link href={homeHref} aria-label="RallyPoint home">
            <Logo tone="light" className={needsMenu ? 'scale-90' : undefined} />
          </Link>
          {needsMenu && <span className="w-11" />}
        </header>

        <main id="main" className="flex-1 pb-24 lg:pb-0">
          {children}
        </main>

        <nav
          aria-label="Quick"
          data-capture-hide
          className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink-950 pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="grid" style={{ gridTemplateColumns: 'repeat(' + Math.min(items.length, 4) + ', minmax(0, 1fr))' }}>
            {items.slice(0, 4).map((item) => {
              const Icon = ICONS[item.icon]
              const active = isActive(item)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold',
                    active ? 'text-white' : 'text-white/55'
                  )}
                >
                  <span aria-hidden="true" className={cn('absolute inset-x-6 top-0 h-[3px] rounded-b-full', active ? 'bg-signal-500' : 'bg-transparent')} />
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}
