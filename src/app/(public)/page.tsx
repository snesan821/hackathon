import Link from 'next/link'
import { ArrowRight, BadgeCheck, Eye, ShieldCheck, Sparkles } from 'lucide-react'
import { CATEGORY_ICONS } from '@/components/civic/category-icons'
import { CommandLine } from '@/components/demo/CommandLine'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { PinnedFlyer } from '@/components/landing/PinnedFlyer'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { PLACES, formatDay, formatTime, getDataset, getItem, upcomingDeadlines } from '@/data/civic'
import { PLUGIN_INSTALL } from '@/lib/demo/agent'
import { boardHref, isMockMode } from '@/lib/demo/mode'
import { cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'

const TRUST = [
  { icon: BadgeCheck, text: 'Every action links to the place where it really happens.' },
  { icon: Sparkles, text: 'AI summaries are labeled and link to the source documents.' },
  { icon: Eye, text: 'Arguments for and against get the same space, side by side.' },
  { icon: ShieldCheck, text: 'Discussion is moderated by people, with automated checks.' },
]

export default function LandingPage() {
  const mock = isMockMode()
  const now = new Date()
  const data = getDataset(now)
  const itemHref = (slug: string) => (mock ? '/demo/issues/' + slug : boardHref())

  const seen = new Set<string>()
  const soonest = upcomingDeadlines({ days: 30 }, now)
    .filter((entry) => (seen.has(entry.slug) ? false : (seen.add(entry.slug), true)))
    .slice(0, 3)
    .map((entry) => getItem(entry.slug, now))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  const tempeNext = upcomingDeadlines({ place: 'Tempe', days: 14 }, now)[0]

  const facts = [
    { value: String(PLACES.length), label: 'places on one board' },
    { value: String(CIVIC_CATEGORIES.length), label: 'topics, each its own color' },
    { value: '8', label: 'tools your agent can call' },
    { value: '0', label: 'keys or accounts for the demo' },
  ]

  const categoryCounts = new Map<string, number>()
  for (const item of data.items) for (const category of item.categories) categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1)

  const primaryCta = mock ? { href: '/demo', label: 'Open the demo' } : { href: '/sign-up', label: 'Get started' }

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)', backgroundSize: '56px 56px' }}
        />
        <div className="relative mx-auto grid max-w-[1180px] grid-cols-1 gap-12 px-5 pb-14 pt-12 sm:px-8 md:pb-20 md:pt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8 lg:px-10 lg:pb-24 lg:pt-20">
          <div className="flex flex-col justify-center">
            <h1 className="font-display wdth-62 text-[clamp(3.25rem,8.5vw,5.5rem)] font-black uppercase leading-[0.86] tracking-[-0.005em]">
              Your city is deciding.
              <span className="block text-signal-500">Have your say.</span>
            </h1>
            <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-white/75">
              What Tempe, Phoenix and Maricopa County are deciding, in plain words, with your next step before it closes.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href={primaryCta.href}
                className="inline-flex h-12 items-center gap-2 rounded-[3px] bg-signal-500 px-6 text-[0.9375rem] font-bold text-ink-950 transition-colors hover:bg-signal-400"
              >
                {primaryCta.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="#how" className="inline-flex h-12 items-center text-[0.9375rem] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline">
                How it works
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto flex max-w-[30rem] flex-col items-center gap-7 pt-2 lg:block lg:h-[39rem] lg:max-w-none">
              {soonest.map((item, index) => (
                <PinnedFlyer
                  key={item.slug}
                  item={item}
                  now={now}
                  href={itemHref(item.slug)}
                  className={cn(
                    'animate-rise',
                    index === 0 && 'rotate-[-1.6deg] lg:absolute lg:left-0 lg:top-0',
                    index === 1 && 'hidden rotate-[1.4deg] sm:block lg:absolute lg:right-0 lg:top-[13rem] [animation-delay:90ms]',
                    index === 2 && 'hidden rotate-[-0.6deg] lg:absolute lg:left-6 lg:top-[26.5rem] lg:block [animation-delay:180ms]'
                  )}
                />
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-white/65 lg:text-right">From the demo board, sample data.</p>
          </div>
        </div>

        <dl className="relative border-t border-white/10">
          <div className="mx-auto grid max-w-[1180px] grid-cols-2 lg:grid-cols-4">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                className={cn(
                  'flex flex-col-reverse px-5 py-6 sm:px-8 lg:px-10',
                  index % 2 === 1 && 'border-l border-dashed border-white/15',
                  index >= 2 && 'border-t border-dashed border-white/15 lg:border-t-0',
                  index === 2 && 'lg:border-l'
                )}
              >
                <dt className="mt-2 text-sm text-white/70">{fact.label}</dt>
                <dd className="font-display wdth-62 tabular text-5xl font-black leading-none text-white">{fact.value}</dd>
              </div>
            ))}
          </div>
        </dl>
      </section>

      <section id="how" aria-labelledby="how-heading" className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <h2 id="how-heading" className="max-w-2xl font-display wdth-62 text-display-md font-black uppercase text-ink-950">
          From flyer to follow-through
        </h2>
        <HowItWorks className="mt-10" now={now} itemHref={itemHref} />
      </section>

      <section id="agents" aria-labelledby="agents-heading" className="scroll-mt-16 bg-ink-950 text-white">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:px-10">
          <div>
            <h2 id="agents-heading" className="font-display wdth-62 text-display-md font-black uppercase">
              Your agent can watch the board
            </h2>
            <p className="mt-4 max-w-lg text-[1.0625rem] leading-relaxed text-white/75">
              RallyPoint is also an MCP server and a Claude Code plugin. Your agent can tell you what is due this week and what moved since you
              last asked, in Claude Code, Codex, Cursor or any MCP client.
            </p>
            <Link
              href={mock ? '/demo/agent' : 'https://github.com/snesan821/hackathonrallypoint#connect-your-agent'}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-signal-400 hover:text-signal-300"
            >
              See a real session and every install line
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="min-w-0 space-y-3">
            <CommandLine command={PLUGIN_INSTALL} label="Claude Code plugin" />
            <div className="rounded-[4px] bg-white/[0.04] px-4 py-4 font-mono text-[0.8125rem] leading-6 ring-1 ring-white/10">
              <p className="text-white/65">&gt; What is Tempe deciding in the next two weeks?</p>
              <p className="mt-1 text-white/55">
                <span className="text-signal-300">rallypoint</span> · upcoming_deadlines {'{'} place: &quot;Tempe&quot;, days: 14 {'}'}
              </p>
              {tempeNext?.action.due && (
                <p className="mt-2 text-white/85">
                  Next in Tempe: {tempeNext.title}. {tempeNext.action.label} by {formatDay(tempeNext.action.due)}, {formatTime(tempeNext.action.due)}.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="topics-heading" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 md:py-20 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div>
            <h2 id="topics-heading" className="font-display wdth-62 text-display-md font-black uppercase text-ink-950">
              Find what you care about
            </h2>
            <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-ink-700">Each topic is printed on its own paper color, so you can spot it on the board.</p>
          </div>
          <ul className="flex flex-wrap content-start gap-2">
            {CIVIC_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.icon]
              const count = categoryCounts.get(category.value) ?? 0
              return (
                <li key={category.value}>
                  <Link
                    href={boardHref('category=' + category.value)}
                    className={cn(
                      'inline-flex h-10 items-center gap-2 rounded-[3px] px-3.5 text-sm font-semibold text-ink-950 ring-1 ring-inset ring-ink-950/10 transition-transform hover:-translate-y-0.5',
                      category.color
                    )}
                  >
                    {Icon && <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={2.25} />}
                    {category.label}
                    {count > 0 && <span className="tabular text-ink-950/70">{count}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mt-14 border-t-2 border-ink-950 pt-6">
          <h2 className="text-base font-bold text-ink-950">Built to be trusted</h2>
          <ul className="mt-4 grid grid-cols-1 gap-x-10 gap-y-3 md:grid-cols-2">
            {TRUST.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink-800">
                <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-ink-950" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-signal-500">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center lg:px-10">
          <h2 className="font-display wdth-62 text-display-md font-black uppercase text-ink-950">
            {data.items.length} items are on the board right now.
          </h2>
          <Link
            href={mock ? '/demo' : primaryCta.href}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[3px] bg-ink-950 px-6 text-[0.9375rem] font-bold text-white transition-colors hover:bg-ink-800"
          >
            {mock ? 'Read the board' : primaryCta.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
