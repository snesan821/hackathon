import Link from 'next/link'
import { ArrowRight, BadgeCheck, Bot, Eye, ShieldCheck, Sparkles } from 'lucide-react'
import { CATEGORY_ICONS } from '@/components/civic/category-icons'
import { TearTabs } from '@/components/civic/TearTabs'
import { ChangeFeed } from '@/components/demo/ChangeFeed'
import { CommandLine } from '@/components/demo/CommandLine'
import { PinnedFlyer } from '@/components/landing/PinnedFlyer'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { PLACES, changesSoFar, formatDay, formatTime, getDataset, getItem, upcomingDeadlines } from '@/data/civic'
import { INSTALLS } from '@/lib/demo/agent'
import { boardHref, isMockMode } from '@/lib/demo/mode'
import { cardTabs } from '@/lib/demo/view'
import { cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'

const TRUST = [
  { icon: BadgeCheck, title: 'Verified actions', text: 'Items come from organizers or officials, and every action links to where it really happens.' },
  { icon: Sparkles, title: 'Labeled AI summaries', text: 'Plain-language summaries are marked as AI-written and link back to the source documents.' },
  { icon: ShieldCheck, title: 'Moderated discussion', text: 'Automated checks and human moderators keep comment threads civil and on topic.' },
  { icon: Eye, title: 'No side taken', text: 'Arguments for and against get the same space, in the same words, side by side.' },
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

  const housing = getItem('tempe-apache-housing', now)
  const moved = changesSoFar({}, now).find((change) => change.kind === 'deadline_moved')
  const plugin = INSTALLS[0]
  const tempeNext = upcomingDeadlines({ place: 'Tempe', days: 14 }, now)[0]

  const facts = [
    { value: String(PLACES.length), label: 'places on one board' },
    { value: String(CIVIC_CATEGORIES.length), label: 'topics, each its own color' },
    { value: '8', label: 'tools your agent can call' },
    { value: '0', label: 'keys or accounts for the demo' },
  ]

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
            <p className="kicker text-white/60">Tempe · Phoenix · Maricopa County</p>
            <h1 className="mt-4 font-display wdth-62 text-[clamp(3.25rem,8.5vw,5.5rem)] font-black uppercase leading-[0.86] tracking-[-0.005em]">
              Your city is deciding.
              <span className="block text-signal-500">Have your say.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/75">
              RallyPoint puts what your council and county are deciding on one board, explains each item in plain words, and shows the next
              step you can take before it closes. Made for first-time voters and anyone new to local government.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={primaryCta.href}
                className="inline-flex h-12 items-center gap-2 rounded-[3px] bg-signal-500 px-6 text-[0.9375rem] font-bold text-ink-950 transition-colors hover:bg-signal-400"
              >
                {primaryCta.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex h-12 items-center rounded-[3px] px-5 text-[0.9375rem] font-semibold text-white ring-1 ring-inset ring-white/25 transition-colors hover:bg-white/[0.06]"
              >
                How it works
              </Link>
            </div>
            <a href="#agents" className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-medium text-white/65 hover:text-white">
              <Bot aria-hidden="true" className="h-4 w-4" />
              Or let your AI agent watch the board for you
            </a>
          </div>

          <div className="relative">
            <div className="relative mx-auto flex max-w-[30rem] flex-col items-center gap-7 pt-2 lg:block lg:h-[37.5rem] lg:max-w-none">
              {soonest.map((item, index) => (
                <PinnedFlyer
                  key={item.slug}
                  item={item}
                  now={now}
                  href={itemHref(item.slug)}
                  tornTab={index === 1}
                  className={cn(
                    'animate-rise',
                    index === 0 && 'rotate-[-1.6deg] lg:absolute lg:left-0 lg:top-0',
                    index === 1 && 'hidden rotate-[1.4deg] sm:block lg:absolute lg:right-0 lg:top-[12.25rem] [animation-delay:90ms]',
                    index === 2 && 'hidden rotate-[-0.6deg] lg:absolute lg:left-6 lg:top-[25.5rem] lg:block [animation-delay:180ms]'
                  )}
                />
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-white/50 lg:text-right">Sample items from the demo board. Dates move with today.</p>
          </div>
        </div>

        <dl className="relative border-t border-white/10">
          <div className="mx-auto grid max-w-[1180px] grid-cols-2 lg:grid-cols-4">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                className={cn(
                  'px-5 py-6 sm:px-8 lg:px-10',
                  index % 2 === 1 && 'border-l border-dashed border-white/15',
                  index >= 2 && 'border-t border-dashed border-white/15 lg:border-t-0',
                  index === 2 && 'lg:border-l'
                )}
              >
                <dd className="font-display wdth-62 tabular text-5xl font-black leading-none text-white">{fact.value}</dd>
                <dt className="mt-2 text-sm text-white/65">{fact.label}</dt>
              </div>
            ))}
          </div>
        </dl>
      </section>

      <section aria-labelledby="how-heading" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <div className="max-w-2xl">
          <p className="kicker text-ink-600">How it works</p>
          <h2 id="how-heading" className="mt-2 font-display wdth-62 text-display-md font-black uppercase text-ink-950">
            From flyer to follow-through
          </h2>
        </div>
        <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          <li className="flex flex-col rounded-[4px] bg-paper p-6 shadow-paper ring-1 ring-ink-950/[0.06]">
            <Step n={1} title="See what is open near you" text="Filter by place and topic. Every item shows who decides it and when it closes." />
            <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">
              {PLACES.map((place, index) => (
                <span key={place} className={cn('inline-flex h-8 items-center rounded-[3px] px-3 text-sm font-semibold', index === 0 ? 'bg-ink-950 text-white' : 'bg-board text-ink-800')}>
                  {place}
                </span>
              ))}
            </div>
          </li>
          <li className="flex flex-col rounded-[4px] bg-paper p-6 shadow-paper ring-1 ring-ink-950/[0.06]">
            <Step n={2} title="Understand it in a minute" text="A plain-language summary, who it affects, what changes, and both sides given equal space." />
            {housing && (
              <dl className="mt-5 grid gap-px overflow-hidden rounded-[3px] bg-ink-950/10 text-sm sm:grid-cols-2">
                <div className="bg-board/60 p-3.5">
                  <dt className="kicker text-ink-600">Who it affects</dt>
                  <dd className="mt-1 line-clamp-3 text-ink-900">{housing.whoAffected}</dd>
                </div>
                <div className="bg-board/60 p-3.5">
                  <dt className="kicker text-ink-600">What changes</dt>
                  <dd className="mt-1 line-clamp-3 text-ink-900">{housing.whatChanges}</dd>
                </div>
              </dl>
            )}
          </li>
          <li className="flex flex-col rounded-[4px] bg-paper p-6 shadow-paper ring-1 ring-ink-950/[0.06]">
            <Step n={3} title="Tear off the next step" text="Start small: read, save, share. Then comment, show up, or write to your representative before the deadline." />
            {housing && <TearTabs className="-mx-6 mt-auto -mb-6 pt-5" tabs={cardTabs(housing, now)} />}
          </li>
          <li className="flex flex-col rounded-[4px] bg-paper p-6 shadow-paper ring-1 ring-ink-950/[0.06]">
            <Step n={4} title="Hear when something moves" text="Deadlines shift and hearings get added. RallyPoint shows the change itself, old value to new." />
            {moved && <ChangeFeed className="mt-5" changes={[moved]} now={now} showTitles={false} />}
          </li>
        </ol>
      </section>

      <section id="agents" aria-labelledby="agents-heading" className="scroll-mt-16 bg-ink-950 text-white">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:px-10">
          <div>
            <p className="kicker text-signal-400">For AI agents · MCP</p>
            <h2 id="agents-heading" className="mt-2 font-display wdth-62 text-display-md font-black uppercase">
              Your agent can watch the board
            </h2>
            <p className="mt-4 max-w-lg text-[1.0625rem] leading-relaxed text-white/75">
              RallyPoint ships as an MCP server and a Claude Code plugin. Ask what Tempe is deciding this week, have an item explained, and get
              told at the start of your next session when a deadline moves. Works in Claude Code, Codex, Cursor and any MCP client.
            </p>
            <Link
              href={mock ? '/demo/agent' : 'https://github.com/snesan821/hackathonrallypoint#connect-your-agent'}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-signal-400 hover:text-signal-300"
            >
              See a real session and every install line
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            <CommandLine command={plugin.command} label={plugin.client} />
            <div className="rounded-[4px] bg-white/[0.04] px-4 py-4 font-mono text-[0.8125rem] leading-6 ring-1 ring-white/10">
              <p className="text-white/55">&gt; What is Tempe deciding in the next two weeks?</p>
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

      <section aria-labelledby="topics-heading" className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 md:py-24 lg:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="kicker text-ink-600">Twelve topics</p>
            <h2 id="topics-heading" className="mt-2 font-display wdth-62 text-display-md font-black uppercase text-ink-950">
              Find what you care about
            </h2>
          </div>
          <p className="max-w-sm text-[0.9375rem] leading-relaxed text-ink-700">Each topic has its own paper color, so you can spot it on the board at a glance.</p>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CIVIC_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.icon]
            return (
              <li key={category.value}>
                <Link
                  href={boardHref('category=' + category.value)}
                  className={cn(
                    'group flex h-full flex-col rounded-[4px] p-4 text-ink-950 shadow-paper ring-1 ring-inset ring-ink-950/10 transition-transform hover:-translate-y-0.5',
                    category.color
                  )}
                >
                  {Icon && <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />}
                  <span className="mt-6 font-display wdth-75 text-xl font-extrabold leading-tight">{category.label}</span>
                  <span className="mt-1 text-[0.8125rem] leading-snug text-ink-950/80">{category.description}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="trust-heading" className="border-t border-ink-950/10 bg-paper">
        <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 md:py-20 lg:px-10">
          <h2 id="trust-heading" className="font-display wdth-62 text-display-md font-black uppercase text-ink-950">
            Built to be trusted
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map(({ icon: Icon, title, text }) => (
              <li key={title} className="border-t-2 border-ink-950 pt-4">
                <Icon aria-hidden="true" className="h-5 w-5 text-ink-950" />
                <h3 className="mt-3 text-base font-bold text-ink-950">{title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-700">{text}</p>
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

function Step({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="flex gap-4">
      <span aria-hidden="true" className="font-display wdth-62 tabular text-5xl font-black leading-[0.8] text-signal-600">
        {n}
      </span>
      <div>
        <h3 className="font-display wdth-75 text-2xl font-extrabold leading-tight text-ink-950">{title}</h3>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-700">{text}</p>
      </div>
    </div>
  )
}
