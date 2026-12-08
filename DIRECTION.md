# RallyPoint: direction for the December 2026 polish

RallyPoint started as a hackathon web app that turns local government items into plain-language cards with an "action ladder". This round does two things on one branch:

1. **Fold RallyPoint into anyone's AI agent.** A local MCP server, a Claude Code plugin and setup lines for Codex, Cursor and VS Code let an agent look up, explain and *watch* Tempe, Phoenix and Maricopa County items, then report what changed.
2. **Raise the web app to product grade.** A new visual system, a real multi-screen demo, proper empty, loading and error states, phone layouts, accessibility and performance.

Everything runs on bundled sample data with no keys. The sample items are fictional and say so wherever they appear.

## Part 1: the agent plugin

### What the agent gets

| Kind | Name | What it does |
| --- | --- | --- |
| Tool | `find_items` | Search open items by place, category, text, or "closes within N days". |
| Tool | `get_item` | One item in full: plain summary, who is affected, arguments for and against, dates, every way to take part, change history. |
| Tool | `upcoming_deadlines` | Everything that closes or meets in the next N days, soonest first, with the concrete action. |
| Tool | `list_meetings` | Upcoming council, board and hearing meetings with their agenda items and how to attend or comment. |
| Tool | `watch` | Save a watch (places, categories, keywords or item slugs). Returns a watch id and what changed recently. |
| Tool | `check_updates` | What changed since the last check for one or all watches, as old value to new value. Advances the cursor. |
| Tool | `list_watches`, `unwatch` | Manage saved watches. |
| Resource | `rallypoint://items/{slug}` | An item as Markdown, for attaching to context. |
| Resource | `rallypoint://digest/{place}` | This week's digest for a place. |
| Prompt | `weekly_brief` | "Brief me on {place} this week": deadlines first, then meetings, then changes, each with its next action. |

All tools are read-only except `watch`, `unwatch` and `check_updates`, which only touch the local watch file. Tool annotations say so.

### Update flow

1. The agent calls `watch` with what the person cares about. The watch is stored in `$RALLYPOINT_HOME/watches.json` (default `~/.rallypoint`; inside a Claude Code plugin, the plugin data folder).
2. Later, `check_updates` returns only the changes since that watch's cursor, each as a before/after pair (deadline moved, hearing added, text amended, status changed, new item).
3. The Claude Code plugin adds a session-start hook that runs `rallypoint-mcp check --peek`, so a new session opens with "2 watched items changed" when something moved. Peek never advances the cursor; the agent does that when it reports the change.

### Install surfaces

- **Claude Code plugin** (MCP server, skill, `/rallypoint:brief` command, session hook): `claude plugin install rallypoint --marketplace snesan821/hackathonrallypoint` (older Claude Code: `claude plugin marketplace add snesan821/hackathonrallypoint`, then `claude plugin install rallypoint@rallypoint`).
- **Any MCP client** after a clone: `node plugins/rallypoint/server/rallypoint-mcp.mjs`. One-line adds for Claude Code (`claude mcp add`), Codex (`codex mcp add`), Cursor and VS Code JSON.
- **Opening this repo** in Claude Code picks up the project `.mcp.json` automatically.
- The server is one bundled file with no runtime dependencies, built from `mcp/src` with esbuild. CI rebuilds it and fails if the committed bundle is stale.
- An npm package (`npx -y rallypoint-mcp`) is ready to publish from `plugins/rallypoint/server` but is **not** published; that needs an owner decision.

### Data source

`src/data/civic.ts` is the single source of truth for both the web demo and the MCP server. Dates are relative to today in Arizona time (no daylight saving), so the demo never goes stale. A live adapter for official agenda feeds is the next step and stays out of this round.

## Part 2: the web app

### What changes and why

- **One coherent visual system** instead of default orange on slate: tokens for ink, paper, a signal orange for action, and twelve "paper stock" colors, one per category, always with dark ink text for contrast.
- **Type with a voice**: Archivo at condensed widths for headlines, Public Sans (the US government's open typeface) for reading.
- **A real demo** in mock mode: landing page, Discover with search and filters, an issue page with summary and action ladder, "Your wall" (impact), and "Connect your agent". The old demo was one page of three cards.
- **Honest copy**: the old landing page claimed "2,400+ students engaged" and similar numbers. Those were placeholders, so they go; the page states what the product does instead.
- **Fixes**: category icons printed as words ("Home Housing"); white text on yellow and green badges failed contrast; icon-only buttons had no labels; tabs and accordions had no ARIA state; the support bar printed its percentage twice.
- **States**: empty filter results, loading skeletons in the new style, a friendlier 404 and error page.
- **Motion with a job**: cards rise in on load, the support meter fills once, and completing a step "tears off" its tab. All of it turns off under reduced motion.
- **Phone first**: bottom tab bar, sticky primary action on the issue page, 44 px touch targets.

### Design contract

- **THESIS**: The campus community board, made precise. Every item is a flyer; every way to take part is a tear-off tab you can take with you. It refuses the category default of a blue government portal or a grey SaaS dashboard with one orange button.
- **OWN-WORLD**: Ink near-black rail and headings, cool paper-grey board, white paper cards with a band of copier-paper stock color per category (goldenrod housing, sky transit, green environment, and so on), signal orange only for the primary action. Condensed heavy Archivo headlines, Public Sans body, tabular figures. Square-ish 4 px corners, hairline dashed perforations.
- **STORY**: A resident sees what is on the board near them this week, opens one flyer, understands it in a minute, and tears off the next step before the deadline. Their agent can watch the same board and tell them when something moves.
- **FIRST VIEWPORT**: Landing: ink field, headline left in condensed caps at about 96 px, primary action "Open the demo" below it, three flyer cards pinned at slight angles on the right with one tab torn. Discover: ink rail left, title and counts top, filters under it, a two-column grid of flyer cards, and a right column for "What changed" (old value struck, new value set) and the next meetings.
- **FORM**: Grounded candidate 7 of 7 (community board flyers), assigned by the roll. seed:a30c950c18312ba8. Raises taken from challengers: split-flap board (show a change as the change itself, old to new); vertical feed (one primary action always under the thumb on phones); monochrome product canon (each landing claim paired with real UI); centre-rail setting (every rule and perforation drawn crisp at one pixel).
- **FINISH**: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Unchanged

What the app does in full mode, the routes, the API, the data model and the team credits. No keys, no deploys, no license change.
