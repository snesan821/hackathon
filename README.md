# RallyPoint

RallyPoint helps residents discover local proposals and find ways to take part in Tempe, Phoenix, and Maricopa County, Arizona.

![RallyPoint issue browser with three fictional proposals](docs/rallypoint-demo.png)

Built at ASU's Claude Builder Club Hackathon in March 2026.

## Run locally

Use Node 22. From the directory that contains the clone, run these commands.

```bash
cd hackathon
corepack pnpm install --frozen-lockfile
corepack pnpm run dev:mock
```

Open the local URL printed by Next.js. It redirects to `/demo`, where you can filter the sample proposals by location. The demo is read-only and runs without service keys.

## How it works

The full app uses location and interests to personalize an issue feed. Residents can read plain-language summaries, save and discuss issues, take action, and review participation history. PostgreSQL stores issues and activity. Redis caches reads.

For the full app, copy [.env.example](.env.example) to `.env`. Configure PostgreSQL, Redis, and Clerk. Use `corepack pnpm run prisma:push` on a local database, then run `corepack pnpm run dev`. AI summaries and moderation use an Anthropic key.

The optional TinyFish seed script resets the configured database. With `TINYFISH_API_KEY` blank, the script uses bundled civic data.

## Stack

TypeScript, Next.js, React, Tailwind CSS, Prisma, PostgreSQL, Redis, Clerk, and the Anthropic SDK.

## Team

- Sri Nesan (git author `snesan821`)
- George J.
- Allan Binu
- Kaustav Kalra

part of Drumlin Commons · installs and custom builds: [drumlinlabs.si](https://drumlinlabs.si/?ref=gh-rallypoint)
