import { CivicItemCardSkeleton } from '@/components/civic/CivicItemCard'

export default function DemoLoading() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10" aria-busy="true" aria-label="Loading the board">
      <div className="h-3 w-48 animate-pulse rounded-[2px] bg-ink-200" />
      <div className="mt-3 h-14 w-80 max-w-full animate-pulse rounded-[3px] bg-ink-200" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded-[2px] bg-ink-200" />
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:max-w-[calc(100%-21rem)]">
        {Array.from({ length: 4 }).map((_, index) => (
          <CivicItemCardSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}
