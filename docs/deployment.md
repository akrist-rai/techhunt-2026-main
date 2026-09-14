# Deploying TechHunt 2026 for a live event

A step-by-step runbook for running this for a real competition — written
for the person who has to actually do it, not just understand it in the
abstract. Sized and load-tested against a **200-participant** event.

If you just want the "why," read the architecture section below and skip
to whichever step you're on. If something here doesn't match what you see
on screen, stop and re-read the relevant source file before improvising —
several of these steps exist specifically because of a subtlety in this
app's code (called out inline).

## 1. Architecture, and why it looks like this

```
Oracle Cloud "Always Free" VM — Ampere A1, 4 OCPU / 24GB RAM
├─ Caddy (native, apt)            — TLS via Let's Encrypt, reverse-proxies to :3000
├─ Next.js app (native, systemd)  — node .next/standalone/server.js, calls `docker` via a scoped sudo wrapper
├─ Postgres 16 (native, apt)      — localhost-only, pg_dump backups
├─ techhunt-ssh-reaper.timer      — stops idle per-team SSH containers every ~20 min
└─ Docker Engine                  — ONLY per-team SSH sandbox containers (techhunt-shell image)

DNS: free DuckDNS subdomain → the VM's static public IP
CI:  GitHub Actions (hosted runner)      — lint + build on every PR
CD:  GitHub Actions (self-hosted runner, installed ON the VM) — build/migrate/restart on push to main
```

**Why one VM, not Vercel.** Chapter 9 ("When Boundaries Break") provisions
a real, isolated Docker container per team
([src/actions/sshProvision.ts](../src/actions/sshProvision.ts)) with a real
`sshd` and a real vulnerable setuid binary. That server action shells out
to `docker run` directly on whatever host the Next.js process runs on —
there's no persistent Docker daemon on a serverless platform, no way to
keep a container alive across invocations, and no way to expose the
22000–22999 inbound port range players connect to. Splitting the app
(Vercel) from a Docker-capable sidecar for just this feature was considered
and rejected: it means a second service, a new HTTP API between them, an
inter-service auth secret, and two systems to babysit during a live event —
for a 200-person one-time event, one host is simpler and more robust.

**Why the app itself isn't a Docker container.** The obvious way to give
the app "Docker access" is to mount `/var/run/docker.sock` into its own
container. Don't do this here. This app's entire audience is ~200 CTF
participants actively trying to break out of a sandbox; if anything ever
compromises the web app (a bug in a server action, a dependency CVE,
whatever), a mounted Docker socket hands that compromise root-equivalent
access to the whole host in one step. Instead, the app runs as a plain
`systemd`-managed Node process directly on the VM, and calls the native
`docker` CLI the way any host process would — see
[src/functions/dockerCommand.ts](../src/functions/dockerCommand.ts) for the
follow-on question this raises (how the app's OS user is allowed to run
`docker` at all) and how it's resolved (a narrow sudo wrapper, not
`docker`-group membership, which is the same root-equivalent privilege
through a different door).

**Why Postgres and Caddy are native too, not Docker.** Same reasoning,
one more notch: the less that can talk to the Docker daemon on this host,
the better, given what that daemon is used for. Native Postgres also means
backups are a plain `pg_dump`, no `docker exec` indirection.

## 2. Capacity plan (200 participants, 4 OCPU / 24GB)

The SSH sandbox's original resource caps (`--memory 256m` per container)
would need **51.2GB** for 200 simultaneous containers — more than double
this VM's entire RAM. [sshProvision.ts](../src/actions/sshProvision.ts) now
uses:

- `--memory 96m --memory-swap 96m` — no swap beyond the cap; thrashing 200
  containers' worth of swap would be worse than a clean OOM-kill of one.
- `--pids-limit 64` (unchanged — a reasonable fork-bomb guard for one
  `sshd` + one `bash` + the exploit binary).
- `--cpus 0.25` (down from `0.5`).

**Worst case**: 200 × 96MB = 19.2GB + ~4GB reserved for
Postgres/Next.js/Caddy/OS = 23.2GB of 24GB — tight, but survivable.
**Realistic case** (containers idling well under their cap): ~9GB of 24GB.

**CPU, not memory, is the tighter real constraint**: 0.25 × 200 = 50
CPU-equivalents of demand against 4 real cores. `techhunt-web.service` sets
`CPUWeight=200` so the core app/DB win the scheduler under real contention
(Docker's containers run at the default weight of 100) — see that file.

**The idle-container reaper**
([scripts/reapIdleSsh.ts](../scripts/reapIdleSsh.ts), installed as a
systemd timer in step 12) is the main lever if real usage runs hotter than
this estimate: it stops (not removes) any team's container that's been
running 4+ hours with no currently-established SSH connection — never one
mid-exploit. The threshold is one constant in that file; drop it to `1` on
the day if memory pressure shows up (§17).

**Before the event**, verify the caps empirically once you've built the
image (step 8): provision one container, run
`docker stats <container-name>` both idle and while running the reference
exploit (`docker/techhunt-shell/solve.py`), and confirm real usage is well
under 96MB.

## 3. Prerequisites

- An Oracle Cloud account (oracle.com/cloud/free) — card verification is
  required at signup even for the Always Free tier, but nothing is charged
  as long as you stay within Always Free limits.
- A [DuckDNS](https://www.duckdns.org) account (sign in with GitHub/Google
  — no separate password to manage) — free subdomain + dynamic DNS token.
- A **dedicated** Gmail (or Google Workspace) account for sending OTP mail
  — not a personal inbox. The app's fork-origin hardcoded a different
  project's Gmail account for this
  ([src/actions/sendMail.ts](../src/actions/sendMail.ts)); that's now fixed
  to read `GOOGLE_ACCOUNT_EMAIL`, but you still need to supply your own
  account + an [App Password](https://myaccount.google.com/apppasswords)
  for it (requires 2-Step Verification enabled on that account). Consumer
  Gmail has real daily/burst sending limits — worth using Workspace instead
  if OTP is your primary login path for 200 people.
- This repo pushed to a GitHub repository, with Actions enabled.

## 4. Provision the VM

In the Oracle Cloud console: **Compute → Instances → Create Instance**.

- **Shape**: `VM.Standard.A1.Flex` (Ampere ARM) — set **4 OCPUs** and
  **24 GB memory** (the full Always Free Ampere allocation in one
  instance, simplest to operate as one machine).
- **Image**: Canonical Ubuntu 24.04 (aarch64/ARM64 — matches the A1 shape).
  This runbook uses Ubuntu 24.04 because its supported PostgreSQL package is
  16. Do not use the unmodified Ubuntu 22.04 package repositories with the
  PostgreSQL-16-specific paths later in this document.
- **Boot volume**: use the generous default Always Free allowance; no need
  to shrink it.
- Add your SSH public key at creation (paste it in, don't skip this step).
- Note the instance's **public IP** — it's static by default on Always
  Free instances, which matters for step 5's DNS setup.

Ampere A1 capacity is sometimes constrained in a given region — if instance
creation fails with an out-of-capacity error, try a different
Always-Free-eligible region.

## 5. DNS — DuckDNS

1. Sign into DuckDNS, create a subdomain (e.g. `techhunt2026` →
   `techhunt2026.duckdns.org`), and point it at the VM's public IP from
   step 4.
2. Since the IP is static, that's sufficient for the event. As
   belt-and-suspenders against an IP change (e.g. after a VM stop/start
   cycle, which Oracle _can_ reassign a new ephemeral IP for unless you've
   reserved it), add a cron job on the VM to keep it fresh:
   ```bash
   crontab -e
   # add:
   */5 * * * * curl -s "https://www.duckdns.org/update?domains=techhunt2026&token=<your-duckdns-token>&ip=" >/dev/null
   ```

## 6. VM hardening

SSH in as `ubuntu` (or the default user for the image) using the key from
step 4, then:

```bash
sudo apt update && sudo apt upgrade -y

# Dedicated service account — the app and reaper run as this user, never root.
sudo adduser --disabled-password --gecos "" techhunt
sudo mkdir -p /home/techhunt/.ssh
sudo cp ~/.ssh/authorized_keys /home/techhunt/.ssh/   # if you want to SSH in as techhunt directly; optional
sudo chown -R techhunt:techhunt /home/techhunt/.ssh
sudo chmod 700 /home/techhunt/.ssh && sudo chmod 600 /home/techhunt/.ssh/authorized_keys

# Disable root login and password auth over SSH
sudo sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart sshd

# Firewall — allow the web ports, admin SSH from wherever you'll administer
# from, and the full SSH-sandbox port range open to everyone (players
# connect from anywhere on the internet).
sudo apt install -y ufw
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp                 # tighten to `ufw allow from <organizer-IP> to any port 22` if your organizer IPs are static
sudo ufw allow 22000:22999/tcp
sudo ufw enable

# Optional but recommended if admin SSH stays open broadly:
sudo apt install -y fail2ban
```

## 7. Install Node 22

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # confirm v22.x — should match .nvmrc
```

## 8. Install Postgres 16 (native)

```bash
sudo apt install -y postgresql postgresql-contrib
sudo -u postgres psql -c "CREATE ROLE techhunt WITH LOGIN PASSWORD '<a-strong-password>';"
sudo -u postgres psql -c "CREATE DATABASE techhunt OWNER techhunt;"
```

Confirm Postgres only listens on localhost (the default) —
`listen_addresses` in `/etc/postgresql/16/main/postgresql.conf` should be
`localhost`, not `*`. There's no reason for it to be reachable beyond the
app on the same machine.

Give it the same CPU scheduling priority as the app over the SSH sandbox
containers (§2's capacity plan):

```bash
sudo mkdir -p /etc/systemd/system/postgresql.service.d
sudo cp deploy/systemd/postgresql-cpuweight.conf /etc/systemd/system/postgresql.service.d/override.conf
sudo systemctl daemon-reload
sudo systemctl restart postgresql
```

## 9. Install Docker Engine + the SSH sandbox

```bash
# Official Docker apt repo (not the `docker.io` package)
sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io
sudo systemctl enable --now docker
```

Note: `techhunt` is **not** added to the `docker` group (see §1's
reasoning) — it reaches Docker only via the scoped wrapper installed below.

**Install the scoped sudo wrapper** (see
[src/functions/dockerCommand.ts](../src/functions/dockerCommand.ts) for the
full "why"):

```bash
sudo cp deploy/docker-wrapper.sh /usr/local/bin/techhunt-docker-wrapper.sh
sudo chmod 0755 /usr/local/bin/techhunt-docker-wrapper.sh
sudo chown root:root /usr/local/bin/techhunt-docker-wrapper.sh

sudo cp deploy/techhunt-sudoers /etc/sudoers.d/techhunt
sudo chmod 0440 /etc/sudoers.d/techhunt
sudo visudo -c   # MUST print "parsed OK" for both files before continuing
```

## 10. Install Caddy

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

Edit `deploy/caddy/Caddyfile` to your actual DuckDNS subdomain, then:

```bash
sudo cp deploy/caddy/Caddyfile /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Follow the staging-ACID note inside that file while first getting it
working — production Let's Encrypt has a real weekly rate limit per
domain, easy to burn through while iterating.

## 11. Clone the repo, install dependencies, configure secrets

```bash
sudo mkdir -p /opt/techhunt
sudo chown techhunt:techhunt /opt/techhunt
sudo -u techhunt git clone <your-repo-url> /opt/techhunt/techhunt-2026-main
cd /opt/techhunt/techhunt-2026-main
sudo -u techhunt npm ci
```

Create `/opt/techhunt/techhunt-2026-main/.env.production` from
`.env.example`, filling in real values:

```bash
sudo -u techhunt cp .env.example .env.production
sudo -u techhunt nano .env.production
```

- `DATABASE_URL=postgresql://techhunt:<password from step 8>@localhost:5432/techhunt`
- `AUTH_SECRET=` — generate with `openssl rand -base64 33` (prefer this
  over `npx auth secret` on a prod box — no reason to pull an unrelated npm
  package at deploy time for a one-off secret).
- `GOOGLE_ACCOUNT_EMAIL` / `GOOGLE_APP_PASSWORD` — the dedicated account
  from §3.
- `HOST=https://techhunt2026.duckdns.org`
- `SSH_HOST=techhunt2026.duckdns.org` — **not** `localhost`, or players
  can't reach their containers.
- `NEXT_PUBLIC_LOCKUP_TIME` — a placeholder timestamp for now; set the real
  value in step 14, right before the event.
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — real admin credentials for
  this event, not the repo's defaults.

Lock down permissions — this file holds real secrets:

```bash
sudo chown root:techhunt /opt/techhunt/techhunt-2026-main/.env.production
sudo chmod 640 /opt/techhunt/techhunt-2026-main/.env.production
```

Keep the deployment checkout on `main` and do not make local tracked-file
edits in it. The CD workflow deliberately uses `git pull --ff-only`: it
will stop rather than overwrite an unexpected local edit to the live source
tree.

## 12. Register the self-hosted GitHub Actions runner

In your GitHub repo: **Settings → Actions → Runners → New self-hosted
runner** (choose Linux/ARM64), and follow the displayed steps **as the
`techhunt` user**:

```bash
sudo -u techhunt -i
mkdir actions-runner && cd actions-runner
# paste the download + ./config.sh --url ... --token ... commands GitHub shows you
exit

cd /home/techhunt/actions-runner
sudo ./svc.sh install techhunt
sudo ./svc.sh start
```

Confirm the runner shows **Idle** in the repo's Settings → Actions →
Runners page before merging anything that touches
[.github/workflows/cd.yml](../.github/workflows/cd.yml) to `main` — a push
against a runner that isn't there yet just hangs. The workflow builds in
`/opt/techhunt/techhunt-2026-main`, the exact directory used by systemd;
the Actions checkout is not used as the deploy artifact. The clone in that
directory must therefore be able to fetch `origin` as the `techhunt` user.
For a private GitHub repository, add a read-only deploy key to that user or
use another non-interactive, read-only Git credential before enabling CD.

## 13. First build, migration, SSH image, and seed — done by hand once

Do this manually before trusting it to CI/CD, to prove the whole chain
works:

```bash
cd /opt/techhunt/techhunt-2026-main
sudo -u techhunt bash -lc '
  set -a
  . ./.env.production
  set +a
  npm ci
  npm run build
  cp -r public .next/standalone/
  mkdir -p .next/standalone/.next
  cp -r .next/static .next/standalone/.next/
  npx drizzle-kit migrate
'
```

The explicit environment load is required for `drizzle-kit migrate`:
Drizzle is a separate CLI process and does not receive systemd's
`EnvironmentFile`. It also guarantees that build-time public variables,
including `NEXT_PUBLIC_LOCKUP_TIME`, match the production configuration.

Build the SSH challenge image now that the repository exists. It is
intentionally a separate, privileged operator step: the web service is only
allowed to create, stop, and remove tightly constrained containers, not to
build arbitrary Docker images.

```bash
cd /opt/techhunt/techhunt-2026-main
sudo docker build -t techhunt-shell docker/techhunt-shell
```

Run that command again before deploying any change under
`docker/techhunt-shell/`. Existing team containers keep their old image;
have teams reset their SSH access only if the challenge update is intended
to affect them. For a live event, avoid changing this image unless there is
a genuine challenge-breaking issue.

Install the systemd units:

```bash
sudo cp deploy/systemd/techhunt-web.service /etc/systemd/system/
sudo cp deploy/systemd/techhunt-ssh-reaper.service /etc/systemd/system/
sudo cp deploy/systemd/techhunt-ssh-reaper.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now techhunt-web
sudo systemctl enable --now techhunt-ssh-reaper.timer
sudo systemctl status techhunt-web   # should be "active (running)"
curl -s http://127.0.0.1:3000/api/health   # {"ok":true}
```

**Then, and only then, seed the story content — exactly once:**

```bash
sudo -u techhunt npm run db:seed
```

[src/drizzle/seed/index.ts](../src/drizzle/seed/index.ts) upserts
questions/assets by chapter number and the admin user by email, so it
won't corrupt participant progress if accidentally re-run mid-event — but
it **does** briefly delete-and-reinsert each question's asset rows (a
moment of broken images/downloads on the questions page while it runs) and
will silently overwrite any question text/flag you've hand-tweaked live
back to whatever's in `content.ts`. Treat "never after go-live" as the
operative rule regardless of the upsert safety net. It also refuses to seed
the default admin password if `DATABASE_URL` doesn't point at localhost —
confirm you're pointed at the production DB, not accidentally your laptop,
before running it there.

## 14. Set the real competition start time

`NEXT_PUBLIC_LOCKUP_TIME` is inlined into the client bundle at **build**
time, not read at runtime — updating `.env.production` alone does nothing
until you rebuild:

```bash
sudo -u techhunt nano .env.production   # set the real unix-ms start time
sudo -u techhunt npm run build
sudo -u techhunt cp -r public .next/standalone/ && sudo -u techhunt cp -r .next/static .next/standalone/.next/
sudo systemctl restart techhunt-web
```

## 15. Merge the CD workflow, cut over DNS

With steps 6–13 done and verified by hand, merge
[.github/workflows/cd.yml](../.github/workflows/cd.yml) to `main` and
confirm a push triggers a green run against the self-hosted runner and the
`/api/health` smoke test passes — this validates the automated path
matches what you just did manually.

Only then point DuckDNS at the VM (if you hadn't already in step 5) and
flip the Caddyfile from staging to production ACME. Do a full
signup → login → OTP → flag-submit → scoreboard walkthrough over the
**public** domain before calling this done.

## 16. Load testing

Install [k6](https://k6.io) (or Artillery) and run a script simulating 200
virtual users against `/`, `/questions`, `/scoreboard`, and a flag
submission, against the **live** domain (not localhost — Caddy/network
behavior differs). While it runs, watch:

```bash
htop                                  # overall CPU/memory
docker stats                          # SSH sandbox containers, once some exist
sudo -u postgres psql -c "select count(*) from pg_stat_activity;"
```

Confirm the connection pool (`src/drizzle/index.ts`, `max: 20`) and
`CPUWeight` tuning hold up under real concurrency — if Postgres connections
are maxing out, `max_connections` in `postgresql.conf` (default 100) has
plenty of room to raise further.

## 17. Monitoring

Set up a free [UptimeRobot](https://uptimerobot.com) monitor (or similar)
against `https://<your-domain>/api/health`, 5-minute interval, alerting to
email/SMS. This route checks Postgres connectivity, not just "the process
is up" — see [src/app/api/health/route.ts](../src/app/api/health/route.ts).

## 18. Backups

During the event window, back up more often than you think you need to —
flag submissions are unrecoverable if lost:

```bash
sudo mkdir -p /var/backups/techhunt
sudo crontab -e
# add:
0 * * * * PGPASSWORD='<password>' pg_dump -U techhunt -h localhost techhunt | gzip > /var/backups/techhunt/techhunt-$(date +\%Y\%m\%dT\%H).sql.gz
0 3 * * * find /var/backups/techhunt -mtime +2 -delete
```

## 19. Day-of runbook

Before opening registration/login:

- [ ] `NEXT_PUBLIC_LOCKUP_TIME` in the **built** bundle matches the
      announced start time (view page source / check Network tab — not
      just the `.env.production` value, since it must have been rebuilt).
- [ ] `systemctl status techhunt-web postgresql caddy docker techhunt-ssh-reaper.timer`
      — all active.
- [ ] `curl https://<domain>/api/health` → `{"ok":true}`.
- [ ] The seed has already been run once, and no further seed runs are
      planned for the rest of the event.
- [ ] `HOST` in `.env.production` matches the live domain (certificate
      links break otherwise).
- [ ] UptimeRobot (or equivalent) shows green.
- [ ] `journalctl -u techhunt-web -f` tailed during the opening minutes to
      catch anything the smoke test missed.

During the event, if memory/CPU pressure shows up sooner than the capacity
plan in §2 estimates: drop `HOURS_IDLE_THRESHOLD` in
[scripts/reapIdleSsh.ts](../scripts/reapIdleSsh.ts) from `4` to `1`,
redeploy, and it takes effect on the timer's next run (~20 min).

## 20. Post-event teardown

```bash
# Final backup
sudo -u postgres pg_dump techhunt | gzip > /var/backups/techhunt/final-$(date +%Y%m%dT%H%M).sql.gz

# Clean up SSH sandbox containers
docker ps -a --filter name=techhunt-ssh- --format '{{.Names}}'
sudo /usr/local/bin/techhunt-docker-wrapper.sh rm ...   # per name, or loop over the list above
```

Decide whether to leave the VM running (certificates and the scoreboard
stay reachable at the same URL) or terminate it — it costs nothing either
way on the Always Free tier, so there's no cost pressure to tear it down
immediately.
