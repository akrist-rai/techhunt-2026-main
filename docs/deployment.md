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
├─ Next.js app (native, systemd)  — node .next/standalone/server.js
└─ Postgres 16 (native, apt)      — localhost-only, pg_dump backups

DNS: free DuckDNS subdomain → the VM's static public IP
CI:  GitHub Actions (hosted runner)      — lint + build on every PR
CD:  GitHub Actions (self-hosted runner, installed ON the VM) — build/migrate/restart on push to main
```

**Why one VM.** The app no longer needs Docker at all — chapter 9's
challenge ships as a downloadable binary now, not a live per-team SSH
sandbox, so there's no persistent daemon, no inbound port range, and no
privileged container-provisioning code path left to host. A single VM is
still the simplest, cheapest option for what remains (a Next.js process
plus a colocated Postgres instance), but there's no longer an architectural
reason ruling out a fully serverless deployment (e.g. Vercel + a managed
Postgres) if that's ever preferred — that migration is out of scope for
this runbook, which documents the VM path actually in use.

## 2. Prerequisites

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
- An [uploadthing](https://uploadthing.com) account + API token — used to
  host the player rulebook PDF and any other organizer-uploaded downloads
  (see [src/app/api/uploadthing/core.ts](../src/app/api/uploadthing/core.ts)).
- This repo pushed to a GitHub repository, with Actions enabled.

## 3. Provision the VM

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
  Free instances, which matters for step 4's DNS setup.

Ampere A1 capacity is sometimes constrained in a given region — if instance
creation fails with an out-of-capacity error, try a different
Always-Free-eligible region.

## 4. DNS — DuckDNS

1. Sign into DuckDNS, create a subdomain (e.g. `techhunt2026` →
   `techhunt2026.duckdns.org`), and point it at the VM's public IP from
   step 3.
2. Since the IP is static, that's sufficient for the event. As
   belt-and-suspenders against an IP change (e.g. after a VM stop/start
   cycle, which Oracle _can_ reassign a new ephemeral IP for unless you've
   reserved it), add a cron job on the VM to keep it fresh:
   ```bash
   crontab -e
   # add:
   */5 * * * * curl -s "https://www.duckdns.org/update?domains=techhunt2026&token=<your-duckdns-token>&ip=" >/dev/null
   ```

## 5. VM hardening

SSH in as `ubuntu` (or the default user for the image) using the key from
step 3, then:

```bash
sudo apt update && sudo apt upgrade -y

# Dedicated service account — the app runs as this user, never root.
sudo adduser --disabled-password --gecos "" techhunt
sudo mkdir -p /home/techhunt/.ssh
sudo cp ~/.ssh/authorized_keys /home/techhunt/.ssh/   # if you want to SSH in as techhunt directly; optional
sudo chown -R techhunt:techhunt /home/techhunt/.ssh
sudo chmod 700 /home/techhunt/.ssh && sudo chmod 600 /home/techhunt/.ssh/authorized_keys

# Disable root login and password auth over SSH
sudo sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart sshd

# Firewall — allow the web ports and admin SSH from wherever you'll
# administer from.
sudo apt install -y ufw
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp                 # tighten to `ufw allow from <organizer-IP> to any port 22` if your organizer IPs are static
sudo ufw enable

# Optional but recommended if admin SSH stays open broadly:
sudo apt install -y fail2ban
```

## 6. Install Node 22

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # confirm v22.x — should match .nvmrc
```

## 7. Install Postgres 16 (native)

```bash
sudo apt install -y postgresql postgresql-contrib
sudo -u postgres psql -c "CREATE ROLE techhunt WITH LOGIN PASSWORD '<a-strong-password>';"
sudo -u postgres psql -c "CREATE DATABASE techhunt OWNER techhunt;"
```

Confirm Postgres only listens on localhost (the default) —
`listen_addresses` in `/etc/postgresql/16/main/postgresql.conf` should be
`localhost`, not `*`. There's no reason for it to be reachable beyond the
app on the same machine.

Give it a CPU scheduling edge over the app under real contention:

```bash
sudo mkdir -p /etc/systemd/system/postgresql.service.d
sudo cp deploy/systemd/postgresql-cpuweight.conf /etc/systemd/system/postgresql.service.d/override.conf
sudo systemctl daemon-reload
sudo systemctl restart postgresql
```

## 8. Install Caddy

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

## 9. Clone the repo, install dependencies, configure secrets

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

- `DATABASE_URL=postgresql://techhunt:<password from step 7>@localhost:5432/techhunt`
- `AUTH_SECRET=` — generate with `openssl rand -base64 33` (prefer this
  over `npx auth secret` on a prod box — no reason to pull an unrelated npm
  package at deploy time for a one-off secret).
- `GOOGLE_ACCOUNT_EMAIL` / `GOOGLE_APP_PASSWORD` — the dedicated account
  from §2.
- `UPLOADTHING_TOKEN` — the token from your uploadthing dashboard (§2).
- `HOST=https://techhunt2026.duckdns.org`
- `NEXT_PUBLIC_LOCKUP_TIME` — a placeholder timestamp for now; set the real
  value in step 12, right before the event.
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

## 10. Register the self-hosted GitHub Actions runner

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

## 11. First build, migration, and seed — done by hand once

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

Install the systemd unit:

```bash
sudo cp deploy/systemd/techhunt-web.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now techhunt-web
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

## 12. Set the real competition start time

`NEXT_PUBLIC_LOCKUP_TIME` is inlined into the client bundle at **build**
time, not read at runtime — updating `.env.production` alone does nothing
until you rebuild:

```bash
sudo -u techhunt nano .env.production   # set the real unix-ms start time
sudo -u techhunt npm run build
sudo -u techhunt cp -r public .next/standalone/ && sudo -u techhunt cp -r .next/static .next/standalone/.next/
sudo systemctl restart techhunt-web
```

## 13. Merge the CD workflow, cut over DNS

With steps 5–11 done and verified by hand, merge
[.github/workflows/cd.yml](../.github/workflows/cd.yml) to `main` and
confirm a push triggers a green run against the self-hosted runner and the
`/api/health` smoke test passes — this validates the automated path
matches what you just did manually.

Only then point DuckDNS at the VM (if you hadn't already in step 4) and
flip the Caddyfile from staging to production ACME. Do a full
signup → login → OTP → flag-submit → scoreboard walkthrough over the
**public** domain before calling this done.

## 14. Load testing

Install [k6](https://k6.io) (or Artillery) and run a script simulating 200
virtual users against `/`, `/questions`, `/scoreboard`, and a flag
submission, against the **live** domain (not localhost — Caddy/network
behavior differs). While it runs, watch:

```bash
htop                                  # overall CPU/memory
sudo -u postgres psql -c "select count(*) from pg_stat_activity;"
```

Confirm the connection pool (`src/drizzle/index.ts`, `max: 20`) holds up
under real concurrency — if Postgres connections are maxing out,
`max_connections` in `postgresql.conf` (default 100) has plenty of room to
raise further.

## 15. Monitoring

Set up a free [UptimeRobot](https://uptimerobot.com) monitor (or similar)
against `https://<your-domain>/api/health`, 5-minute interval, alerting to
email/SMS. This route checks Postgres connectivity, not just "the process
is up" — see [src/app/api/health/route.ts](../src/app/api/health/route.ts).

## 16. Backups

During the event window, back up more often than you think you need to —
flag submissions are unrecoverable if lost:

```bash
sudo mkdir -p /var/backups/techhunt
sudo crontab -e
# add:
0 * * * * PGPASSWORD='<password>' pg_dump -U techhunt -h localhost techhunt | gzip > /var/backups/techhunt/techhunt-$(date +\%Y\%m\%dT\%H).sql.gz
0 3 * * * find /var/backups/techhunt -mtime +2 -delete
```

## 17. Day-of runbook

Before opening registration/login:

- [ ] `NEXT_PUBLIC_LOCKUP_TIME` in the **built** bundle matches the
      announced start time (view page source / check Network tab — not
      just the `.env.production` value, since it must have been rebuilt).
- [ ] `systemctl status techhunt-web postgresql caddy` — all active.
- [ ] `curl https://<domain>/api/health` → `{"ok":true}`.
- [ ] The seed has already been run once, and no further seed runs are
      planned for the rest of the event.
- [ ] `HOST` in `.env.production` matches the live domain (certificate
      links break otherwise).
- [ ] UptimeRobot (or equivalent) shows green.
- [ ] `journalctl -u techhunt-web -f` tailed during the opening minutes to
      catch anything the smoke test missed.

## 18. Post-event teardown

```bash
# Final backup
sudo -u postgres pg_dump techhunt | gzip > /var/backups/techhunt/final-$(date +%Y%m%dT%H%M).sql.gz
```

Decide whether to leave the VM running (certificates and the scoreboard
stay reachable at the same URL) or terminate it — it costs nothing either
way on the Always Free tier, so there's no cost pressure to tear it down
immediately.
