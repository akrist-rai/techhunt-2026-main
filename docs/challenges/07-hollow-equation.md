# Chapter 7 — A Hollow Equation

## Status: blocked — live service absent

The chapter text says its own service must be reached and supplies
`nihilism` as the “last answer.” No endpoint, protocol, source code, or
deployment configuration exists in this repository.

## Intended solve

Players should connect to the chapter-specific service, submit or otherwise
use `nihilism`, and receive the final answer. The seeded 250-point flag is
**`Monomania`**.

## Required completion work

1. Define the transport (web, TCP, SSH, or another protocol), hostname, port,
   protocol text, and expected interaction.
2. Implement and isolate the service; never expose host credentials or the
   main database to a challenge process.
3. Add health monitoring, rate limits, restart behavior, and deployment
   instructions.
4. Put the connection information in the chapter asset only after public DNS
   and firewall rules have been tested.
5. Run an independent participant-style solve-through and load test.

The chapter must remain unavailable in a sequential competition until this
is complete; otherwise it prevents access to later chapters.
