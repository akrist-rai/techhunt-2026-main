
# TechHunt 2026

A detective-noir CTF: 13 chapters, one story about a missing classmate
named Anaya, and a scoring/progression engine forked from
[hacktheplot](https://github.com/steakfisher/hacktheplot) — last year's
platform, built by `@SteakFisher` and `@TheDevyashSaini`. This fork keeps
that data model, auth, scoring and certificate engine, and gives it a new
look (pwnable.kr's challenge-grid/tier conventions, hermes-agent's light
type/color system) plus a real downloadable pwn binary challenge.

## Features

- Sequential story: solve chapter *n* to unlock chapter *n+1*, grouped into
  four "Acts" on the questions page
- Per-question asset attachments (images, text, archives, audio+transcript)
- A real ret2win stack-buffer-overflow binary for chapter 9 — download it,
  run it locally, no live infra required (see `docker/techhunt-shell/challenge/`)
- Harmonic-decrement scoring, realtime scoreboard + progression graphs
- JWT-signed certificates, admin bulk user upload

## Story & challenge documentation

[`docs/story-and-challenges.md`](docs/story-and-challenges.md) has the
full organizer reference: every chapter's story text, what the player
actually has to do, assets, draft hints, and the flag.

## Known content gaps (intentional, not bugs)

Chapters 4, 5, 7, and 10 don't have a fully built asset/service yet — the
running site shows an explicit "organizer TODO" banner on any chapter
with no flag wired up (none currently, in the main sequential story) and
`content.ts`'s comments flag the rest inline. See
`src/drizzle/seed/content.ts` for the full breakdown of what's drafted vs.
still needed, and `docs/challenges/README.md`'s status table for a
per-chapter summary.

## Local setup

```bash
docker compose up -d db          # local Postgres
npm install
cp .env.example .env.local       # then fill in AUTH_SECRET: npx auth secret
npx drizzle-kit push             # create schema
npm run db:seed                  # seed story content + a dev admin user
npm run dev
```

Log in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `.env.local`
(defaults: `admin@techhunt.local` / `changeme123`).

### Chapter 9 challenge binary

```bash
gcc -fno-stack-protector -fno-pie -no-pie -z execstack -O0 \
  -o docker/techhunt-shell/challenge/main docker/techhunt-shell/challenge/main.c
```

The compiled binary is a static asset (see `content.ts`'s chapter 9 entry)
players download and exploit locally — no server-side provisioning, no
Docker/SSH infra required.

## Environment variables

See `.env.example` for the full list with explanations —
`DATABASE_URL`, `AUTH_SECRET`, `GOOGLE_ACCOUNT_EMAIL`/`GOOGLE_APP_PASSWORD`
(optional locally), `UPLOADTHING_TOKEN`, `NEXT_PUBLIC_LOCKUP_TIME`, `HOST`,
`SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`.

## Deploying for a live event

[`docs/deployment.md`](docs/deployment.md) is the full runbook for running
this for a real event (verified against a 200-participant capacity plan) —
free-tier VM setup, TLS, systemd services, CI/CD, backups, load testing, and
a day-of checklist.

## What's not built here

Live infra for the other network-service challenges (SSRF, chapter 7's
service) — those show placeholder connection info. Bonus 902 ("More
Terminal") is fully designed and verified locally but not yet deployed to
a real host — see `docs/challenges/902-more-terminal.md`.

## Support Us

We accept payments in
- Cash
- Credit/Debit card
- UPI
- Crypto (anything musk or tate endorses)
- Organs
