# RallyPoint

**Local government, in plain words, for you and your agent.**

![RallyPoint: the board on desktop and an issue on a phone, with the one-line plugin install](docs/rallypoint-hero.png)

RallyPoint shows what Tempe, Phoenix and Maricopa County are deciding, in plain words, with the next step you can take before it closes. The same data is an MCP server and a Claude Code plugin, so your agent can find items, explain them and watch them for changes.

Built at ASU's Claude Builder Club Hackathon in March 2026. Everything below runs on bundled sample data: no keys, no accounts. The sample items are fictional and say so.

## Give your agent a city hall

```bash
claude plugin install rallypoint --marketplace snesan821/hackathonrallypoint
```

That adds the MCP server, a skill, the `/rallypoint:brief` command, and a one-line note at session start when something you watch has changed. On older Claude Code, add the marketplace first: `claude plugin marketplace add snesan821/hackathonrallypoint`, then `claude plugin install rallypoint@rallypoint`.

The server is one file with no dependencies (Node 20 or newer), so other clients can run it from a clone:

```bash
# Codex, from the repo root
codex mcp add rallypoint -- node "$PWD/plugins/rallypoint/server/rallypoint-mcp.mjs"
```

```json
// Cursor (.cursor/mcp.json) and other MCP clients
{ "mcpServers": { "rallypoint": { "command": "node", "args": ["/path/to/hackathonrallypoint/plugins/rallypoint/server/rallypoint-mcp.mjs"] } } }
```

| Tool | What it does |
| --- | --- |
| `upcoming_deadlines` | Everything due in the next N days, soonest first, with the action to take. |
| `find_items` | Search by place, topic, words, or how soon it closes. |
| `get_item` | One item in full: plain summary, both sides, dates, every way to take part. |
| `list_meetings` | Council and board meetings with agendas and how to comment. |
| `watch` | Follow places, topics, words or items. Stored locally, shared by every agent. |
| `check_updates` | Only what changed since you last asked, as old value → new value. |
| `list_watches` | What you are following. |
| `unwatch` | Stop following. |

Watches are stored on your machine: `~/.rallypoint/watches.json`, or the plugin data folder inside Claude Code (set `RALLYPOINT_HOME` to choose). Every tool is read-only except `watch`, `unwatch` and `check_updates`, which only touch that file.

### A recorded session

Claude Code with the plugin, December 7, 2026, sample data, trimmed.

> **You:** What is Tempe deciding in the next two weeks, and what should I do first? Then keep an eye on Tempe housing for me.
>
> *Tool calls: `upcoming_deadlines`, `find_items`, `get_item`, `list_meetings`, `watch`*
>
> First, decide whether you want to comment on the Apache Blvd apartments. Written comments are due Monday, Dec 14 at 5 PM Arizona time, 7 days from now.
>
> This is RallyPoint’s fictional sample data, so check the official Tempe meetings page before you act on any of it.
>
> The City Council is deciding whether to raise the height limit on three lots from 3 to 6 stories, allowing about 420 apartments. About 63 would rent below market for 30 years. […]
>
> Now watching Tempe housing. Two changes from the last 7 days: comment deadline Wed, Dec 9, 5 PM → Mon, Dec 14, 5 PM; public hearing added for Wed, Dec 16, 6 PM.

The next session starts with what moved:

```text
RallyPoint: 1 new change on watched local items (sample data).

Phoenix (w_3f9c21ab)
- Document posted · Later evening buses on three routes · Staff report: Ridership estimates and cost by route.
```

## Run the web app in one command

Use Node 22.

```bash
git clone https://github.com/snesan821/hackathonrallypoint && cd hackathonrallypoint && corepack pnpm install --frozen-lockfile && corepack pnpm run dev:mock
```

Open http://127.0.0.1:3000. Sample mode serves the landing, about and community pages, the board at `/demo`, each item, your wall and the agent page. Everything else redirects to the board.

![Opening the demo, filtering to Tempe, tearing off two steps on an issue and seeing them pinned to the wall](docs/rallypoint-flow.gif)

| Board | Your wall | For agents |
| --- | --- | --- |
| ![The board: filters by place and topic, flyers sorted by deadline, and a rail of recent changes](docs/screens/board-desktop.png) | ![Your wall: torn-off steps, what is coming up, and topics you show up for](docs/screens/wall-desktop.png) | ![The agent page: tools, a recorded session and install lines](docs/screens/agent-desktop.png) |

| Board on a phone | An issue on a phone | Nothing found |
| --- | --- | --- |
| ![The board on a phone](docs/screens/board-phone.png) | ![An issue on a phone with days left to comment](docs/screens/issue-phone.png) | ![The empty search state on a phone](docs/screens/empty-phone.png) |

## How it works

Every item is a flyer on a community board: who decides it, what changes, who it affects, and the ways to take part as tear-off tabs, smallest step first. Tearing one off pins it to your wall. The design rules are in [DESIGN.md](DESIGN.md); the plan for this round is in [DIRECTION.md](DIRECTION.md).

The full app uses location and interests to personalize an issue feed. Residents can read plain-language summaries, save and discuss issues, take action, and review participation history. PostgreSQL stores issues and activity. Redis caches reads.

For the full app, copy [.env.example](.env.example) to `.env`. Configure PostgreSQL, Redis, and Clerk. Use `corepack pnpm run prisma:push` on a local database, then run `corepack pnpm run dev`. AI summaries and moderation use an Anthropic key.

The optional TinyFish seed script resets the configured database. With `TINYFISH_API_KEY` blank, the script uses bundled civic data.

## Checks

```bash
corepack pnpm run type-check
corepack pnpm run lint
corepack pnpm run test
RALLYPOINT_MOCK_MODE=true corepack pnpm run build
```

## Stack

TypeScript, Next.js, React, Tailwind CSS, Prisma, PostgreSQL, Redis, Clerk, the Anthropic SDK, and the Model Context Protocol.

## Team

- Sri Nesan (git author `snesan821`)
- George J.
- Allan Binu
- Kaustav Kalra

part of Drumlin Commons · installs and custom builds: [drumlinlabs.si](https://drumlinlabs.si/?ref=gh-rallypoint)
