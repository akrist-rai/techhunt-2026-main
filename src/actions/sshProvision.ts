"use server";

// Provisions (or returns) a team's pwnable.kr-style SSH shell-access
// container for chapter 9, "When Boundaries Break" — see the plan's §5 and
// docker/techhunt-shell/. One isolated container per team, never a shared
// box: teams cannot see or affect each other's sandbox.
//
// This runs `docker` directly on the app server's host, so it requires the
// Next.js process to have Docker CLI + daemon access. That's a real
// deployment constraint worth calling out to whoever runs this in
// production (e.g. mount the Docker socket, or move provisioning to a
// small sidecar service with the same access) — fine for local dev where
// the app and Docker run on the same machine.

import { execFile } from "child_process";
import { promisify } from "util";
import { db } from "@/drizzle";
import { eq } from "drizzle-orm";
import { sshAccessTable } from "@/drizzle/schema";
import { auth } from "@/functions/auth";
import { Errors } from "@/classes/Errors";
import { DateTime } from "luxon";
import { encrypt, decrypt, generatePassword } from "@/functions/sshCrypto";
import net from "net";

const execFileAsync = promisify(execFile);

const IMAGE = "techhunt-shell";
const PORT_RANGE_START = 22000;
const PORT_RANGE_END = 22999;
const SSH_HOST = process.env.SSH_HOST || "localhost";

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
    await execFileAsync("docker", ["rm", "-f", containerName]).catch(() => {});

    const { stdout } = await execFileAsync("docker", [
      "run",
      "-d",
      "--name", containerName,
      "-e", `PLAYER_PASSWORD=${password}`,
      "-p", `${port}:22`,
      "--pids-limit", "64",
      "--memory", "256m",
      "--cpus", "0.5",
      "--restart", "unless-stopped",
      IMAGE,
    ]);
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
    return Errors.DBError(e);
  }
}

export async function resetSshAccess() {
  try {
    const payload = await auth();
    const existing = await db.query.sshAccessTable.findFirst({
      where: eq(sshAccessTable.user_id, payload.id),
    });
    if (existing) {
      await execFileAsync("docker", ["rm", "-f", `techhunt-ssh-${payload.id.slice(0, 8)}`]).catch(() => {});
      await db.delete(sshAccessTable).where(eq(sshAccessTable.user_id, payload.id));
    }
    return await getOrProvisionSshAccess();
  } catch (e) {
    return Errors.DBError(e);
  }
}
