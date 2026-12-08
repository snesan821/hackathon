'use client'

import { useRouter } from 'next/navigation'

/** The topic filter as a native select on phones, where a row of chips would not fit. */
export function TopicSelect({ options, value, baseQuery, className }: {
  options: Array<{ value: string; label: string; count: number }>
  value?: string
  baseQuery: string
  className?: string
}) {
  const router = useRouter()
  return (
    <div className={className}>
      <label htmlFor="topic-select" className="sr-only">
        Topic
      </label>
      <select
        id="topic-select"
        value={value ?? ''}
        onChange={(event) => {
          const params = new URLSearchParams(baseQuery)
          if (event.target.value) params.set('category', event.target.value)
          else params.delete('category')
          const query = params.toString()
          router.push(query ? '/demo?' + query : '/demo')
        }}
        className="h-11 w-full rounded-[3px] border-0 bg-paper px-3 text-[0.9375rem] font-semibold text-ink-950 shadow-paper ring-1 ring-inset ring-ink-950/10 focus:outline-none focus:ring-2 focus:ring-ink-950"
      >
        <option value="">All topics</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>
    </div>
  )
}
