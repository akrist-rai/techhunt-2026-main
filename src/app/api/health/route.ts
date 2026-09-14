import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/drizzle";

// Used by both the uptime monitor (docs/deployment.md) and the CD
// workflow's post-restart smoke test. Deliberately touches Postgres rather
// than just returning 200 — catches "the process is up but the DB pool is
// wedged," which a plain `curl /` would miss since the landing page doesn't
// query the database. Exempted from the auth-required redirect in
// src/middleware.ts.
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 503 },
    );
  }
}
