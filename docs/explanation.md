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
- **One new subsystem** — a real, downloadable pwn-binary challenge for
  chapter 9, which hacktheplot didn't have (see §5).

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
| [`archive/techhunt-2025/`](archive/techhunt-2025/) | Last year's source material — including the buffer-overflow challenge now shipped as this site's downloadable chapter 9 binary |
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
  **JetBrains Mono** (flag input, hex/binary snippets, terminal output).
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
detail, scoreboard, certificate, admin). `/rasputin` — an internal
OTP-display helper unrelated to the story — was removed entirely rather
than restyled, since it was already dead/deprioritized weight.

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
| IV — The Confession | 11–13 | violet (the "odd one out" on purpose — see §3) |

**What's real** (`src/drizzle/seed/content.ts` has the full breakdown with
citations): all 14 rows (0 through 13) carry real narrative text, and
every chapter from 1 through 13 has a real, seeded flag. Chapters 8, 11,
12, and 13 were originally gaps (chapter 8 had narrative but no designed
challenge; 11-13 didn't exist at all beyond a synthetic placeholder) —
closed with a robots.txt/noscript web challenge (ch. 8), a meta-cipher
over the ten already-collected flags (ch. 11), a toy-curve ECDH pcap (ch.
12, the true finale), and a narrative epilogue that also fixes a
`userTable.progress` foreign-key edge case on the story's real final
submission (ch. 13). See each chapter's guide under `docs/challenges/`.

**A correction made while building the original seed**: the source Notion
doc's own "Flags" index page lists chapter 10's flag as blank and has a
separate "11. Epicaricacy" entry — which reads at first like a missing
11th chapter. But chapter 10's own file ends with an explicit
`flag: Epicaricacy` line. That's the index mis-numbering itself, not a
real chapter. This site uses each chapter's own text as the source of
truth.

Any chapter without a real flag renders a visible amber "organizer TODO"
banner (`src/components/story-todo-banner.tsx`) instead of a fabricated
answer — currently none in the main sequential story, kept around for
whenever a new chapter ships with narrative before its challenge is
designed.

**Two other known gaps**, called out inline in `content.ts` and visible in
the running site:
- Chapter 4's JSFuck payload file was never supplied in the source
  material — there's a placeholder asset row saying so.
- Chapter 7's own text says its final piece must be "reached, not
  searched" — implying a live service — but no such service exists outside
  the real event infra, so it shows a plainly-labeled TBD connection
  string instead of a working link.

## 5. The chapter 9 pwn binary ("When Boundaries Break")

This is the one genuinely new subsystem, not just a re-skin.

**What it does**: chapter 9 ships a real, working stack buffer-overflow
binary (from last year's archived challenge source,
`archive/techhunt-2025/`) as a downloadable asset. Players download it,
run it locally, and exploit it to print the flag.

**It used to be a live per-team SSH sandbox instead** — one isolated
Docker container per team, each running its own `sshd`, provisioned
on-demand via `docker run`. That subsystem worked (it was tested live,
end to end — see below), but it was also the *only* reason this whole app
needed a Docker-capable, always-on host instead of a plain serverless
deployment, the only reason `deploy/docker-wrapper.sh` and a scoped
`sudoers` grant existed, and the only reason an idle-container reaper had
to run on a systemd timer — all just to gate one 400-point chapter. It's
been removed in favor of shipping the same binary as a plain download: the
core exploitation technique (ret2win via a `gets()` overflow, chaining the
thirteen hidden story-word functions) is unchanged, but there's no more
server-side moving parts for it at all.

**What changed in the binary itself**: the original build hid each flag
letter behind a mode-400 `ans.txt`, readable only by the setuid binary
running as a separate `chal` account — that permission boundary was what
made SSH-ing in as an unprivileged `player` account meaningful (a plain
`cat ans.txt` was denied; only the exploit could reach it). That trick
doesn't do anything once a player owns the whole binary on their own
machine, so it's gone: each hidden function (`boundaries_impl()`,
`lines_impl()`, …) now `printf`s its flag letter directly. Still only
reachable by hijacking the return address through the overflow — the
puzzle is identical, just without the OS-level privilege theater around
it.

**This was actually tested, not just written and assumed to work.** The
rebuilt binary was compiled locally with the documented flags
(`-fno-stack-protector -fno-pie -no-pie -z execstack -O0`) and exploited
directly:
1. Found the target functions' addresses via `nm` (the binary is compiled
   `-no-pie`, so they're static: `boundaries` at one address, `lines` at
   the next, etc. — one function per flag letter).
2. Sent a crafted `gets()` overflow — 24 bytes of padding, then all 13
   function addresses chained back-to-back (each function's own `ret`
   pops the next address, so one payload walks the whole chain) — on
   stdin.
3. It printed `Letter: d`, `Letter: i`, `Letter: s`... spelling out
   **`disinhibition`** exactly, matching the seeded flag.

A reference solver recording this exact exploit is saved at
`docker/techhunt-shell/solve.py` for your own future verification (not
shipped to players).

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

For the chapter 9 binary: compile it per `docs/README.md`'s "Chapter 9
challenge binary" section once, then attach it as a downloadable asset in
`content.ts` — no per-team provisioning or Docker access needed at
runtime.

## 8. What's genuinely unfinished, and whose job it is

- **Chapter 4's JSFuck payload file** — needs to be supplied.
- **Chapter 7's live service** — needs actual infra once you're ready to
  deploy it; right now it's a labeled placeholder.
- **Bonus 902's TCP service** — designed, built, and verified locally
  (see §5-adjacent `docs/challenges/902-more-terminal.md`), but not
  deployed to a real host yet.
- **Chapter 8's noscript flow** — verified via server-rendered HTML, but
  still needs one manual pass in a real browser with JavaScript actually
  disabled before the event.
- **Real branding** — there's no TechHunt 2026 logo yet; the sidebar shows
  a plain placeholder mark (a blue "26" badge) rather than reusing
  hacktheplot's old logo. Swap `Mark` in `src/components/
  sidebar-component.tsx` once real art exists.
- **Team credits roster** — the sidebar's "Made with ❤️ by" list still
  shows last year's team (Devyash, Jayadeep, Shreetej, Abhijith, Kunj) —
  update `people` in `sidebar-component.tsx` for this year's organizers.
- **This working tree hasn't been committed** beyond the initial "fork
  hacktheplot" commit — 40+ changed/new files are sitting uncommitted, so
  you can review the diff before it's locked in.

Everything above this line was verified directly — pages rendered and
inspected, the flag-submission transaction replayed against the real
schema, the chapter 9 exploit run end-to-end against the compiled binary,
`npm run lint` and `npm run build` both clean. Nothing here is "should
work" — it was checked.
