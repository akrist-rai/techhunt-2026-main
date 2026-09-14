
# TechHunt 2026

A detective-noir CTF: 13 chapters (11 currently drafted), one story about a
missing classmate named Anaya, and a scoring/progression engine forked from
[hacktheplot](https://github.com/steakfisher/hacktheplot) — last year's
platform, built by `@SteakFisher` and `@TheDevyashSaini`. This fork keeps
that data model, auth, scoring and certificate engine, and gives it a new
look (pwnable.kr's challenge-grid/tier conventions, hermes-agent's light
type/color system) plus a real per-team SSH shell-access challenge.

## Features

- Sequential story: solve chapter *n* to unlock chapter *n+1*, grouped into
  four "Acts" on the questions page
- Per-question asset attachments (images, text, archives, audio+transcript)
- Real pwnable.kr-style SSH shell access for chapter 9 — one isolated Docker
  container per team, not a shared box (see `docker/techhunt-shell/`)
- Harmonic-decrement scoring, realtime scoreboard + progression graphs
- JWT-signed certificates, admin bulk user upload

## Story & challenge documentation

[`docs/story-and-challenges.md`](docs/story-and-challenges.md) has the
full organizer reference: every chapter's story text, what the player
actually has to do, assets, draft hints, and the flag — including a few
QA findings (a flag-casing bug affecting 3 chapters) found by actually
solving the shipped puzzles end to end.

## Known content gaps (intentional, not bugs)

Chapter 8 and the closing chapter(s) beyond 10 don't have a designed
flag/challenge yet — the running site shows an explicit "organizer TODO"
banner on those rather than a fake flag. See `src/drizzle/seed/content.ts`
for the full breakdown of what's drafted vs. still needed.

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

### SSH challenge container (chapter 9)

```bash
docker build -t techhunt-shell docker/techhunt-shell
```

Provisioning (spinning up a per-team container) happens from the chapter 9
page via `src/actions/sshProvision.ts`, which shells out to `docker run` —
the app server needs Docker CLI/daemon access. See that file's header
comment for the production deployment note.

## Environment variables

See `.env.example` for the full list with explanations —
`DATABASE_URL`, `AUTH_SECRET`, `GOOGLE_ACCOUNT_EMAIL`/`GOOGLE_APP_PASSWORD`
(optional locally), `NEXT_PUBLIC_LOCKUP_TIME`, `HOST`,
`SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`, `SSH_HOST`.

## Deploying for a live event

[`docs/deployment.md`](docs/deployment.md) is the full runbook for running
this for a real event (verified against a 200-participant capacity plan) —
free-tier VM setup, TLS, systemd services, CI/CD, backups, load testing, and
a day-of checklist.

## What's not built here

Live infra for the other network-service challenges (SSRF, "more
terminal") — those show placeholder connection info; only the SSH
shell-access subsystem for chapter 9 is real. The two "First Fucks" bonus
challenges are seeded as title-only stubs, not implemented.

## Support Us

We accept payments in
- Cash
- Credit/Debit card
- UPI
- Crypto (anything musk or tate endorses)
- Organs
