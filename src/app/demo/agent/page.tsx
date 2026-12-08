import type { Metadata } from 'next'
import { Bot, Sparkles, User } from 'lucide-react'
import { InstallSwitcher } from '@/components/demo/InstallSwitcher'
import { INSTALLS, SESSION_NOTE, TOOLS, TRANSCRIPT } from '@/lib/demo/agent'

export const metadata: Metadata = { title: 'Connect your agent' }

export default function DemoAgentPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      <header className="max-w-2xl">
        <h1 className="font-display wdth-62 text-display-lg font-black uppercase text-ink-950">Your agent can watch the board</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-700">Ask your agent what your city is deciding. No keys, no account.</p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-8">
        <section aria-labelledby="transcript-heading" className="order-first lg:order-last">
          <h2 id="transcript-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
            A recorded session
          </h2>
          <div className="mt-4 overflow-hidden rounded-[4px] bg-ink-950 text-white shadow-lift">
            <div className="flex gap-3 border-b border-white/10 px-5 py-4">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10">
                <User className="h-4 w-4" />
              </span>
              <p className="text-[0.9375rem] leading-relaxed text-white">{TRANSCRIPT.prompt}</p>
            </div>
            <details className="group border-b border-white/10">
              <summary className="flex h-11 cursor-pointer list-none items-center gap-2 px-5 text-sm font-semibold text-white/75 hover:text-white">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal-500" />
                {TRANSCRIPT.calls.length} tool calls
                <span aria-hidden="true" className="ml-auto text-white/55 transition-transform group-open:rotate-90">›</span>
              </summary>
            <ol className="space-y-1.5 px-5 pb-4" aria-label="Tool calls">
              {TRANSCRIPT.calls.map((call) => (
                <li key={call} className="flex items-start gap-2 font-mono text-[0.75rem] leading-5 text-white/70">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" />
                  <span>
                    <span className="text-signal-300">rallypoint</span> · {call}
                  </span>
                </li>
              ))}
            </ol>
            </details>
            <div className="flex gap-3 px-5 py-4">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal-500 text-ink-950">
                <Bot className="h-4 w-4" />
              </span>
              <div className="space-y-3 text-[0.9375rem] leading-relaxed text-white/85">
                {TRANSCRIPT.answer.map((paragraph, index) => (
                  <p key={index} className={index === 0 ? 'font-semibold text-white' : undefined}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-ink-600">{TRANSCRIPT.recorded}</p>

          <h3 className="mt-8 flex items-center gap-2 text-base font-bold text-ink-950">
            <Sparkles aria-hidden="true" className="h-4 w-4 text-signal-600" /> The next session opens with what moved
          </h3>
          <p className="mt-1 text-sm text-ink-600">The plugin checks your watches when a session starts and adds a short note only if something changed.</p>
          <pre className="mt-3 overflow-x-auto rounded-[4px] bg-paper px-4 py-3.5 font-mono text-[0.75rem] leading-6 text-ink-900 shadow-paper ring-1 ring-ink-950/[0.06]">
            {SESSION_NOTE.join('\n')}
          </pre>
        </section>

        <section aria-labelledby="install-heading">
          <h2 id="install-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
            Install in one line
          </h2>
          <div className="mt-4">
            <InstallSwitcher options={INSTALLS} />
          </div>

          <h2 className="mt-10 font-display wdth-75 text-3xl font-extrabold text-ink-950">What it can do</h2>
          <ul className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-[4px] bg-ink-950/10 ring-1 ring-ink-950/10 sm:grid-cols-2">
            {TOOLS.map((tool) => (
              <li key={tool.name} className="bg-paper px-4 py-3.5">
                <code className="font-mono text-[0.8125rem] font-semibold text-signal-700">{tool.name}</code>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{tool.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
