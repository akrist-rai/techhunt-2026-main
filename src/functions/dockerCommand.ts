// Shared helper for the two places that need to run `docker` against the
// per-team SSH sandbox containers: src/actions/sshProvision.ts (create/
// destroy) and scripts/reapIdleSsh.ts (stop idle ones).
//
// In production this app runs as a plain systemd-managed Node process on
// the host, deliberately NOT as a Docker container itself (see
// docs/deployment.md) — so it can call the host's native `docker` CLI
// without ever mounting /var/run/docker.sock into a container, which would
// hand root-equivalent host access to anything that compromised the app.
// The remaining question is how the `techhunt` OS user itself gets to run
// `docker` at all: simply adding it to the `docker` group is the same
// root-equivalent privilege through a different door (well-known escape:
// `docker run -v /:/host ... chroot /host`), which matters here more than
// most apps — this one's entire audience is ~200 CTF participants actively
// trying to break out of a sandbox, and any bug in this Next.js process
// becomes a docker-group-equivalent bug too if it's just group membership.
//
// So in production, TECHHUNT_DOCKER_WRAPPER points at
// deploy/docker-wrapper.sh, invoked via a scoped `sudoers.d` NOPASSWD rule
// that permits nothing else — the wrapper itself re-validates that the
// arguments are exactly one of the shapes it expects (run the fixed
// techhunt-shell image, or rm/stop a techhunt-ssh-<hex> container) before
// exec'ing the real `docker`. Local dev has no wrapper installed, so this
// falls back to calling `docker` directly (matches the app and Docker
// running on the same unprivileged dev machine).
export function dockerCommand(args: string[]): { cmd: string; args: string[] } {
  const wrapper = process.env.TECHHUNT_DOCKER_WRAPPER;
  if (wrapper) return { cmd: "sudo", args: [wrapper, ...args] };
  return { cmd: "docker", args };
}
