# Chapter 13 — What's Left

## Status: designed — narrative epilogue, flag given directly in the text

Flag: `Solace`. Exists for two reasons, both explained in
`content.ts`'s comment on this entry: it closes the story properly after
chapter 12's confession, and it's the technical fix for a foreign-key
constraint (`users.progress` references `questions.no`) that would
otherwise make the *actual final flag submission of the entire game*
fail with a server error, since there was nothing seeded at `no + 1`
for the story's real last chapter to advance into.

## Player materials

None — no assets, no puzzle mechanism. The flag is stated directly in the
chapter's own closing text, the same soft pattern chapter 1 uses.

## Intended solve

Read the chapter. Submit `Solace`.

## Launch QA

- Confirm solving chapter 12 correctly unlocks chapter 13 (progress
  advances to 13).
- Confirm solving chapter 13 does **not** error — `flagSubmit.ts`
  deliberately does not advance `progress` past the last seeded
  chapter (see that file's comment), and does not need to: the
  submission row is what marks it solved.
- Confirm a second submission attempt on chapter 13 returns "Already
  solved" rather than a server error (submissionTable's unique
  constraint would otherwise surface as a raw DB error on a duplicate
  insert — `flagSubmit.ts` now checks for an existing submission first).
