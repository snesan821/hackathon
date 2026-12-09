import { McpServer, ResourceTemplate } from '@modelcontextprotocol/server'
import { z } from 'zod'
import {
  CATEGORY_KEYS,
  DATA_SOURCE_LABEL,
  PLACES,
  daysUntil,
  findItems,
  formatDaysLeft,
  formatWhen,
  getDataset,
  getItem,
  listMeetings,
  matchPlace,
  nextAction,
  upcomingDeadlines,
} from '../../src/data/civic'
import { FOOTER, changeLine, digestMarkdown, itemLine, itemMarkdown, meetingLine } from './render'
import { checkWatches, createWatch, loadWatches, removeWatch, rallypointHome } from './watches'

export const SERVER_VERSION = '0.2.0'

/** Tests and demos can pin the clock with RALLYPOINT_NOW (an ISO timestamp). */
export function clock(): Date {
  const pinned = process.env.RALLYPOINT_NOW
  const date = pinned ? new Date(pinned) : new Date()
  return Number.isNaN(date.getTime()) ? new Date() : date
}

const placeList = PLACES.join(', ')
const categoryList = CATEGORY_KEYS.join(', ')
const text = (value: string) => ({ type: 'text' as const, text: value })
const slugOf = (place: string) => place.toLowerCase().replace(/\s+/g, '-')

const itemSummary = z.object({
  slug: z.string(),
  title: z.string(),
  place: z.string(),
  body: z.string(),
  categories: z.array(z.string()),
  status: z.string(),
  summary: z.string(),
  nextAction: z.string().nullable(),
  nextActionDue: z.string().nullable(),
  daysLeft: z.number().nullable(),
  supporters: z.number(),
})

const changeShape = z.object({
  id: z.string(),
  slug: z.string(),
  at: z.string(),
  kind: z.string(),
  field: z.string().nullable(),
  from: z.string().nullable(),
  to: z.string().nullable(),
  note: z.string(),
})

export function createServer(): McpServer {
  const server = new McpServer(
    { name: 'rallypoint', title: 'RallyPoint', version: SERVER_VERSION },
    {
      instructions:
        'RallyPoint lists what local government is deciding in Tempe, Phoenix and Maricopa County, Arizona, and every way to take part. ' +
        'Start with upcoming_deadlines or find_items, open one with get_item, and use watch plus check_updates to follow items over time. ' +
        'The bundled data is fictional sample data: say so when you present it. Stay nonpartisan, give arguments for and against equal weight, ' +
        'and always end with the next concrete action and its deadline in Arizona time.',
    }
  )

  server.registerTool(
    'find_items',
    {
      title: 'Find local items',
      description:
        'Search open local-government items (ordinances, hearings, votes, budget requests). Filter by place (' + placeList + '), ' +
        'category (' + categoryList + '), free text, or how soon the next deadline is. Results are sorted by the soonest next action.',
      inputSchema: z.object({
        place: z.string().optional().describe('Tempe, Phoenix or Maricopa County'),
        category: z.string().optional().describe('A category such as HOUSING, TRANSIT or ENVIRONMENT'),
        query: z.string().optional().describe('Words to match in the title or summary'),
        closes_within_days: z.number().int().min(0).max(90).optional().describe('Only items whose next action is due within this many days'),
        limit: z.number().int().min(1).max(50).optional(),
      }),
      outputSchema: z.object({ source: z.string(), count: z.number(), items: z.array(itemSummary) }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ place, category, query, closes_within_days, limit }) => {
      const now = clock()
      const items = findItems({ place, category, query, closesWithinDays: closes_within_days }, now).slice(0, limit ?? 20)
      const structured = {
        source: DATA_SOURCE_LABEL,
        count: items.length,
        items: items.map((item) => {
          const next = nextAction(item, now)
          return {
            slug: item.slug,
            title: item.title,
            place: item.place,
            body: item.body,
            categories: item.categories,
            status: item.status,
            summary: item.summary,
            nextAction: next?.label ?? null,
            nextActionDue: next?.due ?? null,
            daysLeft: next?.due ? daysUntil(next.due, now) : null,
            supporters: item.support.current,
          }
        }),
      }
      const body = items.length
        ? items.map((item) => itemLine(item, now)).join('\n')
        : 'No items match. Try a wider filter, or list everything with no arguments.'
      return { content: [text(body + '\n\n' + FOOTER)], structuredContent: structured }
    }
  )

  server.registerTool(
    'get_item',
    {
      title: 'Get one item',
      description:
        'Everything about one item: plain-language summary, who is affected, what changes, arguments for and against, key dates, ' +
        'every way to take part with deadlines, and its change history. Use the slug from find_items.',
      inputSchema: z.object({ slug: z.string().describe('Item slug, e.g. tempe-apache-housing') }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ slug }) => {
      const now = clock()
      const item = getItem(slug, now)
      if (!item) {
        const known = getDataset(now).items.map((entry) => entry.slug).join(', ')
        return { content: [text('No item with slug "' + slug + '". Known slugs: ' + known)], isError: true }
      }
      const history = getDataset(now)
        .changes.filter((change) => change.slug === slug && new Date(change.at).getTime() <= now.getTime())
        .map((change) => changeLine(change, now))
      const markdown = itemMarkdown(item, now) + (history.length ? '\n\n## Change history\n' + history.join('\n') : '')
      return { content: [text(markdown)] }
    }
  )

  server.registerTool(
    'upcoming_deadlines',
    {
      title: 'Upcoming deadlines',
      description: 'Every comment deadline, hearing, vote and meeting in the next N days (default 14), soonest first, each with the concrete action to take.',
      inputSchema: z.object({
        place: z.string().optional().describe('Tempe, Phoenix or Maricopa County'),
        days: z.number().int().min(1).max(60).optional(),
      }),
      outputSchema: z.object({
        source: z.string(),
        deadlines: z.array(
          z.object({ slug: z.string(), title: z.string(), place: z.string(), action: z.string(), detail: z.string(), due: z.string(), daysLeft: z.number() })
        ),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ place, days }) => {
      const now = clock()
      const deadlines = upcomingDeadlines({ place, days }, now)
      const lines = deadlines.map(
        (entry) =>
          '- **' + formatWhen(entry.action.due as string) + '** (' + formatDaysLeft(entry.daysLeft) + ') · ' + entry.action.label + ' · ' + entry.title + ' (' + entry.place + ') `' + entry.slug + '`'
      )
      return {
        content: [text((lines.length ? lines.join('\n') : 'Nothing is due in that window.') + '\n\n' + FOOTER)],
        structuredContent: {
          source: DATA_SOURCE_LABEL,
          deadlines: deadlines.map((entry) => ({
            slug: entry.slug,
            title: entry.title,
            place: entry.place,
            action: entry.action.label,
            detail: entry.action.detail,
            due: entry.action.due as string,
            daysLeft: entry.daysLeft,
          })),
        },
      }
    }
  )

  server.registerTool(
    'list_meetings',
    {
      title: 'List meetings',
      description: 'Upcoming council, board and hearing meetings with their agenda items, where they are, and how to attend or comment.',
      inputSchema: z.object({
        place: z.string().optional().describe('Tempe, Phoenix or Maricopa County'),
        days_ahead: z.number().int().min(1).max(90).optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ place, days_ahead }) => {
      const meetings = listMeetings({ place, daysAhead: days_ahead }, clock())
      return { content: [text((meetings.length ? meetings.map(meetingLine).join('\n') : 'No meetings in that window.') + '\n\n' + FOOTER)] }
    }
  )

  server.registerTool(
    'watch',
    {
      title: 'Watch items',
      description:
        'Save a watch on places, categories, keywords or specific item slugs. Returns a watch id and what matched in the last few days. ' +
        'Later, call check_updates to hear only what changed since. Watches are stored on this machine and shared by every agent that runs RallyPoint.',
      inputSchema: z.object({
        label: z.string().optional().describe('A short name, e.g. "Tempe housing"'),
        places: z.array(z.string()).optional(),
        categories: z.array(z.string()).optional(),
        keywords: z.array(z.string()).optional(),
        slugs: z.array(z.string()).optional(),
        lookback_days: z.number().int().min(0).max(30).optional().describe('How far back the first report reaches (default 7)'),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ label, places, categories, keywords, slugs, lookback_days }) => {
      const now = clock()
      const unknownPlace = (places ?? []).find((place) => !matchPlace(place))
      if (unknownPlace) return { content: [text('Unknown place "' + unknownPlace + '". Use one of: ' + placeList)], isError: true }
      const { watch, recent } = createWatch({ label, places, categories, keywords, slugs, lookbackDays: lookback_days }, now)
      const body = [
        'Watching **' + watch.label + '** (id `' + watch.id + '`).',
        recent.length ? '\nChanged in the last ' + (lookback_days ?? 7) + ' days:\n' + recent.map((change) => changeLine(change, now)).join('\n') : '\nNothing changed recently.',
        '\nCall check_updates later to hear only what is new.',
        '\n' + FOOTER,
      ].join('\n')
      return { content: [text(body)] }
    }
  )

  server.registerTool(
    'check_updates',
    {
      title: 'Check watched items for updates',
      description:
        'What changed since the last check, for one watch or all of them: new items, moved deadlines, added hearings, amended text, status changes. ' +
        'Each change shows old value → new value. Marks the changes as seen unless peek is true.',
      inputSchema: z.object({
        watch_id: z.string().optional(),
        peek: z.boolean().optional().describe('Look without marking changes as seen'),
      }),
      outputSchema: z.object({
        source: z.string(),
        watches: z.array(z.object({ id: z.string(), label: z.string(), changes: z.array(changeShape) })),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ watch_id, peek }) => {
      const now = clock()
      const updates = checkWatches({ watchId: watch_id, peek }, now)
      if (!updates.length) {
        return {
          content: [text(watch_id ? 'No watch with id "' + watch_id + '".' : 'No watches yet. Create one with the watch tool.')],
          structuredContent: { source: DATA_SOURCE_LABEL, watches: [] },
        }
      }
      const sections = updates.map((update) =>
        '### ' + update.watch.label + ' (`' + update.watch.id + '`)\n' +
        (update.changes.length ? update.changes.map((change) => changeLine(change, now)).join('\n') : 'No changes since the last check.')
      )
      return {
        content: [text(sections.join('\n\n') + '\n\n' + FOOTER)],
        structuredContent: {
          source: DATA_SOURCE_LABEL,
          watches: updates.map((update) => ({ id: update.watch.id, label: update.watch.label, changes: update.changes })),
        },
      }
    }
  )

  server.registerTool(
    'list_watches',
    {
      title: 'List watches',
      description: 'The saved watches on this machine, with when each was last checked.',
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => {
      const watches = loadWatches()
      const body = watches.length
        ? watches.map((watch) => '- **' + watch.label + '** `' + watch.id + '`, last checked ' + formatWhen(watch.lastCheckedAt)).join('\n')
        : 'No watches yet.'
      return { content: [text(body + '\n\nStored in ' + rallypointHome())] }
    }
  )

  server.registerTool(
    'unwatch',
    {
      title: 'Remove a watch',
      description: 'Delete a saved watch by id.',
      inputSchema: z.object({ watch_id: z.string() }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ watch_id }) => {
      const removed = removeWatch(watch_id)
      return { content: [text(removed ? 'Removed watch ' + watch_id + '.' : 'No watch with id "' + watch_id + '".')], isError: !removed }
    }
  )

  server.registerResource(
    'item',
    new ResourceTemplate('rallypoint://items/{slug}', {
      list: async () => ({
        resources: getDataset(clock()).items.map((item) => ({
          uri: 'rallypoint://items/' + item.slug,
          name: item.slug,
          title: item.title,
          mimeType: 'text/markdown',
        })),
      }),
    }),
    { title: 'Local item', description: 'One local-government item as Markdown.', mimeType: 'text/markdown' },
    async (uri, variables) => {
      const now = clock()
      const slug = String(variables.slug)
      const item = getItem(slug, now)
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: item ? itemMarkdown(item, now) : 'Unknown item ' + slug }] }
    }
  )

  server.registerResource(
    'digest',
    new ResourceTemplate('rallypoint://digest/{place}', {
      list: async () => ({
        resources: PLACES.map((place) => ({
          uri: 'rallypoint://digest/' + slugOf(place),
          name: 'digest-' + slugOf(place),
          title: place + ': the next two weeks',
          mimeType: 'text/markdown',
        })),
      }),
    }),
    { title: 'Two-week digest', description: 'Deadlines and meetings for one place over the next two weeks.', mimeType: 'text/markdown' },
    async (uri, variables) => {
      const place = matchPlace(String(variables.place).replace(/-/g, ' '))
      const body = place ? digestMarkdown(place, clock()) : 'Unknown place. Use one of: ' + placeList
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: body }] }
    }
  )

  server.registerPrompt(
    'weekly_brief',
    {
      title: 'Weekly civic brief',
      description: 'Brief me on what my local government is deciding this week and what I can do about it.',
      argsSchema: z.object({ place: z.string().describe('Tempe, Phoenix or Maricopa County') }),
    },
    ({ place }) => ({
      messages: [
        {
          role: 'user' as const,
          content: text(
            'Brief me on ' + place + ' local government for the next 7 days. Use the RallyPoint tools: upcoming_deadlines and list_meetings for ' + place +
              ', then get_item for anything that closes within 5 days. Lead with deadlines, then meetings, then anything that changed. ' +
              'For each item give one plain sentence on what it does, one argument for and one against, and the next action with its date in Arizona time. ' +
              'Say that the data is sample data. Keep it under 250 words.'
          ),
        },
      ],
    })
  )

  return server
}
