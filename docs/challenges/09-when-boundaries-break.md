# Chapter 9 — When Boundaries Break

## Objective

Use the per-team SSH sandbox, inspect the restricted environment, and exploit
the intended vulnerable setuid binary to read a file available only to its
privileged identity.

## Player materials

After reaching chapter 9, the platform provisions an isolated container and
shows a host, port, `player` username, and generated password. The relevant
image is `docker/techhunt-shell`; the reference solve is
`docker/techhunt-shell/solve.py`.

## Intended solve

1. SSH as `player` using the supplied port and password.
2. Enumerate the provided challenge files and permissions.
3. Analyze the deliberately vulnerable setuid binary.
4. Trigger its intended boundary/privilege mistake to read the protected
   flag file.
5. Submit `Disinhibition` for 400 points.

## Isolation and security requirements

Each team must receive a separate constrained container. The web service may
only invoke the validated sudo Docker wrapper—not Docker group membership or
the Docker socket. The image must use the documented CPU, memory, PID, and
port restrictions. SSH provisioning is server-gated until chapter 9.

## Launch QA

- Build the image on the production ARM64 VM.
- Complete the reference exploit from an external network.
- Verify reset/re-provisioning, unique ports, and container cleanup.
- Verify UFW exposes 22000–22999 and that `SSH_HOST` is the public domain,
  never `localhost`.
- Test resource limits with `docker stats` before inviting participants.
