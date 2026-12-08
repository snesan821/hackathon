# RallyPoint design

The web app is a community board. Every item is a flyer pinned to it, and every way to take part is a tear-off tab at the bottom of the flyer. Tear one off and it goes on your wall.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `ink-950` | #0F1216 | Text, the app rail, the landing ground |
| `board` | #E9ECF0 | Page ground inside the app |
| `paper` | #FFFFFF | Flyers and panels |
| `signal-500` | #FF6B1A | Actions only: primary buttons, pins, the active nav mark. Never decoration |
| `signal-600`, `signal-700` | #C94A00, #A33C00 | Signal-colored text on paper and on the board |
| `stock-*` | 12 colors | One copier-paper color per topic: the strip on top of a flyer, the badge, the issue hero |

Text on any stock color is `ink-950` (7.1:1 to 13.6:1). Deadlines within 3 days turn red-700, so urgency never depends on the signal color.

## Type

- Display: Archivo with its width axis. `wdth-62` for page titles in capitals, `wdth-75` for flyer and section titles, both with a little extra word spacing so condensed words don't run together.
- Body: Public Sans. Reading text at 16 to 18px; flyer summaries and meta at 13 to 15px.
- Kickers: 12px semibold capitals with 0.08em tracking. Labels, never sentences.

## Shape

- 4px corners everywhere. Dashed perforations separate a flyer's body from its tabs.
- Three shadows: `paper` (resting), `lift` (hover and phone hero cards), `pinned` (flyers on the dark landing board).
- Pins: an orange dot at the top center of a pinned flyer or wall tab.

## Layout

- App: a 256px ink rail on desktop; on phones, a top bar and a four-item tab bar.
- Every responsive grid starts at `grid-cols-1` so long words can't widen the page on a phone.
- Phone filters: places as one row of chips, topics as a native select.

## Motion

- `rise` (480ms) staggers flyers in on load; `fill` grows progress bars; `tear` tilts a tab as it's taken.
- All of it stops under `prefers-reduced-motion`.

## Words

- Plain words, short sentences, the deadline and the next step first.
- Sample data is fictional and says so on every screen that shows it.
