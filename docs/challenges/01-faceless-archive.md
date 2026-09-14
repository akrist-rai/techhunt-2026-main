# Chapter 1 — The Faceless Archive

## Objective

Identify an extensionless file from its signature, open it, and read the
caption embedded in the image.

## Player materials

`public/story-assets/01-faceless-archive/the_faceless_archive.gif` is the
digital asset. For the puzzle to work as written, the handout/download given
to players should have its meaningful filename and `.gif` extension removed.

## Intended solve, step by step

1. The story's “no name, no cover, no face” and “find its extension” directs
   players to inspect the file rather than trust its name.
2. `file <asset>` or a hex viewer exposes the `GIF89a` magic bytes, proving
   the payload is a GIF image.
3. Rename/open it as a GIF and inspect the visible caption.
4. The shipped 498×498 image visibly contains the lowercase word
   `paranoia`.
5. Submit `Paranoia`.

## Verification and flag

The asset was directly opened and verified as a real GIF89a image. The
seeded answer is **`Paranoia`** for 100 points. The current server normalizes
case and surrounding whitespace, so the asset's lowercase output is accepted.

## Hints and QA

- Soft hint: file type comes from the first bytes, not the extension.
- Strong hint: look for `GIF8` at the start of the file.
- Test the participant copy after stripping its extension. Leaving the
  repository filename intact skips the intended identification step.
