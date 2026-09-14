// Idle-container reaper for the chapter 9 SSH sandbox subsystem.
//
// Run standalone (systemd timer, see deploy/systemd/techhunt-ssh-reaper.*)
// every ~15-30 min — not a code path inside the Next.js app itself, so it's
// independently testable and keeps sshProvision.ts free of a background
// timer running inside a request-serving process.
//
// Why this exists: src/actions/sshProvision.ts never tears a container down
// on its own — once a team provisions, it runs (memory-capped, but
// resident) for the rest of the event unless the team clicks "reset." At
// ~200 teams that's the main lever if real memory/CPU usage runs hotter
// than the capacity plan in docs/deployment.md estimates: this script stops
// (not removes — cheap to restart, filesystem/state preserved) any
// container idle for HOURS_IDLE_THRESHOLD with no live SSH connection.
// Deliberately never touches a container mid-exploit: "currently has an
// established connection" is checked directly via `ss`, not a last-active
// timestamp, so nobody gets yanked while working the challenge (and no
// schema migration/new column was needed to add this before the event).
//
// Composes with the existing code without changes there:
// getOrProvisionSshAccess() already branches on `status === "running"` vs.
// falling through to re-provision, and re-provisioning already does
// `docker rm -f` (a harmless no-op on an already-stopped container) then a
// fresh `docker run` — so a reaped team's next click just transparently
// gets a new container. The flag file is baked into the image at build
// time, not per-instance state, so recreate-on-demand never loses the
// challenge.
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { execFile } from "child_process";
import { promisify } from "util";
import { and, eq, lt } from "drizzle-orm";
import { db, client } from "@/drizzle";
import { sshAccessTable } from "@/drizzle/schema";
import { dockerCommand } from "@/lib/server/dockerCommand";
import { DateTime } from "luxon";

const execFileAsync = promisify(execFile);

// The main dial to turn during the event if memory/CPU pressure shows up
// sooner than expected (docs/deployment.md's day-of runbook) — drop this to
// 1h with no other code change and redeploy.
const HOURS_IDLE_THRESHOLD = 4;

async function hasEstablishedConnection(port: number): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync("ss", [
      "-Htn",
      "state",
      "established",
      `( sport = :${port} )`,
    ]);
    return stdout.trim().length > 0;
  } catch (e) {
    // If `ss` itself fails (missing binary, permissions), fail safe: treat
    // as "connected" so this run skips reaping rather than risking a
    // false-positive stop of a team mid-exploit.
    console.error(`ss check failed for port ${port}, skipping this cycle:`, e);
    return true;
  }
}

async function main() {
  const cutoff = DateTime.now().minus({ hours: HOURS_IDLE_THRESHOLD }).toISO();

  const candidates = await db.query.sshAccessTable.findMany({
    where: and(
      eq(sshAccessTable.status, "running"),
      lt(sshAccessTable.created_at, cutoff),
    ),
  });

  console.log(
    `[reapIdleSsh] ${candidates.length} container(s) older than ${HOURS_IDLE_THRESHOLD}h to check.`,
  );

  for (const row of candidates) {
    const connected = await hasEstablishedConnection(row.port);
    if (connected) {
      console.log(
        `[reapIdleSsh] user ${row.user_id}: active connection, leaving alone.`,
      );
      continue;
    }

    // Stop by name (same "techhunt-ssh-<8 hex>" convention sshProvision.ts
    // uses for rm) rather than the stored container_id — keeps every docker
    // invocation across this codebase validated against one simple pattern
    // in deploy/docker-wrapper.sh instead of two different id shapes.
    const containerName = `techhunt-ssh-${row.user_id.slice(0, 8)}`;
    console.log(
      `[reapIdleSsh] user ${row.user_id}: idle, stopping ${containerName}.`,
    );
    const { cmd, args } = dockerCommand(["stop", containerName]);
    try {
      await execFileAsync(cmd, args);
      await db
        .update(sshAccessTable)
        .set({ status: "stopped" })
        .where(eq(sshAccessTable.user_id, row.user_id));
    } catch (e) {
      console.error(
        `[reapIdleSsh] failed to stop container for user ${row.user_id}:`,
        e,
      );
    }
  }

  await client.end();
}

main().catch((e) => {
  console.error("[reapIdleSsh] fatal:", e);
  process.exit(1);
});
