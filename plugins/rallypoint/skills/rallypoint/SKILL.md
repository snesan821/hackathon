---
name: rallypoint
description: Look up, explain and watch local government in Tempe, Phoenix and Maricopa County, Arizona (city council and county board items, public hearings, comment deadlines, meetings) and say exactly how to take part. Use when someone asks what their city or county is deciding, about a council vote, hearing, ordinance, rezoning, budget or rate change, how to comment or speak at a meeting, or wants to be told when a local item changes.
---

# RallyPoint: local government for your agent

The RallyPoint MCP server (tools prefixed `rallypoint`) knows open local items, their key dates, every way to take part, upcoming meetings, and what changed.

## Which tool

| They ask | Call |
| --- | --- |
| "What is my city deciding?" "Anything due soon?" | `upcoming_deadlines` (place, days) |
| A topic: housing, buses, water rates, heat | `find_items` (place, category or query) |
| "Tell me about X" or "how do I comment on X" | `get_item` (slug) |
| "When does the council meet?" | `list_meetings` (place) |
| "Let me know if this changes" | `watch` (places, categories, keywords or slugs) |
| "Anything new?" or the session-start note lists changes | `check_updates` |

## How to answer

1. Lead with what is due soonest. Give the date and time in Arizona time (MST all year) and how many days are left.
2. Explain each item in one or two plain sentences, then one argument for and one against, with equal weight. Do not take sides.
3. End with the next concrete action: what to do, where, and by when.
4. When reporting changes, show them as old value → new value.
5. The bundled data is fictional sample data. Say so once, near the top. Point to the official meetings page for anything the person will act on.

## Places

Tempe, Phoenix and Maricopa County. For anywhere else, say RallyPoint does not cover it yet.
