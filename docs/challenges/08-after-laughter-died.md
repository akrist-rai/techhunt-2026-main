# Chapter 8 — After Laughter Died

## Status: designed — robots.txt / noscript web challenge

Flag: `Sonder`. Uses the narrative's own clues ("thresholds," "old syntax,"
"new intelligence," "check what the crawlers are told to skip") directly —
nothing invented beyond what the text already points at.

## Player materials

The chapter's asset links to `/archive/threshold`
(`src/app/(dash)/archive/threshold/page.tsx`) — a deliberately "old syntax"
page (table layout, `<font>`/`<marquee>`) with a real HTML comment in its
source pointing at `/robots.txt`.

## Intended solve

1. Open the linked page and View Source (not just look at the rendered
   page) — the HTML comment isn't visible in the rendered output.
2. The comment says to check `/robots.txt`. `public/robots.txt` disallows
   `/archive/new-intelligence` — crawlers are told to skip it, which is
   exactly why a player should visit it.
3. `/archive/new-intelligence`
   (`src/app/(dash)/archive/new-intelligence/page.tsx`) is JS-gated: with
   JavaScript on, a lightly-obfuscated inline script overwrites the page
   with a decoy "AI" message (char-code array, decodes to "Nothing to see
   here. The model is still training."). With JavaScript **off**, that
   script never runs, and the browser falls back to the `<noscript>` block
   instead, which has the flag in plain text.
4. Submit `Sonder`.

## Hints (draft)

1. *Soft:* "The rendered page isn't the whole page — check what didn't make
   it to the screen."
2. *Medium:* "Robots aren't the only ones who read robots.txt."
3. *Strong:* "Whatever that script does, it only runs if you let it.
   What's on the page underneath it?"

## Launch QA

- Confirm the HTML comment on `/archive/threshold` is present in page
  source and not stripped by any build step.
- Confirm `/robots.txt` is served at the site root (not just inside
  `public/`) once deployed.
- Confirm `/archive/new-intelligence` shows the decoy message with
  JavaScript on, and the flag via `<noscript>` with JavaScript off, in a
  real browser (not just curl) — test in at least one browser with JS
  disabled via its settings, not just devtools request-blocking.
- Confirm both pages render correctly for a logged-in participant (they
  sit behind the same auth gate as every other route).
