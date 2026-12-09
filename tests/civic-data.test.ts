import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CATEGORY_KEYS,
  PLACES,
  changesSoFar,
  daysUntil,
  findItems,
  getDataset,
  listMeetings,
  matchCategory,
  matchPlace,
  nextAction,
  upcomingDeadlines,
} from '../src/data/civic'

// A Wednesday afternoon in Arizona.
const NOW = new Date('2026-12-09T15:00:00-07:00')
const data = getDataset(NOW)

test('every item has a unique slug, a place and a dated way to take part', () => {
  const slugs = data.items.map((item) => item.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const item of data.items) {
    assert.ok(PLACES.includes(item.place), item.slug)
    assert.ok(item.categories.every((category) => CATEGORY_KEYS.includes(category)), item.slug)
    assert.ok(item.waysToTakePart.some((way) => way.due), item.slug + ' has a dated action')
    assert.ok(item.argumentsFor.length > 0 && item.argumentsAgainst.length > 0, item.slug + ' shows both sides')
  }
})

test('dates never land on a weekend in Arizona', () => {
  const weekday = (iso: string) => new Date(new Date(iso).getTime() - 7 * 3_600_000).getUTCDay()
  for (const item of data.items) {
    for (const date of item.keyDates) assert.ok(![0, 6].includes(weekday(date.at)), item.slug + ' ' + date.label + ' ' + date.at)
  }
  for (const meeting of data.meetings) assert.ok(![0, 6].includes(weekday(meeting.startsAt)), meeting.id)
})

test('meetings and changes agree with the items they point at', () => {
  const bySlug = new Map(data.items.map((item) => [item.slug, item]))
  for (const meeting of data.meetings) {
    for (const entry of meeting.agenda) {
      if (!entry.slug) continue
      const item = bySlug.get(entry.slug)
      assert.ok(item, meeting.id + ' -> ' + entry.slug)
      assert.ok(item.keyDates.some((date) => date.at === meeting.startsAt), meeting.id + ' matches a key date of ' + entry.slug)
    }
  }
  for (const change of data.changes) {
    const item = bySlug.get(change.slug)
    assert.ok(item, change.id)
    if (['deadline_moved', 'hearing_added', 'time_changed'].includes(change.kind)) {
      assert.ok(item.keyDates.some((date) => date.at === change.to), change.id + ' lands on a current key date')
    }
  }
})

test('places and categories match loosely', () => {
  assert.equal(matchPlace('maricopa'), 'Maricopa County')
  assert.equal(matchPlace(' TEMPE '), 'Tempe')
  assert.equal(matchPlace('Mesa'), undefined)
  assert.equal(matchCategory('housing'), 'HOUSING')
  assert.equal(matchCategory('city services'), 'CITY_SERVICES')
})

test('find_items filters and sorts by the soonest next action', () => {
  const tempe = findItems({ place: 'tempe' }, NOW)
  assert.ok(tempe.length >= 3)
  assert.ok(tempe.every((item) => item.place === 'Tempe'))
  const dues = tempe.map((item) => nextAction(item, NOW)?.due ?? '9999')
  assert.deepEqual(dues, [...dues].sort())

  const soon = findItems({ closesWithinDays: 5 }, NOW)
  assert.ok(soon.length > 0)
  for (const item of soon) assert.ok(daysUntil(nextAction(item, NOW)!.due!, NOW) <= 5)

  assert.equal(findItems({ query: 'bike lanes' }, NOW)[0]?.slug, 'tempe-rural-bike-lanes')
  assert.equal(findItems({ place: 'Mesa' }, NOW).length, 0)
})

test('deadlines and meetings come back in time order', () => {
  const deadlines = upcomingDeadlines({ days: 30 }, NOW)
  const dues = deadlines.map((entry) => entry.action.due)
  assert.deepEqual(dues, [...dues].sort())
  const meetings = listMeetings({ daysAhead: 30 }, NOW)
  assert.deepEqual(
    meetings.map((meeting) => meeting.startsAt),
    meetings.map((meeting) => meeting.startsAt).sort()
  )
})

test('changes scheduled for later today stay hidden until they happen', () => {
  const beforeIds = changesSoFar({}, NOW).map((change) => change.id)
  assert.ok(!beforeIds.includes('phoenix-evening-buses:staff-report'))
  const evening = new Date('2026-12-09T20:00:00-07:00')
  assert.ok(changesSoFar({}, evening).some((change) => change.id === 'phoenix-evening-buses:staff-report'))
})
