import type { Metadata } from 'next'
import { Bot, Sparkles, User } from 'lucide-react'
import { CommandLine } from '@/components/demo/CommandLine'
import { INSTALLS, SESSION_NOTE, TOOLS, TRANSCRIPT } from '@/lib/demo/agent'

export const metadata: Metadata = { title: 'Connect your agent' }

const CONFIG_JSON = JSON.stringify(
  { mcpServers: { rallypoint: { command: 'node', args: ['/path/to/hackathonrallypoint/plugins/rallypoint/server/rallypoint-mcp.mjs'] } } },
  null,
  2
)

export default function DemoAgentPage() {
  const [primary, ...others] = INSTALLS
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      <header className="max-w-2xl">
        <p className="kicker text-ink-600">MCP server · Claude Code plugin · Codex · Cursor</p>
        <h1 className="mt-2 font-display wdth-62 text-display-lg font-black uppercase text-ink-950">Your agent can watch the board</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-700">
          RallyPoint runs as a local MCP server. Ask your agent what your city is deciding, have it explain an item in plain words, and let it
          tell you when a deadline moves. No keys, no account, one file.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section aria-labelledby="install-heading" className="space-y-4">
          <h2 id="install-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
            Install in one line
          </h2>
          <CommandLine command={primary.command} label={primary.client} />
          <p className="text-sm text-ink-600">{primary.note}</p>
          <div className="space-y-3 pt-2">
            {others.map((install) => (
              <div key={install.client}>
                <CommandLine command={install.command} label={install.client} />
                <p className="mt-1.5 text-sm text-ink-600">{install.note}</p>
              </div>
            ))}
          </div>
          <details className="group rounded-[4px] bg-paper shadow-paper ring-1 ring-ink-950/[0.06]">
            <summary className="flex h-12 cursor-pointer list-none items-center justify-between px-4 text-sm font-semibold text-ink-950">
              Cursor, VS Code and other MCP clients
              <span aria-hidden="true" className="text-ink-500 transition-transform group-open:rotate-45">+</span>
            </summary>
            <pre className="overflow-x-auto border-t border-ink-950/10 px-4 py-3.5 font-mono text-[0.8125rem] leading-6 text-ink-900">{CONFIG_JSON}</pre>
          </details>

          <h2 className="pt-6 font-display wdth-75 text-3xl font-extrabold text-ink-950">What it can do</h2>
          <ul className="grid gap-px overflow-hidden rounded-[4px] bg-ink-950/10 ring-1 ring-ink-950/10 sm:grid-cols-2">
            {TOOLS.map((tool) => (
              <li key={tool.name} className="bg-paper px-4 py-3.5">
                <code className="font-mono text-[0.8125rem] font-semibold text-signal-700">{tool.name}</code>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{tool.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="transcript-heading">
          <h2 id="transcript-heading" className="font-display wdth-75 text-3xl font-extrabold text-ink-950">
            A real session
          </h2>
          <p className="mt-1.5 text-sm text-ink-600">{TRANSCRIPT.recorded}</p>
          <div className="mt-4 overflow-hidden rounded-[4px] bg-ink-950 text-white shadow-lift">
            <div className="flex gap-3 border-b border-white/10 px-5 py-4">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10">
                <User className="h-4 w-4" />
              </span>
              <p className="text-[0.9375rem] leading-relaxed text-white">{TRANSCRIPT.prompt}</p>
            </div>
            <ol className="space-y-1.5 border-b border-white/10 px-5 py-4" aria-label="Tool calls">
              {TRANSCRIPT.calls.map((call) => (
                <li key={call} className="flex items-start gap-2 font-mono text-[0.75rem] leading-5 text-white/70">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" />
                  <span>
                    <span className="text-signal-300">rallypoint</span> · {call}
                  </span>
                </li>
              ))}
            </ol>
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

          <h3 className="mt-8 flex items-center gap-2 text-base font-bold text-ink-950">
            <Sparkles aria-hidden="true" className="h-4 w-4 text-signal-600" /> The next session opens with what moved
          </h3>
          <p className="mt-1 text-sm text-ink-600">The plugin checks your watches when a session starts and adds a short note only if something changed.</p>
          <pre className="mt-3 overflow-x-auto rounded-[4px] bg-paper px-4 py-3.5 font-mono text-[0.75rem] leading-6 text-ink-900 shadow-paper ring-1 ring-ink-950/[0.06]">
            {SESSION_NOTE.join('\n')}
          </pre>
        </section>
      </div>
    </div>
  )
}
