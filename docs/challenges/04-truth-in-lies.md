# Chapter 4 — Truth In Lies

## Status: blocked — do not launch

The narrative and answer are seeded, but the actual JavaScript payload is
missing. The asset entry points to `TODO-not-yet-supplied`, so players have
no puzzle to solve.

## Intended design

The wording about language “warped” into nonsense and six-character code
strongly indicates **JSFuck**: JavaScript represented using `[`, `]`, `(`,
`)`, `!`, and `+`. The intended player action is to recognize that encoding,
run the supplied payload in an isolated JavaScript environment, and read its
output.

## Expected answer

The seeded 200-point flag is **`Anhedonia`**.

## Required completion work

1. Obtain the actual `.jsfuck.js` payload from the writing team.
2. Verify it executes safely in a controlled browser/Node test environment.
3. Record the exact output and confirm it resolves unambiguously to the
   seeded flag.
4. Replace the TODO asset URL, test download permissions, and write hints
   against the real payload—not the current inference.
5. Have an independent organizer solve it from the participant materials.

## Draft hints only

- Soft: this is valid code disguised as punctuation.
- Strong: JSFuck uses only six common JavaScript punctuation characters.
