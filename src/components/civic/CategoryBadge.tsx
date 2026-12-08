import type { Category } from '@prisma/client'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { cn } from '@/lib/utils/cn'
import { CATEGORY_ICONS } from './category-icons'

interface CategoryBadgeProps {
  category: Category
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

/** A category chip in its paper-stock color, always with dark ink text. */
export function CategoryBadge({ category, size = 'md', showIcon = true, className }: CategoryBadgeProps) {
  const meta = CIVIC_CATEGORIES.find((entry) => entry.value === category)
  if (!meta) return null
  const Icon = CATEGORY_ICONS[meta.icon]

  const sizes = {
    sm: 'h-6 gap-1 px-2 text-[0.75rem]',
    md: 'h-7 gap-1.5 px-2.5 text-[0.8125rem]',
    lg: 'h-8 gap-1.5 px-3 text-sm',
  }

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-[3px] font-semibold text-ink-950 ring-1 ring-inset ring-ink-950/10',
        meta.color,
        sizes[size],
        className
      )}
    >
      {showIcon && Icon && <Icon aria-hidden="true" className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2.25} />}
      {meta.label}
    </span>
  )
}

interface CategoryBadgeListProps {
  categories: Category[]
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

export function CategoryBadgeList({ categories, max = 3, size = 'sm', showIcon = false, className }: CategoryBadgeListProps) {
  const shown = categories.slice(0, max)
  const remaining = categories.length - max

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {shown.map((category) => (
        <CategoryBadge key={category} category={category} size={size} showIcon={showIcon} />
      ))}
      {remaining > 0 && <span className="text-xs font-medium text-ink-600">+{remaining} more</span>}
    </div>
  )
}

/** The stock background class for a category, for bands and swatches. */
export function categoryStock(category: Category | string | undefined): string {
  return CIVIC_CATEGORIES.find((entry) => entry.value === category)?.color ?? 'bg-stock-other'
}
