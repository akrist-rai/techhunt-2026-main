# Chapter 6 — The Suffocated Truth

## Objective

Peel an extensionless nested archive until plain text remains.

## Player materials

`public/story-assets/06-suffocated-truth/nested_archive.7z` is a deliberately
layered file. The narrative's “layers upon layers” and “each one came away”
are literal instructions to keep unpacking.

## Intended solve, step by step

1. Open the outer 7-Zip archive.
2. The extracted UUID-like extensionless file is actually a POSIX tar archive;
   identify it with `file`/magic bytes and unpack it.
3. The next extensionless object is bzip2-compressed data.
4. The next layer is gzip-compressed data.
5. Decompress the final layer to plaintext `dissonance`.
6. Submit `Dissonance`.

## Verification and flag

All four layers were unpacked end-to-end against the shipped asset. The
seeded 250-point flag is **`Dissonance`**. The platform accepts the lowercase
asset output as well as the seeded capitalization.

## Hints and QA

- Soft: do not trust a missing extension; inspect every layer's real type.
- Strong: there are four wrappers and each tool reveals only the next one.
- Test on a clean machine with standard extraction tools; document any
  required 7-Zip installation for venue support staff.
