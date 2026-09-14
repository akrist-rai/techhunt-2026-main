import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/drizzle/schema";

const connectionString = process.env.DATABASE_URL!;

// Disable prefetch as it is not supported for "Transaction" pool mode.
// Pool sized for a single long-lived Node process serving ~200 concurrent
// participants (this app runs as one systemd-managed process, not
// serverless — see docs/deployment.md — so one pool for the process's
// whole lifetime is the right model). The postgres.js default of 10 is
// tight for login/scoreboard bursts; 20 leaves headroom under Postgres's
// own default max_connections (100) alongside the reaper script and any
// manual psql sessions.
export const client = postgres(connectionString, {
  prepare: false,
  max: 20,
  idle_timeout: 20,
  max_lifetime: 60 * 30,
});
export const db = drizzle(client, { schema: schema });
