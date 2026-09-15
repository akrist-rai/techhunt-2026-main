# TechHunt 2026 — Answer Key

Quick-reference flag list for organizers/help-desk during the live event.
For story text, hints, and how each flag is derived, see
[`story-and-challenges.md`](story-and-challenges.md). Source of truth for
what actually gets seeded is
[`src/drizzle/seed/content.ts`](../src/drizzle/seed/content.ts) — if this
file and that one ever disagree, `content.ts` wins.

**Submission is trimmed and case-insensitive** (`flagMatches()` in
`src/lib/game/flagMatch.ts`) — no `techhunt{...}` wrapper, but
capitalization and stray whitespace don't matter. Flags below are shown in
their canonical (seeded) casing for reference.

## Main story (sequential — solving *n* unlocks *n+1*)

| # | Title | Act | Points | Flag | Notes |
|---|---|---|---|---|---|
| 0 | Introduction | I | 0 | *(none — no puzzle)* | |
| 1 | The Faceless Archive | I | 100 | `Paranoia` | puzzle's own output is lowercase `paranoia` — accepted (case-insensitive) |
| 2 | Lines between the Lost | I | 150 | `Lacunae` | |
| 3 | Fragments in Static | I | 150 | `Phantasm` | |
| 4 | Truth In Lies | II | 200 | `Anhedonia` | asset (JSFuck payload) not yet supplied |
| 5 | Broken Light Trails | II | 200 | `Oneirophrenia` | physical; intermediate keyword on printout: `Palimpsest` |
| 6 | The Suffocated Truth | II | 250 | `Dissonance` | puzzle's own output is lowercase `dissonance` — accepted (case-insensitive) |
| 7 | A Hollow Equation | II | 250 | `Monomania` | last answer into the (undeployed) service: `nihilism` |
| 8 | After Laughter Died | III | 250 | `Sonder` | robots.txt / noscript web challenge — needs live-browser QA before launch |
| 9 | When Boundaries Break | III | 400 | `Disinhibition` | downloadable pwn binary (no SSH/live infra); puzzle's own output is lowercase `disinhibition` — accepted (case-insensitive) |
| 10 | The Endless Whisper | III | 300 | `Epicaricacy` | mechanism not fully designed; asset missing |
| 11 | Ten Locks, One Key | IV | 350 | `Hiraeth` | Vigenère cipher keyed by chapters 1-10's flags' first letters |
| 12 | Thirteen Pieces | IV | 450 | `Apophenia` | toy-curve ECDH pcap; recover shared secret, decrypt AES-GCM payload |
| 13 | What's Left | IV | 100 | `Solace` | epilogue; flag given directly in the text, no puzzle |

**Total (all chapters with a real flag, 1–13):** 3,150 pts

## Bonus ("First Fucks" — non-sequential, not gated by progress, submitted via `bonusFlagSubmit.ts`)

| # | Title | Points | Flag | Notes |
|---|---|---|---|---|
| 901 | Secret Cookie | 50 | `Impostor` | JWT `alg:none` privilege escalation at `/bonus/secret-cookie` |
| 902 | More Terminal | 50 | `Vigilance` | isolated TCP service, round-robin flag broadcast; needs live deployment |

## Flags, plain list (copy/paste)

```
1  Paranoia
2  Lacunae
3  Phantasm
4  Anhedonia
5  Oneirophrenia
6  Dissonance
7  Monomania
8  Sonder
9  Disinhibition
10 Epicaricacy
11 Hiraeth
12 Apophenia
13 Solace

Bonus 901  Impostor
Bonus 902  Vigilance
```

