import Link from 'next/link'
import { formatTime, type Meeting } from '@/data/civic'

const monthDay = (iso: string) => {
  const date = new Date(iso)
  const month = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', month: 'short' }).format(date)
  const day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', day: 'numeric' }).format(date)
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', weekday: 'short' }).format(date)
  return { month, day, weekday }
}

/** Upcoming meetings set like a departure board: date block, body, agenda. */
export function MeetingsList({ meetings }: { meetings: Meeting[] }) {
  if (!meetings.length) return <p className="text-sm text-ink-600">No meetings in the next few weeks.</p>
  return (
    <ol className="space-y-3">
      {meetings.map((meeting) => {
        const when = monthDay(meeting.startsAt)
        return (
          <li key={meeting.id} className="flex gap-3">
            <div className="flex w-12 shrink-0 flex-col items-center rounded-[3px] bg-ink-950 py-1.5 text-white">
              <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-white/60">{when.month}</span>
              <span className="font-display wdth-75 tabular text-xl font-extrabold leading-none">{when.day}</span>
              <span className="text-[0.625rem] font-medium text-white/60">{when.weekday}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-950">
                {meeting.place} {meeting.body}
              </p>
              <p className="text-xs text-ink-600">
                {meeting.title} · {formatTime(meeting.startsAt)}
              </p>
              {meeting.agenda
                .filter((entry) => entry.slug)
                .map((entry) => (
                  <Link
                    key={entry.slug}
                    href={'/demo/issues/' + entry.slug}
                    className="mt-0.5 block text-sm leading-snug text-signal-700 hover:underline hover:underline-offset-4"
                  >
                    {entry.title}
                  </Link>
                ))}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
