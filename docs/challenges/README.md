# TechHunt 2026 — Individual Challenge Guides

This directory contains one organizer-only guide per main-story chapter.
Each guide separates facts verified against a shipped asset from intended
design that still needs an asset, a physical handout, or live infrastructure.
The seeded definitions in [`src/drizzle/seed/content.ts`](../../src/drizzle/seed/content.ts)
remain authoritative for the live application.

| Chapter | Guide | Status |
|---:|---|---|
| 0 | [Introduction](00-introduction.md) | Narrative only |
| 1 | [The Faceless Archive](01-faceless-archive.md) | Verified |
| 2 | [Lines between the Lost](02-lines-between-the-lost.md) | Verified |
| 3 | [Fragments in Static](03-fragments-in-static.md) | Verified |
| 4 | [Truth In Lies](04-truth-in-lies.md) | Blocked: asset absent |
| 5 | [Broken Light Trails](05-broken-light-trails.md) | Needs physical QA |
| 6 | [The Suffocated Truth](06-suffocated-truth.md) | Verified |
| 7 | [A Hollow Equation](07-hollow-equation.md) | Blocked: service absent |
| 8 | [After Laughter Died](08-after-laughter-died.md) | Designed — robots.txt / noscript web challenge, needs live-browser QA |
| 9 | [When Boundaries Break](09-when-boundaries-break.md) | Verified — downloadable binary, no live infra |
| 10 | [The Endless Whisper](10-endless-whisper.md) | Blocked: mechanism absent |
| 11 | [Ten Locks, One Key](11-ten-locks-one-key.md) | Verified — Vigenère meta-cipher over collected flags |
| 12 | [Thirteen Pieces](12-thirteen-pieces.md) | Verified — toy-curve ECDH + AES-GCM pcap |
| 13 | [What's Left](13-whats-left.md) | Verified — narrative epilogue, also fixes a progress-FK edge case |
| 901 | [Secret Cookie](901-secret-cookie.md) | Verified — JWT `alg:none` privilege escalation |
| 902 | [More Terminal](902-more-terminal.md) | Verified locally — isolated TCP service, needs live deployment |

Do not distribute this directory to participants: it contains flags and
direct solution paths.
