import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight, BadgeCheck, BarChart3, MessagesSquare, ShieldCheck } from 'lucide-react'
import { isMockMode } from '@/lib/demo/mode'

export const metadata: Metadata = { title: 'Community' }

const FEATURES = [
  {
    icon: MessagesSquare,
    title: 'Constructive discussion',
    text: 'Every issue has its own discussion, with threaded comments sorted by kind: questions, support, concerns and evidence.',
  },
  {
    icon: ShieldCheck,
    title: 'Community moderation',
    text: 'AI-assisted and human moderation keeps conversations useful and respectful, under civility guidelines everyone can read.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified information',
    text: 'Organizers and officials verify civic items. AI summaries always link back to the original documents.',
  },
  {
    icon: BarChart3,
    title: 'Community impact',
    text: 'See how your community is taking part: trending topics, participation, and progress toward goals.',
  },
]

export default function CommunityPage() {
  const mock = isMockMode()
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8 md:py-20 lg:px-10">
      <header className="max-w-3xl">
        <p className="kicker text-ink-600">Community</p>
        <h1 className="mt-2 font-display wdth-62 text-display-lg font-black uppercase text-ink-950">Built with the people it serves</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-700">
          RallyPoint started at ASU&rsquo;s Claude Builder Club Hackathon. It is made for residents who want to understand what their city is
          deciding and talk it through with their neighbors.
        </p>
      </header>

      <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="border-t-2 border-ink-950 pt-5">
            <Icon aria-hidden="true" className="h-6 w-6 text-ink-950" />
            <h2 className="mt-3 font-display wdth-75 text-2xl font-extrabold text-ink-950">{title}</h2>
            <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-ink-700">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[4px] bg-signal-500 p-8 md:flex-row md:items-center">
        <div>
          <h2 className="font-display wdth-62 text-4xl font-black uppercase leading-none text-ink-950">Join the conversation</h2>
          <p className="mt-2 text-ink-950/80">
            {mock ? 'Discussion needs the full app. The demo shows the board, issues and your wall.' : 'Sign up to join discussions and follow local issues.'}
          </p>
        </div>
        <Link
          href={mock ? '/demo' : '/sign-up'}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[3px] bg-ink-950 px-6 text-[0.9375rem] font-bold text-white hover:bg-ink-800"
        >
          {mock ? 'Open the demo' : 'Get started'}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
