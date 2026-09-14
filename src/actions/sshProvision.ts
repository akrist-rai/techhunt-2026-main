"use server";

// Provisions (or returns) a team's pwnable.kr-style SSH shell-access
// container for chapter 9, "When Boundaries Break" — see the plan's §5 and
// docker/techhunt-shell/. One isolated container per team, never a shared
// box: teams cannot see or affect each other's sandbox.
//
// This runs `docker` on the app server's host, so it requires the Next.js
// process to have Docker CLI + daemon access. In production that's via a
// narrowly-scoped sudo wrapper, not group membership or a mounted socket —
// see src/functions/dockerCommand.ts and docs/deployment.md for the full
// reasoning. Local dev falls back to plain `docker` (app and Docker run on
// the same unprivileged machine there).

import { execFile } from "child_process";
import { promisify } from "util";
import { db } from "@/drizzle";
import { eq } from "drizzle-orm";
import { sshAccessTable, userTable } from "@/drizzle/schema";
import { auth } from "@/functions/auth";
import { Errors } from "@/classes/Errors";
import { DateTime } from "luxon";
import { encrypt, decrypt, generatePassword } from "@/functions/sshCrypto";
import { dockerCommand } from "@/functions/dockerCommand";
import net from "net";

const execFileAsync = promisify(execFile);

const IMAGE = "techhunt-shell";
const PORT_RANGE_START = 22000;
const PORT_RANGE_END = 22999;
const SSH_HOST = process.env.SSH_HOST || "localhost";
const SSH_CHAPTER = 9;

async function isPortFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen(port, "0.0.0.0");
  });
}

async function findFreePort(): Promise<number> {
  for (let port = PORT_RANGE_START; port <= PORT_RANGE_END; port++) {
    if (await isPortFree(port)) return port;
  }
  throw new Error("No free port in SSH range");
}

export async function getOrProvisionSshAccess() {
  try {
    const payload = await auth();

    // Server actions are callable independently of their rendered UI. Do
    // not let a participant create a Docker-backed challenge box before
    // they have legitimately reached chapter 9.
    const user = await db.query.userTable.findFirst({
      where: eq(userTable.id, payload.id),
      columns: { progress: true },
    });
    if (!user || user.progress < SSH_CHAPTER) {
      return Errors.AuthError("Reach chapter 9 before provisioning SSH access.");
    }

    const existing = await db.query.sshAccessTable.findFirst({
      where: eq(sshAccessTable.user_id, payload.id),
    });

    if (existing && existing.status === "running") {
      return {
        error: false,
        host: existing.host,
        port: existing.port,
        username: existing.username,
        password: decrypt(existing.password),
      };
    }

    // Provision a fresh container for this team.
    const port = await findFreePort();
    const password = generatePassword();
    const containerName = `techhunt-ssh-${payload.id.slice(0, 8)}`;

    // Best-effort cleanup of any stale container with the same name
    // (e.g. left over from a previous failed provision attempt).
    {
      const { cmd, args } = dockerCommand(["rm", "-f", containerName]);
      await execFileAsync(cmd, args).catch(() => {});
    }

    // Caps sized for ~200 teams on a single 4-OCPU/24GB host (see
    // docs/deployment.md's capacity plan): 256m x 200 would be 51.2GB, more
    // than double the whole VM's RAM. 96m gives ~3x headroom over an idle
    // ubuntu+sshd container's observed baseline (well under 30MB) while
    // keeping the worst-case ceiling (200 x 96m = 19.2GB) survivable
    // alongside Postgres/Next.js/Caddy/OS. --memory-swap equal to --memory
    // disables swap for this cgroup entirely — thrashing 200 containers'
    // worth of swap would be worse than a clean OOM-kill of one. --cpus
    // lowered to 0.25 since CPU, not memory, is the tighter shared
    // resource at this scale; see scripts/reapIdleSsh.ts for the
    // complementary idle-container reaper.
    const { cmd, args } = dockerCommand([
      "run",
      "-d",
      "--name",
      containerName,
      "-e",
      `PLAYER_PASSWORD=${password}`,
      "-p",
      `${port}:22`,
      "--pids-limit",
      "64",
      "--memory",
      "96m",
      "--memory-swap",
      "96m",
      "--cpus",
      "0.25",
      "--restart",
      "unless-stopped",
      IMAGE,
    ]);
    const { stdout } = await execFileAsync(cmd, args);
    const containerId = stdout.trim();

    const now = DateTime.now().toISO();

    if (existing) {
      await db
        .update(sshAccessTable)
        .set({
          host: SSH_HOST,
          port,
          username: "player",
          password: encrypt(password),
          container_id: containerId,
          status: "running",
          created_at: now,
        })
        .where(eq(sshAccessTable.user_id, payload.id));
    } else {
      await db.insert(sshAccessTable).values({
        user_id: payload.id,
        host: SSH_HOST,
        port,
        username: "player",
        password: encrypt(password),
        container_id: containerId,
        status: "running",
        created_at: now,
      });
    }

    return { error: false, host: SSH_HOST, port, username: "player", password };
  } catch (e) {
    console.error("SSH provisioning failed", e);
    return Errors.DBError();
  }
}

export async function resetSshAccess() {
  try {
    const payload = await auth();
    const existing = await db.query.sshAccessTable.findFirst({
      where: eq(sshAccessTable.user_id, payload.id),
    });
    if (existing) {
      const { cmd, args } = dockerCommand([
        "rm",
        "-f",
        `techhunt-ssh-${payload.id.slice(0, 8)}`,
      ]);
      await execFileAsync(cmd, args).catch(() => {});
      await db
        .delete(sshAccessTable)
        .where(eq(sshAccessTable.user_id, payload.id));
    }
    return await getOrProvisionSshAccess();
  } catch (e) {
    console.error("SSH reset failed", e);
    return Errors.DBError();
  }
}
