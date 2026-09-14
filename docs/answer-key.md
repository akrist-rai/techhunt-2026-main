# TechHunt 2026 — Answer Key

Quick-reference flag list for organizers/help-desk during the live event.
For story text, hints, and how each flag is derived, see
[`story-and-challenges.md`](story-and-challenges.md). Source of truth for
what actually gets seeded is
[`src/drizzle/seed/content.ts`](../src/drizzle/seed/content.ts) — if this
file and that one ever disagree, `content.ts` wins.

**Submission is exact-match, case-sensitive** (`src/actions/flagSubmit.ts`:
`question.flag !== flag`) — no trimming, no `techhunt{...}` wrapper. Type
flags below exactly as shown, including capitalization.

## Main story (sequential — solving *n* unlocks *n+1*)

| # | Title | Act | Points | Flag | Notes |
|---|---|---|---|---|---|
| 0 | Introduction | I | 0 | *(none — no puzzle)* | |
| 1 | The Faceless Archive | I | 100 | `Paranoia` | ⚠️ puzzle's own output is lowercase `paranoia` — see casing note below |
| 2 | Lines between the Lost | I | 150 | `Lacunae` | |
| 3 | Fragments in Static | I | 150 | `Phantasm` | |
| 4 | Truth In Lies | II | 200 | `Anhedonia` | asset (JSFuck payload) not yet supplied |
| 5 | Broken Light Trails | II | 200 | `Oneirophrenia` | physical; intermediate keyword on printout: `Palimpsest` |
| 6 | The Suffocated Truth | II | 250 | `Dissonance` | ⚠️ puzzle's own output is lowercase `dissonance` — see casing note below |
| 7 | A Hollow Equation | II | 250 | `Monomania` | last answer into the (undeployed) service: `nihilism` |
| 8 | After Laughter Died | III | 250 | **none — 🔴 not designed yet** | no flag exists; don't accept anything here |
| 9 | When Boundaries Break | III | 400 | `Disinhibition` | ⚠️ puzzle's own output is lowercase `disinhibition` — see casing note below |
| 10 | The Endless Whisper | III | 300 | `Epicaricacy` | mechanism not fully designed; asset missing |
| 11 | The Unwritten Chapters | IV | 0 | **none — synthetic placeholder, not a real chapter** | |

**Total (chapters with a real flag, 1–10 excluding 8):** 2,000 pts
**Total including chapter 8's score with no flag wired up:** 2,250 pts

## Bonus ("First Fucks" — non-sequential, not gated by progress)

| # | Title | Points | Flag | Notes |
|---|---|---|---|---|
| 901 | Secret Cookie | 50 | **none — 🔴 not designed yet** | concept only: encrypt a flag into a cookie |
| 902 | More Terminal | 50 | **none — 🔴 not designed yet** | kCTF stub exists in [`archive/techhunt-2025`](archive/techhunt-2025/), not wired into this site |

## Flags, plain list (copy/paste)

```
1  Paranoia
2  Lacunae
3  Phantasm
4  Anhedonia
5  Oneirophrenia
6  Dissonance
7  Monomania
8  (none)
9  Disinhibition
10 Epicaricacy
11 (none)
```

## ⚠️ Casing note — read before the event

Three chapters hand the player their answer *directly*, in lowercase, as
literal output of solving the puzzle (a GIF's own caption, a fully
unpacked archive's plaintext, a pwn exploit's own printout) — but the
seeded flag is capitalized. Since the check is exact-match and
case-sensitive, a correct solve types the **lowercase** version and will
currently be rejected:

| # | Player will likely type | DB expects |
|---|---|---|
| 1 | `paranoia` | `Paranoia` |
| 6 | `dissonance` | `Dissonance` |
| 9 | `disinhibition` | `Disinhibition` |

Until this is fixed in code (either make `flagSubmit.ts` case-insensitive,
or normalize the puzzle output/instructions to the capitalized form),
**help-desk staff should manually accept the lowercase form** for these
three chapters if a team reports "wrong answer" with an otherwise-correct
flag. Full detail in `story-and-challenges.md`, Appendix A.
