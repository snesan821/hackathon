import type { CivicItemCardData } from '@/components/civic/CivicItemCard'
import type { TearTab } from '@/components/civic/TearTabs'
import type { NavItem } from '@/components/layout/AppShell'
import { daysUntil, formatDay, formatDaysLeft, formatTime, nextAction, nextKeyDate, type CivicItem } from '@/data/civic'

export const DEMO_NAV: NavItem[] = [
  { icon: 'compass', label: 'Board', href: '/demo', exact: true },
  { icon: 'wall', label: 'Your wall', href: '/demo/impact' },
  { icon: 'bot', label: 'Agents', href: '/demo/agent' },
  { icon: 'info', label: 'About', href: '/about' },
]

export const DEMO_USER = {
  id: 'demo',
  displayName: 'Sample resident',
  avatarUrl: null,
  role: 'USER' as const,
  primaryAddress: { city: 'Tempe', state: 'AZ' },
}

export function toCardData(item: CivicItem): CivicItemCardData {
  return {
    id: item.slug,
    slug: item.slug,
    title: item.title,
    categories: item.categories,
    type: item.type,
    status: item.status,
    jurisdictionTags: [item.place],
    jurisdictionLevel: item.place === 'Maricopa County' ? 'COUNTY' : 'CITY',
    summary: item.summary,
    deadline: null,
    currentSupport: item.support.current,
    targetSupport: item.support.target,
    allowsOnlineSignature: false,
    tags: [],
    districtIds: [],
    latitude: null,
    longitude: null,
    commentCount: item.commentCount,
  }
}

export function urgencyTone(days: number): TearTab['tone'] {
  if (days <= 3) return 'urgent'
  if (days <= 7) return 'soon'
  return 'default'
}

/** Keeps short phrases like "in 2 days" on one line. */
const nowrap = (text: string) => text.replace(/ /g, '\u{a0}')

/** The two tabs at the bottom of a flyer: the next step, and when it closes. */
export function cardTabs(item: CivicItem, now: Date = new Date()): TearTab[] {
  const next = nextAction(item, now)
  if (!next?.due) {
    const date = nextKeyDate(item, now)
    return date ? [{ kicker: date.label, value: formatDay(date.at) + ', ' + formatTime(date.at) }] : []
  }
  const days = daysUntil(next.due, now)
  return [
    { kicker: 'Next step', value: next.label },
    { kicker: 'Closes', value: nowrap(formatDay(next.due)) + ' · ' + nowrap(formatDaysLeft(days)), tone: urgencyTone(days) },
  ]
}
