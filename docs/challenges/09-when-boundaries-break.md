# Chapter 9 — When Boundaries Break

## Objective

Download the vulnerable setuid-style binary, exploit its stack buffer
overflow locally, and hijack control flow to read the flag it holds.

## Player materials

The chapter's asset is a compiled ELF binary
(`docker/techhunt-shell/challenge/main.c`, built per
[`docs/README.md`](../README.md)'s "Chapter 9 challenge binary" section)
attached directly to the question in `content.ts` — no live service, no
per-team provisioning. The reference solve is
`docker/techhunt-shell/solve.py`.

## Intended solve

1. Download and run the binary locally.
2. Identify the stack buffer overflow in `blur()` (`gets()` into a 16-byte
   buffer, no stack protector, `-no-pie`).
3. Use `nm`/`objdump` to find the thirteen hidden story-word functions'
   addresses.
4. Overflow the buffer, overwriting the saved return address with all
   thirteen addresses chained back-to-back (each function's own `ret`
   walks into the next).
5. Read the flag letters printed, and submit `Disinhibition` for 400
   points.

## Build requirements

Compile with the exact flags in `docs/README.md`
(`-fno-stack-protector -fno-pie -no-pie -z execstack -O0`) so addresses
stay static across the whole event — do not rebuild with a different
toolchain/base image without re-deriving `solve.py`'s hardcoded addresses
via `nm`.

## Launch QA

- Build the binary and confirm `solve.py` recovers `disinhibition`
  end-to-end against a fresh copy.
- Confirm the binary is attached as a downloadable asset on the live
  chapter 9 page and that its `ResourceLink` download works.
- No live infra, isolation, or provisioning to verify — this chapter has
  no server-side moving parts anymore.
