# Chapter 11 — Ten Locks, One Key

## Status: designed — meta-cipher over the ten already-collected flags

Flag: `Hiraeth`. Closes the "thirteen pieces of the truth" promise by
making the pieces the player has already collected (chapters 1-10's
flags) literally the key to the next one — see the narrative's own "ten
words, ten locks... read only their first letters, in the order I found
them."

## Player materials

`public/story-assets/11-ten-locks-one-key/ciphertext.txt` — a Vigenère
cipher. Generator/solver source: `challenges/11-ten-locks-one-key/`.

## Intended solve

1. Take the first letter of each main-story flag, chapters 1 through 10,
   in the order they were collected:
   `Paranoia, Lacunae, Phantasm, Anhedonia, Oneirophrenia, Dissonance,
   Monomania, Sonder, Disinhibition, Epicaricacy` → key `PLPAODMSDE`.
2. Decrypt `ciphertext.txt` as a Vigenère cipher with that key (repeating,
   non-alphabetic characters pass through unchanged).
3. The decrypted text reveals the narrative turn and ends with the flag,
   `HIRAETH`, in capitals.
4. Submit `Hiraeth`.

Organizer verification: `python3 challenges/11-ten-locks-one-key/solve.py`
decrypts the shipped asset using only the key derivable from already-public
flags — confirmed byte-for-byte against the generator's plaintext.

## Hints (draft)

1. *Soft:* "You've been collecting more than points this whole time."
2. *Medium:* "Ten chapters, ten flags, ten letters. Order matters."
3. *Strong:* "It's a Vigenère cipher. The key is the first letter of each
   flag from chapters 1-10, in the order you found them."

## Launch QA

- Confirm the flag list embedded in `challenges/11-ten-locks-one-key/generate.py`
  never drifts from `content.ts`'s actual seeded chapters 1-10 flags — if
  either changes, regenerate `ciphertext.txt`.
- Regenerate and reseed if any of chapters 1-10's flags are ever changed.
