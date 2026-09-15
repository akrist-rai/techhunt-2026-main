# Bonus 902 — More Terminal

## Status: designed — isolated TCP broadcast/disconnect service

Flag: `Vigilance`. Non-sequential 50-point bonus.

## How it works

`challenges/902-more-terminal/server.js` — a small, dependency-free Node
`net` TCP server, run in its own container (`challenges/902-more-terminal/Dockerfile`,
non-root user, no Docker socket, no host access). Every `TICK_MS` (5s by
default), it picks the next position in the flag round-robin (not
random — deterministic, so this isn't a coupon-collector slog during a
timed live event), broadcasts `chunk N/9: position P is 'X'` to every
currently-connected client, then closes every connection. A client
connecting between ticks just waits for the next broadcast.

## Player materials

`nc <host> <port>` — connection info given in the chapter text
(`content.ts`'s bonus 902 entry). Local dev: `nc localhost 9021`.

## Intended solve

1. Connect with `nc` (or a small script) repeatedly.
2. Each connection that's open when a tick fires sees one fragment:
   `chunk N/9: position P is 'X'`.
3. Reconnect enough times to see all 9 positions (round-robin guarantees
   every 9th tick repeats, so ~9-15 connects is enough — no randomness to
   fight).
4. Assemble the 9 characters by position into the flag: `Vigilance`.

Organizer verification: built and ran the container locally
(`docker build` + `docker run`), confirmed the `HEALTHCHECK` reports
`healthy`, and connected repeatedly through the container's port mapping,
observing the round-robin sequence spell `Vigilance` exactly.

## Hints (draft)

1. *Soft:* "Whatever it prints only lives for a few seconds before the
   connection dies. Reconnect."
2. *Medium:* "It's not random — the same position keeps coming back on a
   cycle. Enough reconnects and you'll have seen everything."

## Deployment

Own container, own port, no shared infra:

```bash
cd challenges/902-more-terminal
docker build -t more-terminal .
docker run -d --name more-terminal --restart unless-stopped \
  -p 9021:9021 -e TICK_MS=5000 more-terminal
```

Update `content.ts`'s bonus 902 question text with the real deployed
host before the event — it currently only documents the local dev
connection string.

## Launch QA

- Confirm the container's `HEALTHCHECK` reports `healthy` after a normal
  boot.
- Confirm the port is reachable from outside the deployment host (not
  just `localhost`) before advertising it to players.
- Confirm `bonusFlagSubmit.ts`'s rate limit covers repeated flag
  submission attempts against this question.
