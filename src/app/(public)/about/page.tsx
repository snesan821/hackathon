import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { boardHref, isMockMode } from '@/lib/demo/mode'

export const metadata: Metadata = { title: 'How it works' }

const STEPS = [
  {
    title: 'Discover local issues',
    text: 'Browse what is open in your neighborhood, from housing rules to school board decisions. Filter by topic, place, or how soon it closes.',
    tab: 'Find it',
  },
  {
    title: 'Understand what matters',
    text: 'Plain-language summaries break long policy documents down: who is affected, what changes, and why it matters, with links to the original sources. AI-written summaries are always labeled.',
    tab: 'Read it',
  },
  {
    title: 'Take part, one step at a time',
    text: 'The action ladder starts small and builds up: save an issue, show support, share it, comment, RSVP to a hearing, or contact your representative.',
    tab: 'Do it',
  },
  {
    title: 'Track your impact',
    text: 'See your history of taking part, follow the issues you care about, and hear when a deadline moves or a hearing is added.',
    tab: 'Follow it',
  },
]

export default function AboutPage() {
  const mock = isMockMode()
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8 md:py-20 lg:px-10">
      <header className="max-w-3xl">
        <p className="kicker text-ink-600">How it works</p>
        <h1 className="mt-2 font-display wdth-62 text-display-lg font-black uppercase text-ink-950">Four steps from flyer to follow-through</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-700">
          RallyPoint makes local government easier to take part in, especially for first-time voters and people new to civic life in Tempe, Phoenix
          and Maricopa County.
        </p>
      </header>

      <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex flex-col overflow-hidden rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]">
            <div className="flex flex-1 gap-5 p-6">
              <span aria-hidden="true" className="font-display wdth-62 tabular text-6xl font-black leading-[0.8] text-signal-600">
                {index + 1}
              </span>
              <div>
                <h2 className="font-display wdth-75 text-2xl font-extrabold leading-tight text-ink-950">{step.title}</h2>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-700">{step.text}</p>
              </div>
            </div>
            <div aria-hidden="true" className="perforation text-ink-300" />
            <p className="kicker px-6 py-3 text-ink-600">Step {index + 1} · {step.tab}</p>
          </li>
        ))}
      </ol>

      <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[4px] bg-ink-950 p-8 text-white md:flex-row md:items-center">
        <div>
          <h2 className="font-display wdth-62 text-4xl font-black uppercase leading-none">{mock ? 'See it with sample data' : 'Ready to get started?'}</h2>
          <p className="mt-2 text-white/70">{mock ? 'No account needed. Every item on the demo board is fictional.' : 'Create an account and set your neighborhood.'}</p>
        </div>
        <Link
          href={mock ? boardHref() : '/sign-up'}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[3px] bg-signal-500 px-6 text-[0.9375rem] font-bold text-ink-950 hover:bg-signal-400"
        >
          {mock ? 'Open the demo' : 'Join RallyPoint'}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
