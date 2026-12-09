import Link from 'next/link'
import type { Category, CivicItemType, CivicItemStatus, JurisdictionLevel, EngagementAction } from '@prisma/client'
import { CategoryBadge, categoryStock } from './CategoryBadge'
import { SupportBar } from './SupportBar'
import { QuickActions } from './QuickActions'
import { TearTabs, type TearTab } from './TearTabs'
import { cn } from '@/lib/utils/cn'
import { formatDeadline, getDeadlineUrgency } from '@/lib/utils/format'

export interface CivicItemCardData {
  id: string
  title: string
  slug: string
  categories: Category[]
  type: CivicItemType
  status: CivicItemStatus
  jurisdictionTags: string[]
  jurisdictionLevel: JurisdictionLevel
  summary: string
  deadline: Date | null
  currentSupport: number
  targetSupport: number | null
  allowsOnlineSignature: boolean
  tags: string[]
  districtIds: string[]
  latitude: number | null
  longitude: number | null
  commentCount?: number
  engagementCount?: number
  userActions?: EngagementAction[]
}

interface CivicItemCardProps {
  item: CivicItemCardData
  onEngage?: (action: EngagementAction) => Promise<void>
  className?: string
  /** Hide the save, share and support buttons (demo and previews). */
  readOnly?: boolean
  /** Where the title links; defaults to the full app's issue page. */
  href?: string
  /** Tear-off tabs for the card footer; defaults to the deadline when there is one. */
  tabs?: TearTab[]
  /** The deciding body, shown above the title. */
  body?: string
}

const typeLabel = (type: string) => type.replace(/_/g, ' ').toLowerCase()

/** One flyer on the board. The whole card is a link; buttons sit above it. */
export function CivicItemCard({ item, onEngage, className, readOnly = false, href, tabs, body }: CivicItemCardProps) {
  const primary = item.categories[0]
  const place = item.jurisdictionTags[0] ?? 'Unknown place'
  const link = href ?? '/issues/' + item.slug
  const urgency = item.deadline ? getDeadlineUrgency(item.deadline) : null
  const footerTabs: TearTab[] =
    tabs ??
    (item.deadline
      ? [
          {
            kicker: 'Deadline',
            value: formatDeadline(item.deadline),
            tone: urgency === 'critical' ? 'urgent' : urgency === 'high' ? 'soon' : 'default',
          },
        ]
      : [])

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]',
        'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lift focus-within:shadow-lift',
        className
      )}
    >
      <div aria-hidden="true" className={cn('h-2', categoryStock(primary))} />
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          {primary && <CategoryBadge category={primary} size="sm" />}
          <span className="text-[0.8125rem] font-medium text-ink-600">
            {place} · <span className="capitalize">{typeLabel(item.type)}</span>
          </span>
        </div>

        {body && <p className="mb-1 text-[0.8125rem] font-medium text-ink-600">{body}</p>}
        <h3 className="font-display wdth-75 text-[1.625rem] font-extrabold leading-[1.02] tracking-[-0.005em] text-ink-950">
          <Link
            href={link}
            className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline focus-visible:decoration-signal-500 focus-visible:decoration-2 focus-visible:underline-offset-4 group-hover:underline group-hover:decoration-signal-500 group-hover:decoration-2 group-hover:underline-offset-4"
          >
            {item.title}
          </Link>
        </h3>

        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-600">{item.summary}</p>

        {item.targetSupport ? (
          <SupportBar className="mt-auto pt-5" currentSupport={item.currentSupport} targetSupport={item.targetSupport} showPercent={false} />
        ) : null}

        {!readOnly && (
          <div className="relative z-10 mt-4 flex items-center justify-between">
            <QuickActions
              civicItemId={item.id}
              civicItemSlug={item.slug}
              currentSupport={item.currentSupport}
              userActions={item.userActions}
              onEngage={onEngage}
            />
            {item.commentCount !== undefined && item.commentCount > 0 && (
              <Link href={link + '#comments'} className="text-sm font-medium text-ink-600 hover:text-ink-950">
                {item.commentCount} comments
              </Link>
            )}
          </div>
        )}
      </div>
      <TearTabs tabs={footerTabs} />
    </article>
  )
}

/** Placeholder with the same shape as a card. */
export function CivicItemCardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]">
      <div className="h-2 bg-ink-200" />
      <div className="animate-pulse space-y-3 px-5 pb-5 pt-4">
        <div className="flex gap-2">
          <div className="h-6 w-20 rounded-[3px] bg-ink-100" />
          <div className="h-6 w-28 rounded-[3px] bg-ink-100" />
        </div>
        <div className="h-7 w-11/12 rounded-[3px] bg-ink-100" />
        <div className="h-7 w-2/3 rounded-[3px] bg-ink-100" />
        <div className="h-4 w-full rounded-[3px] bg-ink-100" />
        <div className="h-4 w-5/6 rounded-[3px] bg-ink-100" />
        <div className="h-1.5 w-full rounded-full bg-ink-100" />
      </div>
      <div className="perforation text-ink-200" />
      <div className="grid grid-cols-2">
        <div className="h-14" />
        <div className="h-14 border-l border-dashed border-ink-200" />
      </div>
    </div>
  )
}
