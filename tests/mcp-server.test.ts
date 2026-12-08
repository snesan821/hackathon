import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'

const SERVER = join(process.cwd(), 'plugins/rallypoint/server/rallypoint-mcp.mjs')
const home = mkdtempSync(join(tmpdir(), 'rallypoint-test-'))
const AFTERNOON = '2026-12-09T15:00:00-07:00'
const EVENING = '2026-12-09T20:00:00-07:00'

async function connect(now: string) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [SERVER],
    env: { ...process.env, RALLYPOINT_HOME: home, RALLYPOINT_NOW: now } as Record<string, string>,
    stderr: 'pipe',
  })
  const client = new Client({ name: 'rallypoint-test', version: '1.0.0' })
  await client.connect(transport)
  return client
}

const textOf = (result: { content?: unknown }) =>
  ((result.content ?? []) as Array<{ type: string; text?: string }>).map((part) => part.text ?? '').join('\n')

test.after(() => rmSync(home, { recursive: true, force: true }))

test('the bundled server lists its tools, resources and prompts', async () => {
  const client = await connect(AFTERNOON)
  try {
    const tools = (await client.listTools()).tools.map((tool) => tool.name).sort()
    assert.deepEqual(tools, ['check_updates', 'find_items', 'get_item', 'list_meetings', 'list_watches', 'unwatch', 'upcoming_deadlines', 'watch'])
    const findItems = (await client.listTools()).tools.find((tool) => tool.name === 'find_items')
    assert.equal(findItems?.annotations?.readOnlyHint, true)

    const resources = (await client.listResources()).resources.map((resource) => resource.uri)
    assert.ok(resources.includes('rallypoint://items/tempe-apache-housing'))
    assert.ok(resources.includes('rallypoint://digest/maricopa-county'))

    const prompts = (await client.listPrompts()).prompts.map((prompt) => prompt.name)
    assert.deepEqual(prompts, ['weekly_brief'])
    const prompt = await client.getPrompt({ name: 'weekly_brief', arguments: { place: 'Tempe' } })
    assert.match(JSON.stringify(prompt.messages), /upcoming_deadlines/)
  } finally {
    await client.close()
  }
})

test('read tools answer with sample data and structured results', async () => {
  const client = await connect(AFTERNOON)
  try {
    const found = await client.callTool({ name: 'find_items', arguments: { place: 'Phoenix' } })
    const structured = found.structuredContent as { count: number; items: Array<{ place: string }>; source: string }
    assert.ok(structured.count >= 3)
    assert.ok(structured.items.every((item) => item.place === 'Phoenix'))
    assert.match(structured.source, /sample data/)

    const item = await client.callTool({ name: 'get_item', arguments: { slug: 'tempe-apache-housing' } })
    const markdown = textOf(item)
    assert.match(markdown, /Arguments against/)
    assert.match(markdown, /Change history/)
    assert.match(markdown, /→/)

    const missing = await client.callTool({ name: 'get_item', arguments: { slug: 'nope' } })
    assert.equal(missing.isError, true)

    const deadlines = await client.callTool({ name: 'upcoming_deadlines', arguments: { days: 7 } })
    const due = (deadlines.structuredContent as { deadlines: Array<{ due: string; daysLeft: number }> }).deadlines
    assert.ok(due.length > 0 && due.every((entry) => entry.daysLeft <= 7))

    const digest = await client.readResource({ uri: 'rallypoint://digest/tempe' })
    assert.match(JSON.stringify(digest.contents), /Tempe: the next two weeks/)
  } finally {
    await client.close()
  }
})

test('a watch reports recent changes once, then only what is new', async () => {
  let watchId = ''
  const first = await connect(AFTERNOON)
  try {
    const created = await first.callTool({ name: 'watch', arguments: { label: 'Phoenix', places: ['Phoenix'] } })
    const body = textOf(created)
    watchId = /\x60(w_[0-9a-f]+)\x60/.exec(body)?.[1] ?? ''
    assert.ok(watchId, body)
    assert.match(body, /Time changed/)

    const quiet = await first.callTool({ name: 'check_updates', arguments: { watch_id: watchId } })
    assert.equal((quiet.structuredContent as { watches: Array<{ changes: unknown[] }> }).watches[0].changes.length, 0)
  } finally {
    await first.close()
  }

  const peek = execFileSync(process.execPath, [SERVER, 'check', '--peek'], {
    env: { ...process.env, RALLYPOINT_HOME: home, RALLYPOINT_NOW: EVENING },
    encoding: 'utf8',
  })
  assert.match(peek, /1 new change/)
  assert.match(peek, /Staff report/)

  const later = await connect(EVENING)
  try {
    const update = await later.callTool({ name: 'check_updates', arguments: { watch_id: watchId } })
    const changes = (update.structuredContent as { watches: Array<{ changes: Array<{ id: string }> }> }).watches[0].changes
    assert.deepEqual(changes.map((change) => change.id), ['phoenix-evening-buses:staff-report'])

    const again = await later.callTool({ name: 'check_updates', arguments: { watch_id: watchId } })
    assert.equal((again.structuredContent as { watches: Array<{ changes: unknown[] }> }).watches[0].changes.length, 0)

    const removed = await later.callTool({ name: 'unwatch', arguments: { watch_id: watchId } })
    assert.match(textOf(removed), /Removed/)
  } finally {
    await later.close()
  }
})
