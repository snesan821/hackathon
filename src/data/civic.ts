/**
 * RallyPoint sample civic data.
 *
 * One source of truth for the web demo and the MCP server. Every item here is
 * fictional sample data for Tempe, Phoenix and Maricopa County. Dates are
 * relative to "today" in Arizona time (UTC-7 all year), so the demo never goes
 * stale. Nothing in this file talks to the network.
 */

export const DATA_SOURCE_LABEL = 'RallyPoint sample data (fictional items for demonstration)'
export const ARIZONA_UTC_OFFSET_HOURS = -7

export const PLACES = ['Tempe', 'Phoenix', 'Maricopa County'] as const
export type Place = (typeof PLACES)[number]

export const CATEGORY_KEYS = [
  'HOUSING',
  'EDUCATION',
  'TRANSIT',
  'PUBLIC_SAFETY',
  'HEALTHCARE',
  'JOBS',
  'ENVIRONMENT',
  'CIVIL_RIGHTS',
  'CITY_SERVICES',
  'BUDGET',
  'ZONING',
  'OTHER',
] as const
export type CategoryKey = (typeof CATEGORY_KEYS)[number]

export type ItemType =
  | 'PETITION'
  | 'BALLOT_INITIATIVE'
  | 'ORDINANCE'
  | 'PUBLIC_HEARING'
  | 'COUNCIL_VOTE'
  | 'SCHOOL_BOARD'
  | 'STATE_BILL'
  | 'CITY_POLICY'
  | 'OTHER'

export type ItemStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'PASSED'

export type DateKind = 'comment_deadline' | 'hearing' | 'vote' | 'meeting' | 'posted'
export type ActionKind = 'COMMENT' | 'ATTEND' | 'CONTACT_REP' | 'SIGN' | 'SUPPORT' | 'SAVE' | 'SHARE' | 'READ'

export interface KeyDate {
  kind: DateKind
  label: string
  at: string
}

export interface WayToTakePart {
  kind: ActionKind
  label: string
  detail: string
  due: string | null
}

export interface CivicItem {
  slug: string
  title: string
  place: Place
  body: string
  type: ItemType
  categories: CategoryKey[]
  status: ItemStatus
  summary: string
  plainSummary: string
  whoAffected: string
  whatChanges: string
  whyItMatters: string
  argumentsFor: string[]
  argumentsAgainst: string[]
  keyDates: KeyDate[]
  waysToTakePart: WayToTakePart[]
  support: { current: number; target: number }
  commentCount: number
  officialMeetingsPage: string | null
  updatedAt: string
}

export type ChangeKind =
  | 'new_item'
  | 'deadline_moved'
  | 'hearing_added'
  | 'time_changed'
  | 'status_changed'
  | 'text_amended'
  | 'document_posted'
  | 'support_milestone'

export interface Change {
  id: string
  slug: string
  at: string
  kind: ChangeKind
  field: string | null
  from: string | null
  to: string | null
  note: string
}

export interface Meeting {
  id: string
  place: Place
  body: string
  title: string
  startsAt: string
  location: string
  howToAttend: string
  howToComment: string
  agenda: Array<{ slug: string | null; title: string }>
}

export interface Dataset {
  generatedAt: string
  today: string
  items: CivicItem[]
  changes: Change[]
  meetings: Meeting[]
}

/** Official meeting pages for each place (real pages, checked December 2026). */
export const OFFICIAL_MEETING_PAGES: Record<Place, string> = {
  Tempe: 'https://www.tempe.gov/government/city-clerk-s-office/public-meeting-schedules-agendas-and-minutes',
  Phoenix: 'https://www.phoenix.gov/cityclerk/publicmeetings',
  'Maricopa County': 'https://www.maricopa.gov/324/Board-of-Supervisors-Meeting-Information',
}

// ---------------------------------------------------------------------------
// Time helpers (Arizona does not observe daylight saving time)
// ---------------------------------------------------------------------------

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

/** Midnight in Arizona for the day that contains now, as a UTC Date. */
export function arizonaDayStart(now: Date = new Date()): Date {
  const shifted = new Date(now.getTime() + ARIZONA_UTC_OFFSET_HOURS * HOUR_MS)
  const midnightShifted = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate())
  return new Date(midnightShifted - ARIZONA_UTC_OFFSET_HOURS * HOUR_MS)
}

/** ISO timestamp with the Arizona offset for clarity, e.g. 2026-12-14T18:00:00-07:00 */
export function toArizonaIso(date: Date): string {
  const shifted = new Date(date.getTime() + ARIZONA_UTC_OFFSET_HOURS * HOUR_MS)
  return shifted.toISOString().replace(/\.\d{3}Z$/, '-07:00')
}

/** Day of the week in Arizona (0 is Sunday). */
function arizonaWeekday(date: Date): number {
  return new Date(date.getTime() + ARIZONA_UTC_OFFSET_HOURS * HOUR_MS).getUTCDay()
}

function makeClock(now: Date) {
  const start = arizonaDayStart(now).getTime()
  return {
    /**
     * A local time N days from today, e.g. day(3, 18) is 6 PM three days out.
     * Weekend dates roll forward to Monday, because councils and clerks work weekdays.
     */
    day: (offset: number, hour = 0, minute = 0) => {
      const date = new Date(start + offset * DAY_MS)
      const weekday = arizonaWeekday(date)
      const roll = weekday === 6 ? 2 : weekday === 0 ? 1 : 0
      return toArizonaIso(new Date(date.getTime() + roll * DAY_MS + hour * HOUR_MS + minute * 60_000))
    },
    /** N hours from today's midnight (negative is the past). */
    hours: (offset: number) => toArizonaIso(new Date(start + offset * HOUR_MS)),
  }
}

// ---------------------------------------------------------------------------
// The sample board
// ---------------------------------------------------------------------------

function buildDataset(now: Date): Dataset {
  const { day, hours } = makeClock(now)
  const page = (place: Place) => OFFICIAL_MEETING_PAGES[place]

  const items: CivicItem[] = [
    {
      slug: 'tempe-apache-housing',
      title: 'Apartments near the Apache Blvd light rail',
      place: 'Tempe',
      body: 'Tempe City Council',
      type: 'ORDINANCE',
      categories: ['HOUSING', 'ZONING'],
      status: 'ACTIVE',
      summary:
        'A rezoning would allow about 420 apartments within a short walk of light rail and reserve 15% of them for renters earning under 60% of the area median income.',
      plainSummary:
        'The city is deciding whether three lots near the Apache Boulevard light rail stops can hold taller apartment buildings than today’s rules allow.\n\nIn exchange, the developer would set aside 15% of the units at lower rents for 30 years and build a shaded walking path to the station.',
      whoAffected:
        'Renters and students near Apache Blvd, nearby homeowners, light rail riders, and small businesses along the corridor.',
      whatChanges:
        'Building height limits on three lots rise from 3 to 6 stories. About 63 of the roughly 420 units would rent below market for 30 years.',
      whyItMatters:
        'Rents near campus rose faster than incomes this year. More homes near transit can lower car costs, but neighbors worry about traffic, parking and shade.',
      argumentsFor: [
        'Adds homes where people can reach work and class without a car.',
        'Locks in lower rents for 63 units for 30 years.',
        'Pays for a shaded path and lighting to the station.',
      ],
      argumentsAgainst: [
        'Taller buildings change the feel of the nearby streets.',
        'Parking is limited and may spill into neighborhoods.',
        '15% affordable is below what some residents asked for.',
      ],
      keyDates: [
        { kind: 'comment_deadline', label: 'Written comments due', at: day(5, 17) },
        { kind: 'hearing', label: 'Council public hearing', at: day(9, 18) },
        { kind: 'vote', label: 'Expected council vote', at: day(23, 18) },
      ],
      waysToTakePart: [
        { kind: 'READ', label: 'Read the plain-language summary', detail: 'Two minutes, with arguments for and against.', due: null },
        { kind: 'SAVE', label: 'Save it to your wall', detail: 'Get reminded before the comment deadline.', due: null },
        { kind: 'COMMENT', label: 'Send a written comment', detail: 'Comments go to the City Clerk and into the public record.', due: day(5, 17) },
        { kind: 'ATTEND', label: 'Speak at the public hearing', detail: 'Fill out a speaker card at the meeting; each speaker gets 3 minutes.', due: day(9, 18) },
        { kind: 'CONTACT_REP', label: 'Email your council members', detail: 'Short and specific works best: say where you live and what you want.', due: day(23, 12) },
      ],
      support: { current: 234, target: 500 },
      commentCount: 38,
      officialMeetingsPage: page('Tempe'),
      updatedAt: hours(-26),
    },
    {
      slug: 'phoenix-evening-buses',
      title: 'Later evening buses on three routes',
      place: 'Phoenix',
      body: 'Phoenix Transportation, Infrastructure and Planning Subcommittee',
      type: 'CITY_POLICY',
      categories: ['TRANSIT'],
      status: 'ACTIVE',
      summary:
        'A one-year pilot would run buses every 20 minutes until 11 PM on three routes, so people who work late or take night classes wait less.',
      plainSummary:
        'Three busy routes stop running frequent service around 8 PM today. The pilot would keep buses every 20 minutes until 11 PM for one year, then the city would decide whether to keep it based on ridership.',
      whoAffected: 'Evening riders, shift workers, students in night classes, and drivers on those corridors.',
      whatChanges: 'Evening frequency improves from every 45 minutes to every 20 minutes on three routes for twelve months.',
      whyItMatters: 'Long evening waits in the heat or the dark push people toward costly rides or missed shifts.',
      argumentsFor: [
        'Shorter waits for people getting home from work or class.',
        'A time-limited pilot with ridership data before a long-term decision.',
      ],
      argumentsAgainst: [
        'Costs about $2.1 million that could fund other service.',
        'Driver shortages could leave scheduled trips unfilled.',
      ],
      keyDates: [
        { kind: 'comment_deadline', label: 'Online survey closes', at: day(12, 23, 59) },
        { kind: 'meeting', label: 'Subcommittee discussion', at: day(14, 10) },
      ],
      waysToTakePart: [
        { kind: 'READ', label: 'Read the summary', detail: 'See which routes change and when.', due: null },
        { kind: 'COMMENT', label: 'Answer the rider survey', detail: 'Five questions about when and where you ride.', due: day(12, 23, 59) },
        { kind: 'ATTEND', label: 'Watch or comment at the subcommittee', detail: 'Meetings stream online; public comment is taken at the start.', due: day(14, 10) },
        { kind: 'SHARE', label: 'Share with riders you know', detail: 'Night riders are the people the survey most needs.', due: null },
      ],
      support: { current: 168, target: 300 },
      commentCount: 21,
      officialMeetingsPage: page('Phoenix'),
      updatedAt: hours(-50),
    },
    {
      slug: 'maricopa-shade-stops',
      title: 'Shade at parks and bus stops before summer',
      place: 'Maricopa County',
      body: 'Maricopa County Board of Supervisors',
      type: 'PUBLIC_HEARING',
      categories: ['ENVIRONMENT', 'HEALTHCARE'],
      status: 'ACTIVE',
      summary:
        'A hearing will gather input on where to put $6 million of shade structures and trees, ranked by heat exposure and how many people wait there.',
      plainSummary:
        'The county has money for shade and wants to hear which parks and stops need it most. Staff proposed a ranking based on surface temperature and how many people wait at each spot; the hearing is where residents can add places the data missed.',
      whoAffected: 'People who wait at bus stops or use county parks in the heat, especially older adults, kids and outdoor workers.',
      whatChanges: 'About 140 shade structures and 900 trees placed by a public ranking instead of by request.',
      whyItMatters: 'Heat is the deadliest weather in the county. Shade at a stop can cut the felt temperature by more than 20°F.',
      argumentsFor: ['Targets the hottest, busiest places first.', 'Uses public data that anyone can check.'],
      argumentsAgainst: ['Trees need water and years to grow.', 'Places with fewer riders may wait several summers.'],
      keyDates: [
        { kind: 'hearing', label: 'Public hearing', at: day(3, 9, 30) },
        { kind: 'comment_deadline', label: 'Map comments close', at: day(10, 17) },
      ],
      waysToTakePart: [
        { kind: 'READ', label: 'See the proposed ranking', detail: 'Check whether your stop or park is on the list.', due: null },
        { kind: 'ATTEND', label: 'Comment at the hearing', detail: 'In person or by phone; sign up to speak before the meeting starts.', due: day(3, 9, 30) },
        { kind: 'COMMENT', label: 'Pin a hot spot on the map', detail: 'Add a stop or park the data missed.', due: day(10, 17) },
        { kind: 'SUPPORT', label: 'Add your support', detail: 'Show the board how many residents want shade.', due: null },
      ],
      support: { current: 92, target: 250 },
      commentCount: 17,
      officialMeetingsPage: page('Maricopa County'),
      updatedAt: hours(-40),
    },
    {
      slug: 'phoenix-heat-workers',
      title: 'Heat protections for outdoor workers',
      place: 'Phoenix',
      body: 'Phoenix City Council',
      type: 'ORDINANCE',
      categories: ['JOBS', 'HEALTHCARE'],
      status: 'ACTIVE',
      summary:
        'An ordinance would require water, shade and paid rest breaks for city contractors’ outdoor crews when the heat index passes 105°F.',
      plainSummary:
        'Companies that hold city contracts would have to give outdoor workers water, shade and a paid 10-minute break every two hours on extreme heat days, and train crews to spot heat illness.',
      whoAffected: 'Construction, landscaping and utility crews on city contracts, and the companies that employ them.',
      whatChanges: 'Heat-safety plans become a contract requirement with spot checks and penalties for violations.',
      whyItMatters: 'Outdoor workers are among the people most often hospitalized for heat illness in the summer.',
      argumentsFor: ['Sets a clear, enforceable standard.', 'Rest breaks are paid, so workers do not lose wages.'],
      argumentsAgainst: ['Adds cost and paperwork for small contractors.', 'Overlaps with state and federal rules.'],
      keyDates: [
        { kind: 'comment_deadline', label: 'Comments due', at: day(2, 17) },
        { kind: 'vote', label: 'Council vote', at: day(8, 14) },
      ],
      waysToTakePart: [
        { kind: 'READ', label: 'Read what the ordinance requires', detail: 'Plain-language summary of the rules.', due: null },
        { kind: 'COMMENT', label: 'Submit a comment', detail: 'Workers and employers are both asked to weigh in.', due: day(2, 17) },
        { kind: 'CONTACT_REP', label: 'Contact your council member', detail: 'Before the vote is when a message counts most.', due: day(8, 12) },
        { kind: 'ATTEND', label: 'Attend the vote', detail: 'Public comment opens each agenda item.', due: day(8, 14) },
      ],
      support: { current: 411, target: 500 },
      commentCount: 64,
      officialMeetingsPage: page('Phoenix'),
      updatedAt: hours(-20),
    },
    {
      slug: 'tempe-rural-bike-lanes',
      title: 'Protected bike lanes on Rural Road',
      place: 'Tempe',
      body: 'Tempe City Council',
      type: 'COUNCIL_VOTE',
      categories: ['TRANSIT', 'PUBLIC_SAFETY'],
      status: 'ACTIVE',
      summary:
        'The council will vote on a design that separates bike lanes from traffic with curbs along 1.8 miles of Rural Road and adds two signalized crossings.',
      plainSummary:
        'Rural Road is one of the busiest routes to campus. The design narrows car lanes, adds a curb between bikes and cars, and adds two new signals where people now cross mid-block.',
      whoAffected: 'People who bike, walk or drive on Rural Road, and the businesses along it.',
      whatChanges: 'Painted bike lanes become curb-protected; two mid-block crossings get signals; one turn lane is removed.',
      whyItMatters: 'Crashes on this stretch injured cyclists and pedestrians several times in the last two years.',
      argumentsFor: ['Physical separation makes biking safer for more people.', 'New signals help people who cross on foot.'],
      argumentsAgainst: ['Construction will slow traffic for months.', 'Fewer turn lanes may back up some intersections.'],
      keyDates: [{ kind: 'vote', label: 'Council vote', at: day(16, 18) }],
      waysToTakePart: [
        { kind: 'READ', label: 'See the street design', detail: 'Before and after cross-sections.', due: null },
        { kind: 'CONTACT_REP', label: 'Write to the council', detail: 'Say how you use Rural Road today.', due: day(16, 12) },
        { kind: 'ATTEND', label: 'Speak before the vote', detail: 'Speaker cards are taken until the item is called.', due: day(16, 18) },
      ],
      support: { current: 287, target: 400 },
      commentCount: 45,
      officialMeetingsPage: page('Tempe'),
      updatedAt: hours(-44),
    },
    {
      slug: 'maricopa-campus-early-voting',
      title: 'More early-voting sites near campuses',
      place: 'Maricopa County',
      body: 'Maricopa County Board of Supervisors',
      type: 'OTHER',
      categories: ['CIVIL_RIGHTS', 'EDUCATION'],
      status: 'DRAFT',
      summary:
        'A proposal would add early-voting sites at or near three college campuses for the next county election, with weekend hours.',
      plainSummary:
        'The proposal asks the elections department to add early-voting locations near three campuses and keep them open on two weekends before Election Day. The board will first decide whether to study the cost.',
      whoAffected: 'Students and staff at the three campuses, and nearby residents who vote early.',
      whatChanges: 'Three temporary early-voting sites with weekend hours, if the board approves funding after the study.',
      whyItMatters: 'Many students move often and live far from their assigned sites; closer sites can cut wait times for everyone.',
      argumentsFor: ['Makes voting easier for people without cars.', 'Spreads early-voting crowds across more sites.'],
      argumentsAgainst: ['Each site costs money and poll workers.', 'Campus sites may be hard to reach for non-students.'],
      keyDates: [{ kind: 'meeting', label: 'Board work session', at: day(7, 9) }],
      waysToTakePart: [
        { kind: 'READ', label: 'Read the proposal', detail: 'What the study would look at.', due: null },
        { kind: 'SUPPORT', label: 'Add your support', detail: 'Shows the board there is interest.', due: null },
        { kind: 'ATTEND', label: 'Watch the work session', detail: 'Work sessions do not take public comment; email comments instead.', due: day(7, 9) },
      ],
      support: { current: 156, target: 300 },
      commentCount: 12,
      officialMeetingsPage: page('Maricopa County'),
      updatedAt: hours(-20),
    },
    {
      slug: 'phoenix-water-rates-2027',
      title: 'Water rates for 2027',
      place: 'Phoenix',
      body: 'Phoenix City Council',
      type: 'PUBLIC_HEARING',
      categories: ['BUDGET', 'CITY_SERVICES'],
      status: 'ACTIVE',
      summary:
        'A hearing on raising residential water rates by about $4 a month on a typical bill to pay for pipe repairs and drought planning.',
      plainSummary:
        'The city says aging pipes and a smaller Colorado River supply mean it needs more money for repairs and backup water. A typical household bill would rise about $4 a month, with a discount for low-income households.',
      whoAffected: 'Every household and business on city water.',
      whatChanges: 'Residential rates rise about 7% starting in 2027; the low-income discount grows.',
      whyItMatters: 'Water costs touch every budget, and drought planning decides how reliable the supply will be.',
      argumentsFor: ['Pays for repairs before pipes fail.', 'Expands help for low-income households.'],
      argumentsAgainst: ['Another cost increase for renters and fixed-income households.', 'Some ask for more conservation before higher rates.'],
      keyDates: [{ kind: 'hearing', label: 'Rate hearing', at: day(10, 18, 30) }],
      waysToTakePart: [
        { kind: 'READ', label: 'See how your bill changes', detail: 'Typical bills for small, medium and large households.', due: null },
        { kind: 'ATTEND', label: 'Speak at the rate hearing', detail: 'In person or by phone; register to speak.', due: day(10, 18, 30) },
        { kind: 'COMMENT', label: 'Send a written comment', detail: 'Written comments are read into the record.', due: day(10, 12) },
      ],
      support: { current: 74, target: 200 },
      commentCount: 29,
      officialMeetingsPage: page('Phoenix'),
      updatedAt: hours(-6),
    },
    {
      slug: 'tempe-library-sundays',
      title: 'Sunday hours at the public library',
      place: 'Tempe',
      body: 'Tempe City Council budget work session',
      type: 'CITY_POLICY',
      categories: ['CITY_SERVICES', 'EDUCATION'],
      status: 'ACTIVE',
      summary: 'A budget request would open the main library from noon to 5 PM on Sundays, a common request from students and families.',
      plainSummary:
        'Library staff asked for funding to open the main library on Sundays. It would add study space during exam weeks and weekend time for families.',
      whoAffected: 'Students, families, job seekers and anyone who uses the library on weekends.',
      whatChanges: 'Five more open hours a week at the main library, with two added staff positions.',
      whyItMatters: 'Quiet, cool, free study space is scarce near campus on weekends.',
      argumentsFor: ['More study space when students need it.', 'Low cost compared with other budget items.'],
      argumentsAgainst: ['Competes with other requests in a tight budget.'],
      keyDates: [{ kind: 'meeting', label: 'Budget work session', at: day(21, 16) }],
      waysToTakePart: [
        { kind: 'READ', label: 'Read the request', detail: 'Cost, hours and staffing.', due: null },
        { kind: 'SUPPORT', label: 'Add your support', detail: 'Support counts are shared with the council.', due: null },
        { kind: 'CONTACT_REP', label: 'Email the council', detail: 'Tell them when you would use the library.', due: day(21, 12) },
      ],
      support: { current: 341, target: 400 },
      commentCount: 52,
      officialMeetingsPage: page('Tempe'),
      updatedAt: hours(-70),
    },
  ]

  const changes: Change[] = [
    {
      id: 'phoenix-water-rates-2027:time',
      slug: 'phoenix-water-rates-2027',
      at: hours(-6),
      kind: 'time_changed',
      field: 'Rate hearing',
      from: day(10, 17, 30),
      to: day(10, 18, 30),
      note: 'Hearing moved an hour later so more people can attend after work.',
    },
    {
      id: 'maricopa-campus-early-voting:new',
      slug: 'maricopa-campus-early-voting',
      at: hours(-20),
      kind: 'new_item',
      field: null,
      from: null,
      to: null,
      note: 'Added to the Board of Supervisors work session agenda.',
    },
    {
      id: 'phoenix-heat-workers:amended',
      slug: 'phoenix-heat-workers',
      at: hours(-20),
      kind: 'text_amended',
      field: 'Rest breaks',
      from: '10 minutes every 3 hours',
      to: '10 minutes every 2 hours',
      note: 'Amended after the first reading.',
    },
    {
      id: 'tempe-apache-housing:deadline',
      slug: 'tempe-apache-housing',
      at: hours(-26),
      kind: 'deadline_moved',
      field: 'Written comments due',
      from: day(2, 17),
      to: day(5, 17),
      note: 'Comment window extended by three days.',
    },
    {
      id: 'maricopa-shade-stops:status',
      slug: 'maricopa-shade-stops',
      at: hours(-40),
      kind: 'status_changed',
      field: 'Status',
      from: 'Draft',
      to: 'On the agenda',
      note: 'Hearing agenda posted.',
    },
    {
      id: 'tempe-rural-bike-lanes:vote',
      slug: 'tempe-rural-bike-lanes',
      at: hours(-44),
      kind: 'deadline_moved',
      field: 'Council vote',
      from: day(9, 18),
      to: day(16, 18),
      note: 'Vote moved two meetings later to finish the traffic study.',
    },
    {
      id: 'tempe-apache-housing:hearing',
      slug: 'tempe-apache-housing',
      at: hours(-60),
      kind: 'hearing_added',
      field: 'Council public hearing',
      from: null,
      to: day(9, 18),
      note: 'A public hearing was added before the vote.',
    },
    {
      id: 'tempe-library-sundays:support',
      slug: 'tempe-library-sundays',
      at: hours(-70),
      kind: 'support_milestone',
      field: 'Supporters',
      from: '300',
      to: '341',
      note: 'Passed 300 supporters.',
    },
    {
      id: 'phoenix-evening-buses:staff-report',
      slug: 'phoenix-evening-buses',
      at: hours(19),
      kind: 'document_posted',
      field: 'Staff report',
      from: null,
      to: 'Ridership estimates and cost by route',
      note: 'Staff report posted for the subcommittee.',
    },
  ]

  const meetings: Meeting[] = [
    {
      id: 'maricopa-bos-hearing',
      place: 'Maricopa County',
      body: 'Board of Supervisors',
      title: 'Formal meeting and public hearing',
      startsAt: day(3, 9, 30),
      location: 'Board auditorium, downtown Phoenix, and by phone',
      howToAttend: 'Open to the public; also streamed online.',
      howToComment: 'Submit a speaker request before the meeting starts, or send written comments.',
      agenda: [{ slug: 'maricopa-shade-stops', title: 'Shade at parks and bus stops before summer' }],
    },
    {
      id: 'maricopa-bos-work-session',
      place: 'Maricopa County',
      body: 'Board of Supervisors',
      title: 'Work session',
      startsAt: day(7, 9),
      location: 'Board auditorium, downtown Phoenix',
      howToAttend: 'Open to the public; streamed online.',
      howToComment: 'Work sessions take no spoken comment; email the board instead.',
      agenda: [{ slug: 'maricopa-campus-early-voting', title: 'More early-voting sites near campuses' }],
    },
    {
      id: 'phoenix-council-formal',
      place: 'Phoenix',
      body: 'City Council',
      title: 'Formal meeting',
      startsAt: day(8, 14),
      location: 'Council chambers, downtown Phoenix',
      howToAttend: 'Open to the public; streamed online.',
      howToComment: 'Register to speak on an agenda item before the meeting.',
      agenda: [{ slug: 'phoenix-heat-workers', title: 'Heat protections for outdoor workers' }],
    },
    {
      id: 'tempe-council-regular',
      place: 'Tempe',
      body: 'City Council',
      title: 'Regular meeting',
      startsAt: day(9, 18),
      location: 'Council chambers, Tempe City Hall',
      howToAttend: 'Open to the public; streamed online.',
      howToComment: 'Fill out a speaker card, or send written comments to the City Clerk.',
      agenda: [
        { slug: 'tempe-apache-housing', title: 'Public hearing: apartments near the Apache Blvd light rail' },
        { slug: null, title: 'Consent agenda: contracts and minutes' },
      ],
    },
    {
      id: 'phoenix-council-rates',
      place: 'Phoenix',
      body: 'City Council',
      title: 'Water rate hearing',
      startsAt: day(10, 18, 30),
      location: 'Council chambers, downtown Phoenix',
      howToAttend: 'Open to the public; phone participation available.',
      howToComment: 'Register to speak, or send a written comment by noon that day.',
      agenda: [{ slug: 'phoenix-water-rates-2027', title: 'Water rates for 2027' }],
    },
    {
      id: 'phoenix-tip-subcommittee',
      place: 'Phoenix',
      body: 'Transportation, Infrastructure and Planning Subcommittee',
      title: 'Subcommittee meeting',
      startsAt: day(14, 10),
      location: 'Committee room, downtown Phoenix',
      howToAttend: 'Open to the public; streamed online.',
      howToComment: 'Public comment is taken at the start of the meeting.',
      agenda: [{ slug: 'phoenix-evening-buses', title: 'Later evening buses on three routes' }],
    },
    {
      id: 'tempe-council-vote',
      place: 'Tempe',
      body: 'City Council',
      title: 'Regular meeting',
      startsAt: day(16, 18),
      location: 'Council chambers, Tempe City Hall',
      howToAttend: 'Open to the public; streamed online.',
      howToComment: 'Fill out a speaker card before the item is called.',
      agenda: [{ slug: 'tempe-rural-bike-lanes', title: 'Protected bike lanes on Rural Road' }],
    },
    {
      id: 'tempe-budget-session',
      place: 'Tempe',
      body: 'City Council',
      title: 'Budget work session',
      startsAt: day(21, 16),
      location: 'Tempe City Hall',
      howToAttend: 'Open to the public; streamed online.',
      howToComment: 'Email the council before the session.',
      agenda: [{ slug: 'tempe-library-sundays', title: 'Sunday hours at the public library' }],
    },
  ]

  return { generatedAt: toArizonaIso(now), today: day(0).slice(0, 10), items, changes, meetings }
}

let cache: { key: string; data: Dataset } | null = null

/** The sample dataset for the Arizona day that contains now. */
export function getDataset(now: Date = new Date()): Dataset {
  const key = arizonaDayStart(now).toISOString()
  if (!cache || cache.key !== key) cache = { key, data: buildDataset(now) }
  return cache.data
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export interface ItemFilter {
  place?: string
  category?: string
  query?: string
  closesWithinDays?: number
  status?: ItemStatus
}

const normalize = (value: string) => value.trim().toLowerCase()

export function matchPlace(value: string | undefined): Place | undefined {
  if (!value) return undefined
  const wanted = normalize(value).replace(/\s+county$/, '')
  return PLACES.find((place) => normalize(place).replace(/\s+county$/, '') === wanted)
}

export function matchCategory(value: string | undefined): CategoryKey | undefined {
  if (!value) return undefined
  const wanted = normalize(value).replace(/[\s&-]+/g, '_')
  return CATEGORY_KEYS.find((key) => key.toLowerCase() === wanted || key.toLowerCase().startsWith(wanted))
}

/** The next dated way to take part that has not passed yet. */
export function nextAction(item: CivicItem, now: Date = new Date()): WayToTakePart | null {
  const upcoming = item.waysToTakePart
    .filter((way) => way.due && new Date(way.due).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.due as string).getTime() - new Date(b.due as string).getTime())
  return upcoming[0] ?? null
}

export function nextKeyDate(item: CivicItem, now: Date = new Date()): KeyDate | null {
  const upcoming = item.keyDates
    .filter((date) => new Date(date.at).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
  return upcoming[0] ?? null
}

export function daysUntil(iso: string, now: Date = new Date()): number {
  const target = arizonaDayStart(new Date(iso)).getTime()
  return Math.round((target - arizonaDayStart(now).getTime()) / DAY_MS)
}

export function findItems(filter: ItemFilter = {}, now: Date = new Date()): CivicItem[] {
  const { items } = getDataset(now)
  const place = matchPlace(filter.place)
  const category = matchCategory(filter.category)
  const query = filter.query ? normalize(filter.query) : ''

  return items
    .filter((item) => !filter.place || item.place === place)
    .filter((item) => !filter.category || (category !== undefined && item.categories.includes(category)))
    .filter((item) => !filter.status || item.status === filter.status)
    .filter((item) => {
      if (!query) return true
      const haystack = [item.title, item.summary, item.body, item.place, ...item.categories].join(' ').toLowerCase()
      return query.split(/\s+/).every((word) => haystack.includes(word))
    })
    .filter((item) => {
      if (filter.closesWithinDays === undefined) return true
      const next = nextAction(item, now)
      return next !== null && daysUntil(next.due as string, now) <= filter.closesWithinDays
    })
    .sort((a, b) => {
      const aNext = nextAction(a, now)?.due ?? '9999'
      const bNext = nextAction(b, now)?.due ?? '9999'
      return aNext.localeCompare(bNext)
    })
}

export function getItem(slug: string, now: Date = new Date()): CivicItem | undefined {
  return getDataset(now).items.find((item) => item.slug === slug)
}

export function listMeetings(options: { place?: string; daysAhead?: number } = {}, now: Date = new Date()): Meeting[] {
  const place = matchPlace(options.place)
  const horizon = options.daysAhead ?? 30
  return getDataset(now)
    .meetings.filter((meeting) => !options.place || meeting.place === place)
    .filter((meeting) => {
      const days = daysUntil(meeting.startsAt, now)
      return new Date(meeting.startsAt).getTime() >= now.getTime() && days <= horizon
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
}

export interface Deadline {
  slug: string
  title: string
  place: Place
  action: WayToTakePart
  daysLeft: number
}

export function upcomingDeadlines(options: { place?: string; days?: number } = {}, now: Date = new Date()): Deadline[] {
  const horizon = options.days ?? 14
  const place = matchPlace(options.place)
  const result: Deadline[] = []
  for (const item of getDataset(now).items) {
    if (options.place && item.place !== place) continue
    for (const way of item.waysToTakePart) {
      if (!way.due) continue
      const time = new Date(way.due).getTime()
      const daysLeft = daysUntil(way.due, now)
      if (time >= now.getTime() && daysLeft <= horizon) {
        result.push({ slug: item.slug, title: item.title, place: item.place, action: way, daysLeft })
      }
    }
  }
  return result.sort((a, b) => (a.action.due as string).localeCompare(b.action.due as string))
}

/** Changes that have happened by now, newest first, optionally filtered. */
export function changesSoFar(
  filter: { slugs?: string[]; places?: string[]; categories?: string[]; keywords?: string[] } = {},
  now: Date = new Date()
): Change[] {
  const data = getDataset(now)
  const places = (filter.places ?? []).map(matchPlace).filter(Boolean) as Place[]
  const categories = (filter.categories ?? []).map(matchCategory).filter(Boolean) as CategoryKey[]
  const keywords = (filter.keywords ?? []).map(normalize).filter(Boolean)
  const bySlug = new Map(data.items.map((item) => [item.slug, item]))

  return data.changes
    .filter((change) => new Date(change.at).getTime() <= now.getTime())
    .filter((change) => {
      const item = bySlug.get(change.slug)
      if (!item) return false
      if (filter.slugs?.length && !filter.slugs.includes(item.slug)) return false
      if (places.length && !places.includes(item.place)) return false
      if (categories.length && !item.categories.some((category) => categories.includes(category))) return false
      if (keywords.length) {
        const haystack = [item.title, item.summary, change.note].join(' ').toLowerCase()
        if (!keywords.some((keyword) => haystack.includes(keyword))) return false
      }
      return true
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

// ---------------------------------------------------------------------------
// Formatting shared by the web demo and the MCP server
// ---------------------------------------------------------------------------

const arizonaFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', ...options })

const dayFormat = arizonaFormat({ weekday: 'short', month: 'short', day: 'numeric' })
const timeFormat = arizonaFormat({ hour: 'numeric', minute: '2-digit' })

export function formatDay(iso: string): string {
  return dayFormat.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return timeFormat.format(new Date(iso)).replace(':00', '')
}

export function formatWhen(iso: string): string {
  return formatDay(iso) + ', ' + formatTime(iso)
}

export function formatDaysLeft(days: number): string {
  if (days < 0) return 'passed'
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  return 'in ' + days + ' days'
}

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}T/

/** Render a change value; timestamps become Arizona dates. */
export function formatChangeValue(value: string | null): string {
  if (value === null) return ''
  return ISO_PATTERN.test(value) ? formatWhen(value) : value
}

export const CHANGE_LABELS: Record<ChangeKind, string> = {
  new_item: 'New on the board',
  deadline_moved: 'Date moved',
  hearing_added: 'Hearing added',
  time_changed: 'Time changed',
  status_changed: 'Status changed',
  text_amended: 'Text amended',
  document_posted: 'Document posted',
  support_milestone: 'Support milestone',
}
