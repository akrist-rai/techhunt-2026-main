#!/bin/bash
set -e

# PLAYER_PASSWORD is passed in at `docker run` time by the provisioning
# action (src/actions/sshProvision.ts) — a fresh random password per team,
# never baked into the image.
if [ -n "$PLAYER_PASSWORD" ]; then
  echo "player:${PLAYER_PASSWORD}" | chpasswd
fi

# Host keys are regenerated per-container on first boot (kept in the
# container's own writable layer, not the image) so every team gets its own.
ssh-keygen -A >/dev/null 2>&1 || true

exec /usr/sbin/sshd -D -e
