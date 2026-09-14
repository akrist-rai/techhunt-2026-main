#!/bin/bash
# Narrowly-scoped stand-in for `docker`, invoked as root via a `sudoers.d`
# NOPASSWD rule (see deploy/techhunt-sudoers) instead of adding the app's
# service account to the `docker` group. Group membership would be
# root-equivalent (trivial escape: `docker run -v /:/host ... chroot
# /host`) — acceptable for most apps, not for one whose entire audience is
# ~200 CTF participants actively trying to break out of a sandbox. This
# script bounds a compromised Next.js process to exactly the operations
# src/functions/dockerCommand.ts ever needs, nothing else.
#
# Install at /usr/local/bin/techhunt-docker-wrapper.sh, mode 0755, owned by
# root. See docs/deployment.md for the full install steps.
set -euo pipefail

NAME_RE='^techhunt-ssh-[0-9a-f]{8}$'
IMAGE="techhunt-shell"

fail() {
  echo "techhunt-docker-wrapper: refused: $*" >&2
  exit 1
}

case "${1:-}" in
  run)
    # Expected shape (must match exactly, in this order — see
    # src/actions/sshProvision.ts):
    #   run -d --name <name> -e PLAYER_PASSWORD=<pw> -p <port>:22
    #       --pids-limit 64 --memory 96m --memory-swap 96m --cpus 0.25
    #       --restart unless-stopped techhunt-shell
    [ "${2:-}" = "-d" ] || fail "run must be -d"
    [ "${3:-}" = "--name" ] || fail "run must set --name next"
    name="${4:-}"
    [[ "$name" =~ $NAME_RE ]] || fail "bad container name: $name"
    [ "${5:-}" = "-e" ] || fail "expected -e PLAYER_PASSWORD=..."
    [[ "${6:-}" == PLAYER_PASSWORD=* ]] || fail "expected PLAYER_PASSWORD env var"
    [ "${7:-}" = "-p" ] || fail "expected -p <port>:22"
    [[ "${8:-}" =~ ^[0-9]{4,5}:22$ ]] || fail "bad port mapping: ${8:-}"
    [ "${9:-}" = "--pids-limit" ] && [ "${10:-}" = "64" ] || fail "bad --pids-limit"
    [ "${11:-}" = "--memory" ] && [ "${12:-}" = "96m" ] || fail "bad --memory"
    [ "${13:-}" = "--memory-swap" ] && [ "${14:-}" = "96m" ] || fail "bad --memory-swap"
    [ "${15:-}" = "--cpus" ] && [ "${16:-}" = "0.25" ] || fail "bad --cpus"
    [ "${17:-}" = "--restart" ] && [ "${18:-}" = "unless-stopped" ] || fail "bad --restart"
    [ "${19:-}" = "$IMAGE" ] || fail "bad image: ${19:-}"
    [ -z "${20:-}" ] || fail "unexpected trailing argument"
    exec /usr/bin/docker "$@"
    ;;
  rm)
    # rm -f techhunt-ssh-<id>
    [ "${2:-}" = "-f" ] || fail "rm must be -f"
    [[ "${3:-}" =~ $NAME_RE ]] || fail "bad container name: ${3:-}"
    [ -z "${4:-}" ] || fail "unexpected trailing argument"
    exec /usr/bin/docker "$@"
    ;;
  stop)
    # stop techhunt-ssh-<id>
    [[ "${2:-}" =~ $NAME_RE ]] || fail "bad container name: ${2:-}"
    [ -z "${3:-}" ] || fail "unexpected trailing argument"
    exec /usr/bin/docker "$@"
    ;;
  *)
    fail "unsupported subcommand: ${1:-<none>}"
    ;;
esac
