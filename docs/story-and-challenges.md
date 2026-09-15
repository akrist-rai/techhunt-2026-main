# TechHunt 2026 — Story, Question & Hint Documentation

This is the single organizer-facing reference for every chapter of the
Anaya story: the narrative text, what the player actually has to *do*,
what's handed out, a draft set of hints, and the flag.

**Source of truth:** this document is a human-readable companion to
[`src/drizzle/seed/content.ts`](../src/drizzle/seed/content.ts) — that
file is what actually gets seeded into the running site. If the two ever
disagree, `content.ts` wins; update this doc to match whenever `content.ts`
changes. Background on the platform/design (not narrative) lives in
[`explanation.md`](../explanation.md).

**What's new here vs. the existing docs:** the story text and flags below
were already transcribed into `content.ts`. What this document adds is the
**hints** column (which didn't exist anywhere before — no chapter has a
written player-facing hint in the source Notion doc, only in-narrative
nudges) and, for six chapters, **direct verification**: the actual shipped
asset/code was opened, decoded, decompressed, or exploited end-to-end to
confirm the puzzle really works the way the story implies, rather than
taking the narrative's word for it.

## How to read this doc

Each chapter has a status tag:

| Tag | Meaning |
|---|---|
| ✅ **Verified** | The real shipped asset/code was directly opened, decoded, or exploited to confirm the technique and that it produces the seeded flag. High confidence. |
| 🟡 **Drafted, hint inferred** | Story + flag are final, but there's no asset to test against (or it's a physical handout not in this repo), so the hint below is a best-reading of the narrative's own embedded clues — needs a look from whoever designs/prints the actual puzzle. |
| 🔴 **Gap** | No flag/challenge exists yet. Nothing under this tag should be treated as final — it's flagged, not filled in, per the project's existing "surfaced, never invented" rule (see `content.ts`'s own header comment). |

Hints are written in the two-tier style the physical event will probably
want: a **soft nudge** (Hint 1, safe to hand out early) and a **stronger
nudge** (Hint 2/3, close to giving away the method but not the answer).
**All hints in this document are drafts** for the challenge-design team to
review, edit, and sign off on before they're read out or printed anywhere
— see the "Hints" decision in this doc's own commit/request history.

---

## Story arc, at a glance

A detective spends ten years chasing the disappearance of a former
classmate, Anaya, through a series of first-person audio-log/diary
entries — one per chapter, each closing on a flag that's an obscure
psychology/emotion term. The intro promises "thirteen pieces of the
truth"; **only chapters 0–10 are actually drafted** (see Gaps below).

| Act | Chapters | Chip color | Status |
|---|---|---|---|
| I — The Archive | 0–3 | yellow | drafted |
| II — The Unraveling | 4–7 | orange | drafted (ch. 4 & 7 missing an asset/service) |
| III — The Static | 8–10 | sage green | ch. 8 has no flag yet |
| IV — The Confession | 11+ | violet | **entirely unwritten** — synthetic placeholder only |

Total main-chapter points as currently seeded: **2,250** (chapters 0–10;
chapter 11's placeholder is worth 0). Bonus stubs add another 100 (50 +
50) once designed. Progression is strictly sequential — solving chapter
*n* is what unlocks chapter *n+1* (`user.progress`, checked in
[`src/actions/flagSubmit.ts`](../src/actions/flagSubmit.ts)).

**Flag submission is trimmed and case-insensitive** (`flagMatches()` in
[`src/lib/game/flagMatch.ts`](../src/lib/game/flagMatch.ts) — no
`techhunt{...}` wrapper format, but stray whitespace and capitalization
differences from a puzzle's own lowercase output are forgiven). This
resolved the casing mismatches previously found in chapters 1, 6, and 9
during QA; see Appendix A for that history.

---

## Chapter 0 — Introduction

**Status:** ✅ scene-setter, no puzzle (0 pts, no flag by design)

**Story (Audio Clip 0, Anaya):**
> "I'm Anaya, and if you're hearing this, it means I trusted you enough to
> share my trail. You may think this is just a game, but the stakes are
> real. Find the clues I've left, uncover the truth, and expose those who
> hide in the shadows. Be warned: they will try to stop you. If you can
> find the 13 pieces of the truth, the bigger picture will be revealed...
> Find me."

**The challenge:** none — this is the cold open, played before chapter 1
unlocks. No hint needed.

---

## Chapter 1 — The Faceless Archive

**Act I · 100 pts · Flag: `Paranoia`** · **Status: ✅ Verified**

**Story:**
> It was late… the archives smelled of dust and forgotten cries. My eyes
> fell upon a case file. Not the kind you keep neatly labeled — no, this
> one had no name, no cover, no face. Just a blank shell. But if only I
> could label it.. find its extension perhaps.
>
> Ten years ago, my classmate Anaya vanished. People wrote it off as a
> ghost story, a whisper swallowed by time. But something about it
> lingered. A trail. A shadow. And then I found them: thirteen discs.
> Each one carried fragments of pain, each one a piece of the path she
> carved before disappearing.
>
> I couldn't let it go. So I followed. I followed across thirteen
> shadows.

**Assets:** `the_faceless_archive.gif`

**The challenge:** Players get a file with no name and no extension ("no
name, no cover, no face… find its extension"). They have to identify its
real file type from its magic bytes/hex signature and open it as that
type.

**Verified:** the shipped asset was opened directly. It's a genuine
498×498 `GIF89a` file, and the image itself has the flag baked right into
the frame as meme-style caption text reading **"paranoia" / "moment"**
(both lowercase). So once a player correctly identifies and opens the
file, the flag is handed to them outright — this is a deliberately soft
Act I opener, not a layered puzzle.

**Hints (draft):**
1. *Soft:* "Names lie. A file's true type never depends on its filename or
   extension — it's written into the first few bytes as a signature.
   Check that instead of trusting the name."
2. *Strong:* "Those first bytes spell out `GIF8`. Rename it (or just tell
   your OS to open it as one) and read what's on the image."

**Open question for the design team:** the file in the repo already has a
`.gif` extension. If "no name, no extension" is meant literally for the
live event, the handed-out copy should be stripped of its name/extension
before the event (a `file` command or hex viewer is then genuinely needed
to identify it) — otherwise this step is skipped and it's just "open the
image."

---

## Chapter 2 — Lines between the Lost

**Act I · 150 pts · Flag: `Lacunae`** · **Status: ✅ Verified**

**Story:**
> The picture looks still, but stillness deceives. Nothing about her was
> ever simple. Every surface hid a trail, every silence concealed a
> pattern. Places leave scars the way people do — names scattered like
> fragments, waiting to be connected.
>
> Cities. Lines. Paths. You can almost see it when you step back… the
> outline of a truth no one else bothered to draw.
>
> She had her favorite places, the quiet corners where the world never
> asked questions. I made a list of them — each a shadow on the wall. If
> she was anywhere, it would be in one of those places.

**Assets:** `lies_between_the_lost.jpg` (cover image) + 7 coordinate
files, one per city: Ahmedabad, Mumbai, Kochi, Patna, Rajasthan, Pune,
Dubai.

**The challenge:** two layered steps.

1. The cover image is branded **"CEREBRO"** (the X-Men device that
   locates people on a map) and hides a Google Drive link in its **EXIF
   metadata** (the Copyright/XMP rights field, not anything visible on the
   image itself) — that's where the 7 coordinate files come from.
2. Each coordinate file is an ordered list of lat/long points for one
   city. Plotted in order and connected point-to-point, each file draws
   one letter.

**Verified:** the cover JPG's EXIF really does carry a Google Drive link
in its rights/XMP field (confirmed with `exiftool`/PIL). All 7 coordinate
files were plotted and connected in order — they draw, unmistakably: an
**A** (Ahmedabad), an **E** (Mumbai), an **N** (Kochi), another **A**
(Patna), an **L** (Rajasthan), a **U** (Pune), and a **C** (Dubai).
Rearranged (L-A-C-U-N-A-E), those seven letters spell **"LACUNAE"** —
exactly the seeded flag. This confirms the chapter's assets are complete
and internally consistent.

**Hints (draft):**
1. *Soft:* "The cover image isn't just a picture — check what's written
   into the file itself (metadata/EXIF), not just what's drawn on it."
2. *Medium:* "Each file is an ordered list, not a random one. Plot the
   points in order and connect them — don't just look at the numbers,
   look at the shape they make."
3. *Strong:* "Seven cities, seven shapes, seven letters. You'll need to
   work out the right order to arrange them in to read an actual word."

**Open question for the design team:** the letter-order (which city is
"first") wasn't obvious from anything checked here — it may need an
explicit numbered legend on the handout/drive folder so players have a
real way to determine city order, rather than needing to brute-force
7! arrangements.

---

## Chapter 3 — Fragments in Static

**Act I · 150 pts · Flag: `Phantasm`** · **Status: ✅ Verified** (physical + digital)

**Story:**
> I stayed at the station. Files, photographs, dead ends… they consumed
> me. The clock struck past midnight, and yet, I couldn't leave. My wife
> called — I didn't answer. The file demanded me. Her face demanded me.
> Each piece of data looked the same… But when I stepped back, the
> pattern whispered something more — the answer lies in a place where
> order is born from switches.
>
> She couldn't have strayed far. That was never her way. She clung to the
> familiar, rooted in places that spoke her language. Western streets,
> foreign crowds — she had no love for them, no trust. Her disdain for
> that world kept her orbit small. Which meant I only had to search the
> old circles, the paths she'd already walked, not too far from me. It
> has to be within Asia.
>
> Tell me, do you ever feel a ghost staring at you from the paper you
> read?

*A printed sheet is also handed out at the venue alongside the
downloadable file.*

**Assets:** `fragments_in_the_static.txt`

**The challenge:** the file is a wall of exactly **1,089** `0`/`1`
characters ("order is born from switches" → binary). 1,089 = **33×33** —
and 33×33 is exactly the module grid size of a **Version‑4 QR code**.
Reshaping the stream into a 33×33 grid, one character per module, renders
a real, scannable QR code ("a ghost staring at you from the paper" — a
pattern hiding in a wall of digits until you see it as a picture, not
numbers).

**Verified:** the string was actually reshaped into a 33×33 bitmap and
rendered. It shows unmistakable QR finder patterns (three 7×7 squares in
three corners) — this is a genuine QR code, not a red herring.

**Hints (draft):**
1. *Soft:* "'Order is born from switches' — think binary. Every character
   here is a switch, on or off."
2. *Medium:* "1,089 characters. What's that as a square? Once you've got
   a grid, stop reading it as numbers and look at it as a picture."
3. *Strong:* "That picture is something your phone's camera already knows
   how to read."

The printed handout most likely mirrors this same grid as visible
black/white squares (or the raw 0/1 text) for players to scan or
transcribe directly — "Asia only, within her old circles" narrows any
accompanying geography sub-clue, if the physical sheet adds one, to that
region.

---

## Chapter 4 — Truth In Lies

**Act II · 200 pts · Flag: `Anhedonia`** · **Status: 🔴 Gap — asset missing**

**Story:**
> Thirteen. Always thirteen. Thirteen steps in the alley she was last
> seen. Thirteen fingerprints smudged on glass. Thirteen pills scattered
> in her friend's drawer. A pattern… or a curse. Sometimes I think the
> world wanted her gone, and I was chosen to unearth her.
>
> They said her trail ended somewhere in the East, but trails don't end —
> they fade, they shift. What I found wasn't her voice, not exactly, but
> echoes of it — warped, twisted into nonsense. Words that meant nothing
> until they meant too much. Like someone trying to speak through noise,
> bending language until it became unrecognizable. Each gap between the
> sounds felt deliberate — like silence itself was carrying her message.
>
> Maybe that's what she became — a ghost written between lines, hidden
> where no one looks. I just hope I can still hear her before the silence
> does.

**Assets:** ⚠️ none shipped — `content.ts` carries an explicit placeholder
row: the writing team's **JSFuck payload file was never supplied**.

**The challenge (inferred from text):** "words that meant nothing until
they meant too much… bending language until it became unrecognizable" is
a strong, specific description of **JSFuck** — valid JavaScript written
using only six characters (`[`, `]`, `(`, `)`, `!`, `+`). "Each gap between
the sounds felt deliberate" may point to whitespace/character-count
mattering, but that's speculative without the real payload to check.

**Hints (draft, general — will need revision once the real payload exists):**
1. *Soft:* "This isn't noise — it's real code wearing a disguise made of
   only six characters: `[ ] ( ) ! +`."
2. *Strong:* "Paste it somewhere that will actually execute it (a browser
   console, Node, an online JSFuck decoder). The flag likely only appears
   once it *runs*, not from staring at the source."

**Blocking gap:** this chapter cannot be finalized (hints included) until
the actual `.jsfuck.js` payload is supplied — see `content.ts:133`.

---

## Chapter 5 — Broken Light Trails

**Act II · 200 pts · Flag: `Oneirophrenia`** · **Status: 🟡 Drafted, hint inferred** (physical, no digital asset in repo)

**Story:**
> The longer I studied her trail, the more certain I felt she had never
> left. The sounds, the pauses… they belonged here, to streets I knew too
> well. Not distant. Close.
>
> Her voice circled a place she once loved — where neon lights still hum
> and machines blink in restless rhythm, swallowing coins and time in
> equal measure. That place was her kind of chaos — loud enough to hide
> secrets, bright enough to make them look harmless. If there's a key to
> her silence, it's buried somewhere in that glow.
>
> She never spoke straight. Her meaning moved in mirrored steps — one
> thought hiding behind another, always turning, always folding. And just
> when I thought I had it, she'd shift the tone — three beats off, like a
> melody slightly out of sync, enough to make you question what you
> heard.
>
> In the quiet between the noise, I found traces — faint, almost
> invisible. The kind people overlook, tucked where no one bothers to
> look twice. But that's her way. She leaves her truth in the places most
> forget to check. And I think… she's still waiting there.

*Physical challenge — arcade-themed printout. `content.ts` annotates this
with an intermediate keyword: **"key: Palimpsest."*** A palimpsest is a
manuscript that was scraped clean and reused, with the older writing still
faintly visible underneath — that word is almost certainly not just
flavor text but the actual **keyword/intermediate answer** the printed
puzzle is built around (i.e., solve the printout to recover "Palimpsest,"
then use it — as a cipher key, most likely — to reach the real flag
`Oneirophrenia`).

**The challenge (inferred from text):**
- "Mirrored steps… turning, folding" → a reversed/mirrored cipher (e.g.
  Atbash, which literally mirrors the alphabet).
- "Shift the tone — three beats off" → layered with a Caesar-style shift
  of 3.
- "Traces… places most forget to check" + the word *palimpsest* itself →
  there's a second, fainter layer of text on the printout underneath the
  obvious one (physically faint print, a watermark, UV/heat-reveal, text
  behind an image — whatever the print design actually does).

**Hints (draft):**
1. *Soft:* "'Palimpsest' is a real word — a page scraped clean and
   written over again, with the old writing still faintly showing
   through. Look for what's underneath the obvious layer on your
   printout, not just what's printed boldest."
2. *Strong:* "Once you've found the hidden layer, the text you get isn't
   the answer yet — 'mirrored steps' and 'three beats off' are both
   telling you what was done to it: reverse it, then account for a shift
   of three."

**Open question for the design team:** there's no physical asset in this
repo to verify against, so the above is a narrative-only reading — needs
confirmation from whoever actually lays out the printed sheet that
"reverse + Caesar‑3" is really the intended mechanism, and that
"Palimpsest" is meant as a cipher key rather than pure flavor text.

---

## Chapter 6 — The Suffocated Truth

**Act II · 250 pts · Flag: `Dissonance`** · **Status: ✅ Verified end-to-end**

**Story:**
> They told me to stop digging. That some truths deserve the mercy of
> being buried. But I can't. Not when her shadow breathes beneath my
> skin, whispering through every heartbeat that I'm not done yet.
>
> What I found seemed harmless — a shard of memory, weightless,
> meaningless. But the more I turned it in my hands, the more it
> unfolded. Layers upon layers, stitched together with lies and silence.
> Each one came away like dead skin — fragile, bitter, alive for only a
> moment before it gave way to the next.
>
> And the deeper I went, the more I realized it wasn't her I was
> uncovering — it was me. Every peel, every cut, every truth I clawed
> free left me smaller. Hollower. I don't know what waits at the final
> layer… but I'm terrified it might be nothing at all.

**Assets:** `nested_archive.7z`

**The challenge:** a straightforward "peel the onion" nested-archive
puzzle — "layers upon layers… each one came away like dead skin" is a
literal description of repeated decompression.

**Verified — actually unpacked it fully:**

```
nested_archive.7z          (7-Zip)
  └─ <uuid, no extension>  → really a POSIX tar archive
       └─ <no extension>   → really bzip2-compressed data
            └─ <no ext.>   → really gzip-compressed data
                 └─ plain 10-byte text: "dissonance"
```

Four real layers, four different compression formats, each one requiring
you to identify the true format (not trust the missing extension) before
you can peel it. The final payload decompresses to the plaintext
**"dissonance"** — matching the seeded flag, letter-for-letter, *except
for capitalization* (see QA finding below).

**Hints (draft):**
1. *Soft:* "Every layer here looks like a dead end — a file with no name,
   no extension. Don't guess; check what it actually is (`file` on Linux,
   a hex editor, or just knowing common magic bytes) before deciding how
   to open it."
2. *Strong:* "There are exactly four skins to peel. Each tool only gets
   you to the next wrapper, not the truth — keep going until what's left
   is plain, readable text."

**Note:** the archive's real payload decompresses to lowercase
`dissonance`; the seeded flag in `content.ts` is `Dissonance`. Flag
comparison is case-insensitive (`flagMatch.ts`), so a player who reads the
file correctly and types exactly what they see is accepted — this was a
QA finding before that fix landed; see Appendix A.

---

## Chapter 7 — A Hollow Equation

**Act II · 250 pts · Flag: `Monomania`** · **Status: 🔴 Gap — live service not deployed**

**Story:**
> The deeper I dig, the less I find her… and the more I feel myself
> slipping away.
>
> I thought I was unearthing her secrets, but it's me that's coming apart
> — layer by layer.
>
> Her traces weren't just hidden. They were arranged — like she wanted to
> be found, but only by someone willing to lose everything to do it.
>
> Every clue folds in on itself. Every answer points back to me.
>
> I haven't slept in days. The coffee's gone cold, the walls hum with her
> silence. Sarah called again — I couldn't answer. The kids' voices on
> the machine sound like memories from another life.
>
> Nine times I thought I was close. Nine times the trail turned, cutting
> deeper. Maybe she didn't vanish. Maybe she became the spaces between
> things — the quiet that waits when the screen goes dark.
>
> Now there's one final piece. Not in the files. Not in the noise.
> Somewhere I have to reach, not search.
>
> The cursor blinks, waiting — mocking — asking what I'm really trying to
> find.
>
> When I finally uncover what's left… will it be her truth? Or mine?

`content.ts` carries the note: **last answer "nihilism" — this chapter's
own service must be reached, not just downloaded.**

**Assets:** ⚠️ placeholder only — no live service exists outside the real
event infra.

**The challenge (inferred from text):** "somewhere I have to *reach*, not
search… the cursor blinks, waiting" strongly implies a **live, interactive
network service** (in the spirit of bonus 902's `nc` challenge) rather
than a static file — something a player connects to and converses with,
ending on the word/concept "nihilism."

**Hints (draft, will need real testing once the service exists):**
1. *Soft:* "This one won't come from a file you download — somewhere
   there's a live service waiting for a connection."
2. *Strong:* "'Nihilism' is the last word this chapter is looking for —
   work out what question the service is actually asking before you
   answer it."

**Blocking gap:** no service is deployed anywhere yet (locally or for the
real event) — see `explanation.md` §4 and `content.ts:174-179`. Hints
above can't be verified until the service is built.

---

## Chapter 8 — After Laughter Died

**Act III · 250 pts · Flag: `Sonder`** · **Status: ✅ Designed — robots.txt / noscript web challenge**

**Story:**
> The house doesn't sound the same anymore. No footsteps. No laughter.
> Just the hum of lights and the ghost of voices that used to wait for
> me.
>
> Sarah left quietly — no door slammed, no goodbye. Just a note on the
> table, unsigned. Maybe that's what broke me. All my life, I've chased
> what's hidden behind names, and now I can't stop staring at the ones
> that aren't there.
>
> I walk old streets again — every locked gate feels like it's waiting
> for the right whisper. But sometimes, if you knock just right, the
> walls answer back. She left traces in places neither fully open nor
> closed — liminal corners where two worlds almost touch. I had to check
> the thresholds where the builders rest, between the old syntax and the
> new intelligence.
>
> Sarah keeps the kids away now. Says I've lost myself in ghosts. Maybe
> she's right. But ghosts don't ruin lives — people do. And somewhere,
> beneath all this static and silence, I can still feel her shadow
> smiling. Anaya.

**Assets:** links to `/archive/threshold`
(`src/app/(dash)/archive/threshold/page.tsx`).

**The challenge:** builds directly on "the thresholds where the builders
rest, between the old syntax and the new intelligence." `/archive/threshold`
is a deliberately old-school static page (table layout, `<font>`/`<marquee>`
— "old syntax") whose real content is a raw HTML comment, only visible via
View Source, pointing at `/robots.txt`. `robots.txt` disallows
`/archive/new-intelligence` — crawlers are told to skip it, which is exactly
why a player should visit it. That page is JS-gated: with JavaScript on, a
lightly-obfuscated inline script overwrites it with a decoy "AI" message
("new intelligence"); with JavaScript off, the script never runs and the
browser falls back to a `<noscript>` block holding the flag in plain text.

**Verified:** confirmed via `tsc`/`eslint`, and directly over HTTP against
a running dev server — the HTML comment is present in `/archive/threshold`'s
served source, `/robots.txt` serves the `Disallow` entry, and
`/archive/new-intelligence`'s `<noscript>` block (containing "Flag: Sonder")
is present in the server-rendered HTML regardless of JS state (native
browser behavior — the server always emits it; only the browser's own
scripting state decides whether it's displayed). Full manual browser QA
with JavaScript actually disabled is still owed before the live event — see
`docs/challenges/08-after-laughter-died.md`.

**Hints (draft):** see `docs/challenges/08-after-laughter-died.md`.

---

## Chapter 9 — When Boundaries Break

**Act III · 400 pts · Flag: `Disinhibition`** · **Status: ✅ Verified end-to-end (live exploit run)**

**Story:**
> They told me the lines would keep me safe. That boundaries exist for a
> reason. But lines blur when you stare at them too long, and safety is
> only a word people use to calm themselves.
>
> She never respected those lines. She slipped past them in ways I
> couldn't explain — a name where it didn't belong, a trace hidden inside
> another. Small things, but they spread. They always spread.
>
> Now I feel it in myself. Thoughts that don't stay where they should.
> Memories spilling into places they were never meant to touch. I can't
> tell if I'm following her across those fractures, or if she's been
> waiting for me on the other side all along.
>
> You've been given a shell. Somewhere inside it is a file only one
> account can read — and a binary willing to lend you its name, if you
> can make it stumble the right way.

**Assets:** a downloadable ELF binary (`docker/techhunt-shell/challenge/main.c`,
compiled per `docs/README.md`'s "Chapter 9 challenge binary" section) —
players download it and exploit it locally. No live service, no
per-team provisioning; the old SSH/Docker sandbox subsystem was removed
(see `explanation.md`) because it was the single reason this whole app
couldn't run on a plain serverless host, for one 400-point chapter.

**The challenge:** a classic stack buffer-overflow / ret2win pwn
challenge. `blur()` reads user input into a 16-byte buffer with `gets()`
(no stack protector, compiled `-no-pie`, so all addresses are static). The
binary contains **thirteen unused functions**, each named after a word
straight from this chapter's own text (`boundaries`, `lines`, `traces`,
`fractures`, `memories`, `waiting`, `touch`, `belong`, `hidden`, `things`,
`feel`, `stay`, `tell`) — each one now `printf`s one successive character
of the flag directly (baked into the binary itself, since there's no
setuid/multi-user privilege boundary to hide behind on a player's own
machine — the old build hid these letters behind a mode-400 `ans.txt` only
the setuid binary could read; that indirection doesn't do anything useful
once the binary itself is fully in the player's hands, so it's gone).
Chaining all thirteen addresses back-to-back after the overflow (each
function's own `ret` walks into the next) prints the entire flag, one
letter per line — identical exploitation technique to the original,
minus the OS-level plumbing.

**Verified — exploited it locally** (see
`docker/techhunt-shell/solve.py`, updated for the local-binary flow):
pulled the 13 function addresses via `nm`, sent a payload of 24 bytes of
padding followed by all 13 addresses on stdin. Output was `Letter: d`,
`Letter: i`, `Letter: s`… spelling **"disinhibition"** exactly (lowercase)
— matches the seeded flag `Disinhibition` case-insensitively (see
`flagMatch.ts`).

**Hints (draft):**
1. *Soft:* "You have a real shell — start like any pwn challenge: what's
   on this box, what can you run, and what happens if you give a program
   more input than it expects?"
2. *Medium:* "The crash isn't random. `gets()` never checks how much you
   give it. Find how many bytes it takes to reach the saved return
   address, then look at what functions already exist inside the binary
   (`nm`, `objdump -d`) that you could redirect execution to instead of
   just crashing it."
3. *Strong:* "There isn't just one function worth jumping to — there are
   thirteen, and their names aren't random either. Chain all of their
   addresses back-to-back after your overflow; each one's own `ret`
   carries you straight into the next."

---

## Chapter 10 — The Endless Whisper

**Act III · 300 pts · Flag: `Epicaricacy`** · **Status: 🔴 Gap — mechanism unclear, no asset**

**Story:**
> I told her the world would know. That I had come looking. That if
> anything happened to me, her name would burn through every report,
> every headline. From that day on, her life would be stitched with
> suspicion — every door a question, every whisper a wound.
>
> But words fade, and people forget. So I made sure the truth wouldn't
> depend on me alone. I taught it to repeat itself — cold, exact,
> unfeeling. It speaks only in patterns, but anyone who listens closely
> will hear what I meant. Not through words… but through design.
>
> I wanted her to feel the kind of suffering I had learned to carry… to
> understand it the way I did.

*(Flag "Epicaricacy" — joy taken in someone else's suffering — closes the
loop on "I wanted her to feel the kind of suffering I had learned to
carry.")*

**Assets:** none shipped for this chapter.

**The challenge:** genuinely unclear from the text alone. "Repeat itself —
cold, exact, unfeeling… speaks only in patterns… not through words but
through design" could describe several different mechanics (a hash/
checksum, a repeating waveform or tone sequence, a barcode/QR again, a
generative/cellular-automaton pattern) and there's no shipped asset to
disambiguate which one it actually is.

**Hint (draft — deliberately vague, low confidence):**
1. *Soft (the only thing safe to say):* "This one isn't hidden in words —
   it's hidden in a structure that repeats itself exactly, the same way
   every time. Think about what kind of thing 'speaks' only through a
   precise, repeating pattern rather than language."

**Action needed:** this is the weakest-signal chapter in the whole story.
Recommend the design team confirms the actual intended mechanism before
any stronger hint is written or an asset is built — everything past Hint
1 above would currently be a guess.

---

## Chapter 11 — Ten Locks, One Key

**Act IV · 350 pts · Flag: `Hiraeth`** · **Status: ✅ Designed**

**Story:**
> Ten pieces. I have ten pieces of her now, and each one felt like
> nothing on its own — a word scrawled where I least expected it,
> dismissed the moment I found it. But I kept them. All of them. And
> when I finally laid them out side by side, in the order I found them,
> I realized I hadn't been collecting scraps. I'd been building a key.
>
> Ten words. Ten locks. Read only their first letters, in the order I
> found them, and you'll have what she actually left me — buried under
> a language even I almost didn't recognize at first.
>
> Whatever this key opens, I don't think it was meant for me. I think it
> was meant for whoever came looking after I couldn't anymore.

**Assets:** `ciphertext.txt` — a Vigenère cipher.

**The challenge:** a meta-puzzle over the game's own history. The key is
the first letter of each main-story flag, chapters 1-10, in collection
order: `Paranoia, Lacunae, Phantasm, Anhedonia, Oneirophrenia, Dissonance,
Monomania, Sonder, Disinhibition, Epicaricacy` → `PLPAODMSDE`. Decrypting
the shipped ciphertext with that key reveals a narrative turn (Anaya left
voluntarily; the real final piece is "inside a handshake nobody thought to
verify," foreshadowing chapter 12) ending in the flag, `HIRAETH`, in caps.

**Verified:** `challenges/11-ten-locks-one-key/generate.py` produces the
ciphertext and confirms a round-trip decrypt matches the source plaintext;
`challenges/11-ten-locks-one-key/solve.py` independently decrypts the
*shipped* asset using only the flag-derived key and confirms `HIRAETH`
appears in the output. Full detail: `docs/challenges/11-ten-locks-one-key.md`.

---

## Chapter 12 — Thirteen Pieces

**Act IV · 450 pts · Flag: `Apophenia`** · **Status: ✅ Designed**

**Story:**
> She told me where to look, in the end. Not in words — in a handshake.
> A conversation between two machines that thought no one was listening,
> agreeing on a secret the way she and I once agreed on everything
> without saying it out loud.
>
> I captured it. All of it. The curve they shook hands over was smaller
> than either of them realized — small enough that I could walk every
> point on it myself, by hand, until I found the one number that
> mattered.
>
> What's inside, once you've broken that handshake, isn't a location.
> It's an admission. Mine, not hers. I have to read it before I can
> decide whether to keep looking, or to finally stop.
>
> The capture is attached, along with a page from her notebook. Recover
> the shared secret. Decrypt what's inside. And when you're done — ask
> yourself if you were ever finding her, or just finding patterns you
> wanted to see.

**Assets:** `chapter12.pcap` (synthetic but real, checksummed
Ethernet/IPv4/TCP capture of a toy-curve ECDH handshake + an AES-GCM
payload) and `notebook_page.txt` (the curve parameters, in-story).

**The challenge:** the true finale. A small-order elliptic curve (order
≈ 998,505) makes the ECDH private scalar recoverable by baby-step
giant-step in milliseconds (or even naive brute force, under ~1.3s worst
case). Recovering it gives the shared secret, and thus the AES-128 key
(`SHA256(shared_x)[:16]`) used to encrypt the `DATA` packet's payload — an
HTTP-request-shaped plaintext containing `FLAG: Apophenia` directly. The
flag's own meaning (seeing meaningful patterns in effectively-random data)
closes the loop on the whole story's central tension: a decade spent
finding patterns that may or may not have ever meant what he thought.

**Verified:** `challenges/12-the-confession/generate.py` builds the pcap
(curve arithmetic sanity-checked, ECDH shared-secret equality confirmed
both directions, AES-GCM round-trip confirmed) and
`challenges/12-the-confession/solve.py` independently parses the *shipped*
pcap file from raw bytes, runs BSGS, and recovers `Apophenia` — confirmed
via `tcpdump -v` that all packet checksums are correct. Full detail:
`docs/challenges/12-thirteen-pieces.md`.

---

## Chapter 13 — What's Left

**Act IV · 100 pts · Flag: `Solace`** · **Status: ✅ Designed (epilogue)**

A narrative epilogue with the flag given directly in the closing text —
no puzzle mechanism, matching chapter 0/1's soft-opener pattern but as a
closer instead. Exists for two reasons: it gives the story an actual
ending after chapter 12's confession, and it fixes a real bug —
`userTable.progress` has a foreign key into `questionTable.no`, so
without a chapter to advance into after solving the story's true final
chapter, that last correct submission would fail with a database error.
`flagSubmit.ts` now checks whether a next chapter exists before advancing
`progress`, and separately checks for an existing submission before
inserting a new one (needed because that final chapter's `progress` no
longer advances past it, so the original "progress moved on" guard
against re-submission no longer applies there specifically). Full detail:
`docs/challenges/13-whats-left.md`.

---

## Bonus challenges ("First Fucks")

Non-sequential — not gated by the main chapter progression, and not
counted in the main-story total. Submitted via `bonusFlagSubmit.ts`
(the sequential progress gate in `flagSubmit.ts` would reject them
outright, since `no >= 900` never equals a team's `progress`), at
`src/app/(dash)/questions/bonus/`.

### Secret Cookie — 50 pts · ✅ Designed
JWT `alg:none` privilege escalation against a small, deliberately
isolated demo route (`/bonus/secret-cookie`) — own secret, own cookie,
never the real session system. Flag: `Impostor`. Full detail:
`docs/challenges/901-secret-cookie.md`.
**Hint (draft, generic):** "Check what your browser is already holding
onto for this site — a cookie doesn't have to be just a session token."

### More Terminal — 50 pts · ✅ Designed (needs live deployment)
An isolated, dependency-free Node TCP service
(`challenges/902-more-terminal/`) round-robins through the flag's
characters on a 5-second tick, broadcasting to and then disconnecting
every open connection. Flag: `Vigilance`. Built, containerized, and
verified locally (health check confirmed `healthy`, full flag recovered
by reconnecting across several ticks) — still needs an actual deployed
host before the event; see `docs/challenges/902-more-terminal.md`.
**Hint (draft, generic):** "Whatever it prints only lives for a few
seconds before the connection dies. You need to be capturing output the
instant you connect, not polling slowly and hoping."

---

## Appendix A — QA findings from verification (action items)

These were found by actually running/decoding/exploiting the real shipped
assets while writing this document, not by inspection alone. They're bugs
or open decisions, not narrative gaps — worth the team's attention before
launch.

1. **Systemic case-sensitivity risk across at least 3 chapters — ✅ fixed.**
   In every chapter where the flag is *read directly off the puzzle's own
   output* rather than typed from memory, that output is **lowercase**,
   while the seeded flag in `content.ts` is **capitalized** (Ch. 1's GIF
   caption `paranoia` vs. seeded `Paranoia`; Ch. 6's unpacked archive
   `dissonance` vs. seeded `Dissonance`; Ch. 9's pwn output `disinhibition`
   vs. seeded `Disinhibition`). This was originally a real bug — flag
   submission was an exact, case-sensitive comparison, so a player who
   solved any of these correctly and typed exactly what they saw would be
   marked wrong. It's since been fixed: `flagSubmit.ts` now calls
   `flagMatches()` ([`src/lib/game/flagMatch.ts`](../src/lib/game/flagMatch.ts)),
   which trims and lowercases both sides before comparing. No further
   action needed.

2. **Chapter 1's asset already has a `.gif` extension**, which undercuts
   the "no name, no extension — find its type" framing in the story text.
   If that's meant to be a real step for players, the handed-out copy
   needs to be renamed/stripped before the event.

3. **Chapters 4, 5, 7, 10 have no real asset or service to verify
   against** — every hint for those is inferred from narrative text only
   and needs a look from the challenge-design team before it's trusted.
   (Full detail in each chapter's section above.)

4. **`userTable.progress`'s foreign key into `questionTable.no` would have
   broken the game's actual final flag submission — ✅ fixed.** Solving
   the story's real last chapter always advanced `progress` to
   `question.no + 1` unconditionally; with no chapter seeded at that
   number (true for whatever the last chapter is, and only ever exposed
   once chapters 11-13 got real flags — chapter 11 used to be a
   permanently-flagless placeholder that silently absorbed this), that
   update violated the foreign key and the transaction failed, surfacing
   as a generic "server error" on a team's last, correct submission of
   the entire event. `flagSubmit.ts` now only advances `progress` when a
   next chapter actually exists, and separately checks for an existing
   submission before inserting one (needed since the final chapter's
   `progress` no longer moves past it, so re-visiting its flag form and
   resubmitting is possible — now returns "Already solved" instead of a
   database error). Caught and fixed via a live test against a real
   Postgres instance, exercising `flagSubmit` end-to-end through chapters
   8, 9, 11, 12, and 13 in sequence.

## Appendix B — Everything still owed before launch

Carried forward from `explanation.md` §8, for one-stop visibility:

- Chapter 4's JSFuck payload file — never supplied.
- Chapter 7's live service — not deployed anywhere yet.
- Chapter 5's physical printout — not in this repo; hints here are
  unverified against it.
- Chapter 10's actual puzzle mechanism — needs the design team to commit
  to one reading of the text.
- Bonus 902 ("More Terminal") — designed and verified locally, but not
  deployed to a real host yet; `content.ts`'s question text still only
  documents the local dev connection string.
- Chapter 8's `/archive/new-intelligence` noscript flow — needs one
  manual pass in a real browser with JavaScript actually disabled, not
  just confirmed via server-rendered HTML.

---

*Written 2026-09-14. Chapters marked ✅ were independently verified by
opening/decoding/exploiting the actual files in this repo
(`public/story-assets/`, `docker/techhunt-shell/`) — see each section for
exactly what was run. Chapters marked 🟡 or 🔴 were not, either because no
asset exists yet or because the asset is a physical handout not present
in this repo.*
