import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { changesSoFar, type Change } from '../../src/data/civic'

export interface Watch {
  id: string
  label: string
  places: string[]
  categories: string[]
  keywords: string[]
  slugs: string[]
  createdAt: string
  lastCheckedAt: string
  seen: string[]
}

interface WatchFile {
  version: 1
  watches: Watch[]
}

/** Where watches live: shared by every agent on this machine, so a watch made in one client is checked from any other. */
export function rallypointHome(): string {
  const configured = process.env.RALLYPOINT_HOME
  return configured && !configured.includes('$') ? configured : join(homedir(), '.rallypoint')
}

const watchFile = () => join(rallypointHome(), 'watches.json')

export function loadWatches(): Watch[] {
  try {
    const parsed = JSON.parse(readFileSync(watchFile(), 'utf8')) as WatchFile
    return Array.isArray(parsed.watches) ? parsed.watches : []
  } catch {
    return []
  }
}

export function saveWatches(watches: Watch[]): void {
  mkdirSync(rallypointHome(), { recursive: true })
  const target = watchFile()
  const temp = target + '.' + process.pid + '.tmp'
  writeFileSync(temp, JSON.stringify({ version: 1, watches } satisfies WatchFile, null, 2) + '\n')
  renameSync(temp, target)
}

export function watchFilter(watch: Watch) {
  return { slugs: watch.slugs, places: watch.places, categories: watch.categories, keywords: watch.keywords }
}

export interface WatchInput {
  label?: string
  places?: string[]
  categories?: string[]
  keywords?: string[]
  slugs?: string[]
  lookbackDays?: number
}

export function describeWatch(input: WatchInput): string {
  const parts = [
    input.places?.length ? input.places.join(', ') : 'All places',
    input.categories?.length ? input.categories.join(', ').toLowerCase().replace(/_/g, ' ') : null,
    input.keywords?.length ? '"' + input.keywords.join('", "') + '"' : null,
    input.slugs?.length ? input.slugs.length + ' item' + (input.slugs.length === 1 ? '' : 's') : null,
  ]
  return parts.filter(Boolean).join(' · ')
}

/** Save a watch. Changes inside the lookback window are returned once as the first report and marked seen. */
export function createWatch(input: WatchInput, now: Date): { watch: Watch; recent: Change[] } {
  const watch: Watch = {
    id: 'w_' + randomBytes(4).toString('hex'),
    label: input.label?.trim() || describeWatch(input),
    places: input.places ?? [],
    categories: input.categories ?? [],
    keywords: input.keywords ?? [],
    slugs: input.slugs ?? [],
    createdAt: now.toISOString(),
    lastCheckedAt: now.toISOString(),
    seen: [],
  }
  const lookbackMs = (input.lookbackDays ?? 7) * 86_400_000
  const matching = changesSoFar(watchFilter(watch), now)
  const recent = matching.filter((change) => now.getTime() - new Date(change.at).getTime() <= lookbackMs)
  watch.seen = matching.map((change) => change.id)
  saveWatches([...loadWatches(), watch])
  return { watch, recent }
}

export interface WatchUpdate {
  watch: Watch
  changes: Change[]
}

/** New changes per watch since it was last checked. With peek, nothing is marked seen. */
export function checkWatches(options: { watchId?: string; peek?: boolean }, now: Date): WatchUpdate[] {
  const watches = loadWatches()
  const selected = options.watchId ? watches.filter((watch) => watch.id === options.watchId) : watches
  const updates = selected.map((watch) => ({
    watch,
    changes: changesSoFar(watchFilter(watch), now).filter((change) => !watch.seen.includes(change.id)),
  }))
  if (!options.peek && selected.length) {
    for (const update of updates) {
      update.watch.seen = [...new Set([...update.watch.seen, ...update.changes.map((change) => change.id)])]
      update.watch.lastCheckedAt = now.toISOString()
    }
    saveWatches(watches)
  }
  return updates
}

export function removeWatch(id: string): boolean {
  const watches = loadWatches()
  const next = watches.filter((watch) => watch.id !== id)
  if (next.length === watches.length) return false
  saveWatches(next)
  return true
}
