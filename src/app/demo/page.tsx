import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { notFound } from 'next/navigation'
import { CivicItemCard, type CivicItemCardData } from '@/components/civic/CivicItemCard'

const common = {
  status: 'DRAFT' as const,
  deadline: null,
  allowsOnlineSignature: false,
  tags: [],
  districtIds: [],
  latitude: null,
  longitude: null,
}

const issues: CivicItemCardData[] = [
  {
    ...common,
    id: 'tempe-housing', slug: 'tempe-housing', title: 'Affordable housing near transit',
    categories: ['HOUSING'], type: 'ORDINANCE', jurisdictionLevel: 'CITY', jurisdictionTags: ['Tempe'],
    summary: 'A proposed housing plan would add apartments near light rail and reserve some units for lower-income renters.',
    currentSupport: 234, targetSupport: 500,
  },
  {
    ...common,
    id: 'phoenix-transit', slug: 'phoenix-transit', title: 'More frequent evening buses',
    categories: ['TRANSIT'], type: 'CITY_POLICY', jurisdictionLevel: 'CITY', jurisdictionTags: ['Phoenix'],
    summary: 'A pilot would add evening service to three bus routes so riders have shorter waits after work or class.',
    currentSupport: 168, targetSupport: 300,
  },
  {
    ...common,
    id: 'maricopa-shade', slug: 'maricopa-shade', title: 'Shade at public parks and stops',
    categories: ['ENVIRONMENT'], type: 'PUBLIC_HEARING', jurisdictionLevel: 'COUNTY', jurisdictionTags: ['Maricopa County'],
    summary: 'A hearing would gather public feedback on where to build shade structures and plant trees before summer.',
    currentSupport: 92, targetSupport: 250,
  },
]

const places = ['All locations', ...issues.flatMap((issue) => issue.jurisdictionTags)]

export default async function DemoPage({ searchParams }: {
  searchParams: Promise<{ place?: string | string[] }>
}) {
  if (process.env.RALLYPOINT_MOCK_MODE !== 'true') notFound()

  const { place } = await searchParams
  const activePlace = typeof place === 'string' && places.includes(place) ? place : places[0]
  const shownIssues = activePlace === places[0]
    ? issues
    : issues.filter((issue) => issue.jurisdictionTags.includes(activePlace))

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 text-xl font-bold text-slate-900">
          <span className="rounded-lg bg-orange-600 p-1.5 text-white"><MapPin aria-hidden="true" size={20} /></span>
          RallyPoint
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">Discover Issues</h1>
        <p className="mb-6 text-slate-600">Local demo with fictional proposals and support counts.</p>
        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Filter by location">
          {places.map((location) => (
            <Link
              key={location}
              href={location === places[0] ? '/demo' : `/demo?${new URLSearchParams({ place: location })}`}
              aria-current={location === activePlace ? 'page' : undefined}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-orange-600 aria-[current=page]:border-orange-700 aria-[current=page]:bg-orange-700 aria-[current=page]:text-white"
            >
              {location}
            </Link>
          ))}
        </nav>
        <h2 className="mb-4 text-sm font-medium text-slate-600">{shownIssues.length} {shownIssues.length === 1 ? 'issue' : 'issues'} shown</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shownIssues.map((issue) => <CivicItemCard key={issue.id} item={issue} readOnly />)}
        </div>
      </main>
    </div>
  )
}
