# TechHunt 2026 — what this is and how it was built

This document explains the site in this folder end to end: where it came
from, what changed, why, what's real vs. placeholder, and how to run it.
It's written for whoever on the team picks this up next — you shouldn't
need to re-derive any of this from the diff.

---

## 1. Where this came from

This is a **fork of `hacktheplot`**, the platform your team built and ran
last year (`../hacktheplot-master/`, originally
`github.com/steakfisher/hacktheplot`, by `@SteakFisher` and
`@TheDevyashSaini`). It was copied wholesale into this new folder rather
than rebuilt from scratch, because it was already a real, working CTF
platform — auth, sequential flag progression, a scoring engine, a live
scoreboard, audio+transcript hint playback, JWT-signed certificates, admin
bulk user upload. None of that engine needed reinventing. What changed is:

- **The visual design** — a full re-theme (see §3).
- **The content** — this year's story (the "Anaya" narrative) seeded in,
  replacing whatever was in last year's database (see §4).
- **One new subsystem** — real per-team SSH shell access for the pwn
  chapter, which hacktheplot didn't have (see §5).

Everything else — the database schema, the login flow, the
flag-submission/progress engine, the scoring formula, the certificate
signing — is untouched, on purpose. If something in those areas seems
oddly specific, it's inherited from last year's app, not new.

## 2. Where the source material lives (outside this folder)

One important thing discovered while building this: the folder you
originally pointed at (`techhunt_2026-main`) turned out to be unrelated
personal files (a manga tracker + an anime image dump), not TechHunt
material. The real material is in its siblings under
`/home/akrist/Desktop/techhunt/`:

| Folder | What it is |
|---|---|
| `techhunt_2026/` | Notion export — the actual story, chapter by chapter, plus a "First Fucks" bonus-challenge brainstorm and kCTF setup notes |
| `hacktheplot-master/` | The platform this site is forked from |
| `drive-download-20260913T181351Z-1-001/` | The real downloadable puzzle assets (stego image, coordinate lists, nested archive, GIF) referenced by the story |
| [`archive/techhunt-2025/`](archive/techhunt-2025/) | Last year's source material — including the buffer-overflow challenge now running inside this site's SSH container |
| `techhunt2024-main/` | Two years stale, different story — not used here |

If you need to re-check or extend the story, `techhunt_2026/` is the
source of truth for narrative text, and `drive-download-.../` for the raw
puzzle files.

## 3. Design system

**The brief** was "look like pwnable.kr and hermes-agent.nousresearch.com."
Those two are very different sites, so here's how they were reconciled —
concretely, not just vibes:

- **From hermes-agent**: the actual *palette*, measured from its live CSS,
  not guessed. Cream canvas (`#fdfdfd`), near-black text (`#1a1a1a`), an
  electric-blue accent (`#0847c4`), and a set of accent chips (yellow,
  orange, sage-green, violet-blue) used for the four story "Acts" below.
  Its fonts are Nous Research's own licensed webfonts and aren't available
  to reuse, so the closest-feeling open substitutes are used instead: **Big
  Shoulders** (condensed display headlines), **Inter** (body/UI),
  **JetBrains Mono** (flag input, `ssh` strings, hex/binary snippets).
- **From pwnable.kr**: the *structure*, not the 2014-era look. Its four
  bracketed difficulty tiers (`[Toddler's Bottle]` etc.) became this site's
  four story **Acts** (`[ Act I — The Archive ]` and so on — see §4), its
  challenge-grid-with-caption convention became the question cards, its
  plain rank table is exactly what the scoreboard already was (no change
  needed there).

All the color tokens live in `src/app/globals.css` under a `--hunt-*`
prefix (canvas, foreground, muted, accent, success, danger, and one
`--hunt-arc-N` chip per Act). This replaces hacktheplot's old
`--halloween-*` theme block, using the exact same "just swap the
variables" mechanism its own code comment invited — nothing structural
changed, just the values. `tailwind.config.ts` maps these to `hunt.*`
utility classes (`bg-hunt-canvas`, `text-hunt-accent`, etc.).

The site is **light-only** — hermes has no dark mode, so the old `.dark`
theme block and every hardcoded `bg-black`/dark-mode class across the app
was removed or replaced page by page (landing, questions list, question
detail, scoreboard, certificate, admin). The one page left alone on
purpose is `/rasputin` (an internal OTP-display helper, unrelated to the
story, explicitly deprioritized — it still looks like the old dark theme).

## 4. The story

The narrative: a detective's decade-long, increasingly disturbing
obsession with a missing classmate, Anaya — told as first-person
audio-log/diary entries, one per chapter, each ending in a flag that's an
obscure psychology term (Paranoia, Lacunae, Phantasm, Anhedonia...).

**Structure on the site:** the 13 promised chapters (0 is a scene-setting
prologue, then a strictly sequential 1→N unlock — solve one to open the
next) are grouped into four Acts, a pwnable.kr-style translation of
difficulty tiers onto this game's linear story:

| Act | Chapters | Chip color |
|---|---|---|
| I — The Archive | 0–3 | yellow |
| II — The Unraveling | 4–7 | orange |
| III — The Static | 8–10 | sage green |
| IV — The Confession | 11+ | violet (the "odd one out" — see below) |

**What's real vs. placeholder** (`src/drizzle/seed/content.ts` has the full
breakdown with citations):

- **Chapters 0, 1, 2, 3, 4, 5, 6, 7, 9, 10** are fully drafted with real
  flags, transcribed directly from the source docs.
- **A correction made while building this**: the source Notion doc's own
  "Flags" index page lists chapter 10's flag as blank and has a separate
  "11. Epicaricacy" entry — which reads at first like a missing 11th
  chapter. But chapter 10's own file ends with an explicit
  `flag: Epicaricacy` line. That's the index mis-numbering itself, not a
  real 12th chapter. This site uses the chapter's own text as the source
  of truth.
- **Chapter 8** ("After Laughter Died") has its narrative text, but no
  flag or challenge was ever designed for it in the source material.
- **The story promises "13 pieces of the truth" / "thirteen discs,"** but
  only 11 chapters (0 through 10) are actually drafted anywhere. That gap
  is real, not something introduced here.

Both gaps are handled the same way: **surfaced, never invented.** Any
chapter without a real flag renders a visible amber "organizer TODO"
banner (`src/components/story-todo-banner.tsx`) instead of a fabricated
answer, and Act IV — which currently holds nothing but a synthetic
"Unwritten Chapters" placeholder row — is marked "incomplete" right on the
questions page. When your writers finish those chapters, just add real
entries to `content.ts` and the banners disappear on their own (the check
is simply "does this question have a flag").

**Two other known gaps**, called out inline in `content.ts` and visible in
the running site:
- Chapter 4's JSFuck payload file was never supplied in the source
  material — there's a placeholder asset row saying so.
- Chapter 7's own text says its final piece must be "reached, not
  searched" — implying a live service — but no such service exists outside
  the real event infra, so it shows a plainly-labeled TBD connection
  string instead of a working link.

## 5. Real SSH shell access (chapter 9 — "When Boundaries Break")

This is the one genuinely new subsystem, not just a re-skin, and it's the
one part of the site with real security implications, so it gets a
detailed writeup.

**What it does**: pwnable.kr's defining mechanic is that you `ssh` into a
box, find a challenge binary sitting there, and exploit it to read a flag.
Chapter 9 already had a real, working buffer-overflow challenge from last
year's archived challenge source (`archive/techhunt-2025/`) — it was previously exposed
over bare `nc`. This site converts it to the authentic SSH-and-explore
experience instead.

**Why per-team containers, not one shared box**: pwnable.kr itself runs a
single shared multi-user server, and its own public credits page lists
*repeated* privilege-escalation vulnerability reports against exactly that
design. Rather than copy that risk, every team here gets its **own**
isolated Docker container with its own `sshd` — there is no shared
filesystem or process table for an escape to matter. Same player
experience, meaningfully safer architecture.

**How the permission boundary actually works** (`docker/techhunt-shell/`):
- A `player` account (unprivileged, real login shell) is what teams SSH in
  as.
- A separate `chal` account owns the challenge binary and the flag file.
  The binary is **setuid** (`chmod 4755`, owned by `chal`); the flag file
  is **mode 400**, also owned by `chal`.
- So: `cat /challenge/ans.txt` as `player` → permission denied. But running
  the setuid binary executes with `chal`'s effective UID, and *its own*
  `fopen("ans.txt")` call succeeds. The only way to the flag is through the
  vulnerability.

**This was actually tested, not just written and assumed to work.** A
throwaway container was built and run locally, and the full attack was
carried out live over a real SSH session:
1. `ssh player@localhost -p <port>` — logged in.
2. `cat /challenge/ans.txt` — confirmed **denied** (the boundary holds).
3. Found the target functions' addresses via `nm` (the binary is compiled
   `-no-pie`, so they're static: `boundaries` at one address, `lines` at
   the next, etc. — one function per flag letter).
4. Sent a crafted `gets()` overflow — 24 bytes of padding, then all 13
   function addresses chained back-to-back (each function's own `ret`
   pops the next address, so one payload walks the whole chain) — through
   that same SSH session into `/challenge/main`.
5. It printed `Letter: d`, `Letter: i`, `Letter: s`... spelling out
   **`disinhibition`** exactly, matching the seeded flag.

A reference solver recording this exact exploit is saved at
`docker/techhunt-shell/solve.py` for your own future verification (not
shipped to players).

**How it's wired into the app**: `src/actions/sshProvision.ts` is a server
action that, the first time a team opens chapter 9 and clicks "Provision my
shell," runs `docker run` with hard resource limits (`--pids-limit 64
--memory 256m --cpus 0.5`) and a freshly generated random password, then
records the connection info in a new `ssh_access` table (password
encrypted at rest with AES-256-GCM, keyed off the same `AUTH_SECRET` used
for session JWTs — see `src/functions/sshCrypto.ts`). The chapter 9 page
shows the resulting `ssh player@host -p port` line and password in a
copy-to-clipboard box (`src/components/ssh-access-panel.tsx`), styled like
hermes' own install-command box. There's also a "reset my sandbox" button
that tears down and re-provisions the container, for when a team wedges
their own shell.

**Deployment note**: this only works if the machine running the Next.js
app itself has Docker CLI/daemon access (it shells out to `docker run`
directly). That's true automatically for local dev; for the real event,
either run the app on a host with Docker access, or move provisioning to a
small sidecar service with the same access — see the comment at the top of
`sshProvision.ts`.

**Explicitly not covered by this subsystem**: the other two kCTF-based
challenges from last year (an SSRF challenge and a "more terminal"
cronjob-timing challenge) are not redeployed here — that's real
Kubernetes/kCTF infrastructure, a separate and fairly involved ops project
on its own, and was called out as out of scope up front. Their pages just
show placeholder connection info.

## 6. Content seeding

All story content lives in one place: `src/drizzle/seed/content.ts`, a
plain typed array — one entry per chapter, each with its title, narrative
text, flag (or `null` for a real gap), point value, and any downloadable
assets. Running `npm run db:seed` (via `src/drizzle/seed/index.ts`) wipes
and re-inserts everything from that file into Postgres, plus creates a dev
admin user. It's safe to re-run after editing content — it upserts by
chapter number rather than duplicating rows.

The real puzzle files (the stego JPG with a hidden EXIF link, the
coordinate lists, the nested 7z archive, the "paranoia" GIF) were copied
from `drive-download-.../` into `public/story-assets/` and are referenced
from `content.ts` by relative URL — swap those for real hosted URLs later
if you want them off the app server.

Two non-sequential "bonus" challenges from the source doc's "First Fucks"
brainstorm (a cookie-decryption challenge, a cronjob-timing terminal
challenge) are seeded as title-only stub rows, clearly separate from the
main numbered chapters — their actual puzzles were never designed in the
source material, so nothing was invented for them either.

## 7. Running it locally

```bash
cd /home/akrist/Desktop/techhunt/techhunt-2026-site
docker compose up -d db        # local Postgres
npm install
cp .env.example .env.local     # then fill in AUTH_SECRET: npx auth secret
npx drizzle-kit push           # create schema
npm run db:seed                # seed the story + a dev admin user
npm run dev
```

Log in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `.env.local`
(defaults: `admin@techhunt.local` / `changeme123`). The dev server this
was verified against is already running at `http://localhost:3000`.

For the SSH challenge: `docker build -t techhunt-shell
docker/techhunt-shell` once, then the "Provision my shell" button on
chapter 9 handles the rest per team.

## 8. What's genuinely unfinished, and whose job it is

- **Chapter 8's flag/challenge** — needs to be designed by the
  writing/challenge team.
- **1–2 more chapters** beyond 10 — the story promises 13, only 11 are
  drafted. Needs writing.
- **Chapter 4's JSFuck payload file** — needs to be supplied.
- **Chapter 7's live service** — needs actual infra once you're ready to
  deploy it; right now it's a labeled placeholder.
- **Real branding** — there's no TechHunt 2026 logo yet; the sidebar shows
  a plain placeholder mark (a blue "26" badge) rather than reusing
  hacktheplot's old logo. Swap `Mark` in `src/components/
  sidebar-component.tsx` once real art exists.
- **Team credits roster** — the sidebar's "Made with ❤️ by" list still
  shows last year's team (Devyash, Jayadeep, Shreetej, Abhijith, Kunj) —
  update `people` in `sidebar-component.tsx` for this year's organizers.
- **Production SSH deployment** — works locally as-is; needs a Docker-
  capable host (or a sidecar) for the real event, per §5.
- **This working tree hasn't been committed** beyond the initial "fork
  hacktheplot" commit — 40+ changed/new files are sitting uncommitted, so
  you can review the diff before it's locked in.

Everything above this line was verified directly — pages rendered and
inspected, the flag-submission transaction replayed against the real
schema, the SSH exploit run live end-to-end, `npm run lint` and `npm run
build` both clean. Nothing here is "should work" — it was checked.
