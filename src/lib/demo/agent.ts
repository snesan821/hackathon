/** Install lines and a recorded agent session, shared by the demo page and the README. */

export const REPO = 'snesan821/hackathonrallypoint'

const SERVER_PATH = 'plugins/rallypoint/server/rallypoint-mcp.mjs'

export const PLUGIN_INSTALL = 'claude plugin install rallypoint --marketplace ' + REPO

export const INSTALLS: Array<{ client: string; tab: string; note: string; command?: string; config?: string }> = [
  {
    client: 'Claude Code plugin',
    tab: 'Claude Code',
    note: 'Adds the MCP server, a skill, the /rallypoint:brief command, and a short note at session start when something you watch has changed. Claude Code 2.1.275 or later.',
    command: PLUGIN_INSTALL,
  },
  {
    client: 'Codex',
    tab: 'Codex',
    note: 'Run it from a clone of the repo. The server is one file with no dependencies to install.',
    command: 'codex mcp add rallypoint -- node "$PWD/' + SERVER_PATH + '"',
  },
  {
    client: 'Cursor and other MCP clients',
    tab: 'Cursor and others',
    note: 'Add this to .cursor/mcp.json, or to your client’s MCP settings, with the full path to your clone.',
    config: JSON.stringify({ mcpServers: { rallypoint: { command: 'node', args: ['/path/to/hackathonrallypoint/' + SERVER_PATH] } } }, null, 2),
  },
]

export const TOOLS = [
  { name: 'upcoming_deadlines', text: 'Everything due in the next N days, soonest first, with the action to take.' },
  { name: 'find_items', text: 'Search by place, topic, words, or how soon it closes.' },
  { name: 'get_item', text: 'One item in full: plain summary, both sides, dates, every way to take part.' },
  { name: 'list_meetings', text: 'Council and board meetings with agendas and how to comment.' },
  { name: 'watch', text: 'Follow places, topics, words or items. Stored locally, shared by every agent.' },
  { name: 'check_updates', text: 'Only what changed since you last asked, as old value → new value.' },
  { name: 'list_watches', text: 'What you are following.' },
  { name: 'unwatch', text: 'Stop following.' },
]

/** Recorded with Claude Code (Sonnet) on December 7, 2026 against the bundled sample data. Trimmed for length. */
export const TRANSCRIPT = {
  recorded: 'Recorded December 7, 2026 in Claude Code with the plugin. Sample data; trimmed for length.',
  prompt: 'What is Tempe deciding in the next two weeks, and what should I do first? Then keep an eye on Tempe housing for me.',
  calls: [
    'upcoming_deadlines { place: "Tempe", days: 14 }',
    'find_items { place: "Tempe", category: "HOUSING" }',
    'get_item { slug: "tempe-apache-housing" }',
    'list_meetings { place: "Tempe", days_ahead: 14 }',
    'watch { label: "Tempe housing", places: ["Tempe"], categories: ["HOUSING"] }',
  ],
  answer: [
    'First, decide whether you want to comment on the Apache Blvd apartments. Written comments are due Monday, Dec 14 at 5 PM Arizona time, 7 days from now.',
    'This is RallyPoint’s fictional sample data, so check the official Tempe meetings page before you act on any of it.',
    'The City Council is deciding whether to raise the height limit on three lots from 3 to 6 stories, allowing about 420 apartments. About 63 would rent below market for 30 years. For: more homes where people can get to work and class without a car. Against: limited parking may spill into nearby neighborhoods.',
    'Now watching Tempe housing. Two changes from the last 7 days: comment deadline Wed, Dec 9, 5 PM → Mon, Dec 14, 5 PM; public hearing added for Wed, Dec 16, 6 PM.',
    'Next step: send your comment by Mon, Dec 14, 5 PM. If you tell me your view and how this affects you, I can draft it for you to send.',
  ],
}

export const SESSION_NOTE = [
  'RallyPoint: 1 new change on watched local items (sample data).',
  '',
  'Phoenix (w_3f9c21ab)',
  '- Document posted · Later evening buses on three routes · Staff report: Ridership estimates and cost by route.',
]
