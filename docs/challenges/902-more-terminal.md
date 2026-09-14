# Bonus 902 — More Terminal

## Status: concept only

This non-sequential 50-point bonus is described as an `nc`-accessible service
whose cron job prints output and closes connections about every five seconds.
An older kCTF stub may exist elsewhere, but it is not wired to this web app,
has no public deployment target, and has no seeded flag.

## Intended player interaction

Players connect with netcat, repeatedly observe short-lived connections, and
capture the useful output before the scheduled close. The final protocol,
host, port, parsing task, and answer are undefined.

## Required release work

Build a dedicated isolated service, expose only its assigned port, add a
health check and restart policy, write the exact participant instructions,
and perform an external network solve-through. Do not expose a host cronjob,
shell, Docker socket, or production credentials merely to implement the
timed-output behavior.
