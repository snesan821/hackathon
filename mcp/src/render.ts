import {
  CHANGE_LABELS,
  DATA_SOURCE_LABEL,
  daysUntil,
  formatChangeValue,
  formatDaysLeft,
  formatWhen,
  getItem,
  listMeetings,
  nextAction,
  upcomingDeadlines,
  type Change,
  type CivicItem,
  type Meeting,
  type Place,
} from '../../src/data/civic'

export const FOOTER = '_Source: ' + DATA_SOURCE_LABEL + '. Times are Arizona time (MST, no daylight saving)._'
const code = (value: string) => '`' + value + '`'

export function itemLine(item: CivicItem, now: Date): string {
  const next = nextAction(item, now)
  const due = next?.due
    ? ' Next: ' + next.label.toLowerCase() + ' by ' + formatWhen(next.due) + ' (' + formatDaysLeft(daysUntil(next.due, now)) + ').'
    : ''
  return '- **' + item.title + '** (' + item.place + ', ' + item.body + ') ' + code(item.slug) + '. ' + item.summary + due
}

export function itemMarkdown(item: CivicItem, now: Date): string {
  const lines = [
    '# ' + item.title,
    '',
    item.place + ' · ' + item.body + ' · ' + item.type.replace(/_/g, ' ').toLowerCase() + ' · status ' + item.status.toLowerCase(),
    '',
    item.plainSummary,
    '',
    '**Who is affected:** ' + item.whoAffected,
    '',
    '**What changes:** ' + item.whatChanges,
    '',
    '**Why it matters:** ' + item.whyItMatters,
    '',
    '## Arguments for',
    ...item.argumentsFor.map((line) => '- ' + line),
    '',
    '## Arguments against',
    ...item.argumentsAgainst.map((line) => '- ' + line),
    '',
    '## Key dates',
    ...item.keyDates.map((date) => '- ' + date.label + ': ' + formatWhen(date.at) + ' (' + formatDaysLeft(daysUntil(date.at, now)) + ')'),
    '',
    '## Ways to take part',
    ...item.waysToTakePart.map(
      (way, index) => index + 1 + '. **' + way.label + '**' + (way.due ? ' by ' + formatWhen(way.due) : '') + '. ' + way.detail
    ),
    '',
    'Support: ' + item.support.current + ' of ' + item.support.target + ' · ' + item.commentCount + ' comments',
  ]
  if (item.officialMeetingsPage) lines.push('Official meetings page for ' + item.place + ': ' + item.officialMeetingsPage)
  lines.push('', FOOTER)
  return lines.join('\n')
}

export function changeLine(change: Change, now: Date): string {
  const item = getItem(change.slug, now)
  const title = item ? item.title : change.slug
  const diff =
    change.from && change.to
      ? ': ' + formatChangeValue(change.from) + ' → ' + formatChangeValue(change.to)
      : change.to
        ? ': ' + formatChangeValue(change.to)
        : ''
  return (
    '- **' + CHANGE_LABELS[change.kind] + '** · ' + title + (change.field ? ' · ' + change.field : '') + diff + '. ' + change.note + ' ' + code(change.slug)
  )
}

export function meetingLine(meeting: Meeting): string {
  const agenda = meeting.agenda.map((entry) => entry.title + (entry.slug ? ' ' + code(entry.slug) : '')).join('; ')
  return (
    '- **' + formatWhen(meeting.startsAt) + '** · ' + meeting.place + ' ' + meeting.body + ', ' + meeting.title.toLowerCase() + '. ' +
    meeting.location + '. Agenda: ' + agenda + '. To comment: ' + meeting.howToComment
  )
}

export function digestMarkdown(place: Place, now: Date): string {
  const deadlines = upcomingDeadlines({ place, days: 14 }, now)
  const meetings = listMeetings({ place, daysAhead: 14 }, now)
  return [
    '# ' + place + ': the next two weeks',
    '',
    '## Deadlines',
    ...(deadlines.length
      ? deadlines.map(
          (entry) =>
            '- ' + formatWhen(entry.action.due as string) + ' (' + formatDaysLeft(entry.daysLeft) + '): ' + entry.action.label + ' · ' + entry.title + ' ' + code(entry.slug)
        )
      : ['- Nothing closes in the next two weeks.']),
    '',
    '## Meetings',
    ...(meetings.length ? meetings.map(meetingLine) : ['- No meetings in the next two weeks.']),
    '',
    FOOTER,
  ].join('\n')
}
