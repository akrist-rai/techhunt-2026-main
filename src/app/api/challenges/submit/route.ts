import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle";
import { questionTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { verifyAccessToken } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rateLimit";
import { submitFlag } from "@/lib/game/submitFlag";

// The public, cross-origin flag-submission endpoint. Each of the 13
// challenges is its own separately-hosted, separately-themed frontend —
// not a page inside this app — so they can't call the internal
// src/actions/flagSubmit.ts server action directly (that only works
// same-origin). They call this instead, carrying the same session JWT
// the player already had from signing in on the hub, handed to them via
// a URL query param at each site-to-site redirect (see
// src/app/api/challenges/[slug]/enter/route.ts for the very first hop,
// and the `unlocked.entry_url` this route itself returns for every hop
// after that) rather than a cookie, since cookies don't cross origins.
//
// No CSRF concern here despite the permissive CORS: auth is a bearer
// token in a header a cross-site page can't forge on a victim's behalf
// (unlike a cookie, which rides along automatically), so `Origin: *` is
// fine rather than an allowlist of the 13 sites' exact hosts.
const SUBMIT_LIMIT = 15;
const SUBMIT_WINDOW_MS = 60 * 1000;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return json({ error: true, message: "Missing bearer token" }, 401);
  }

  let userId: string;
  try {
    const payload = await verifyAccessToken(token);
    userId = payload.id;
  } catch {
    return json({ error: true, message: "Invalid or expired token" }, 401);
  }

  const { allowed, retryAfterMs } = rateLimit(
    `challengeSubmit:${userId}`,
    SUBMIT_LIMIT,
    SUBMIT_WINDOW_MS,
  );
  if (!allowed) {
    return json(
      {
        error: true,
        message: `Too many attempts — try again in ${Math.ceil(retryAfterMs / 1000)}s.`,
      },
      429,
    );
  }

  let body: { slug?: unknown; flag?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: true, message: "Invalid JSON body" }, 400);
  }
  if (typeof body.slug !== "string" || typeof body.flag !== "string") {
    return json({ error: true, message: "Body must be { slug, flag }" }, 400);
  }

  const question = await db.query.questionTable.findFirst({
    where: eq(questionTable.slug, body.slug),
    columns: { id: true },
  });
  if (!question) {
    return json({ error: true, message: "Unknown challenge" }, 404);
  }

  try {
    const result = await submitFlag(userId, question.id, body.flag);
    if (result.error) {
      return json(result, 200);
    }
    // Same token this request authenticated with, forwarded to the next
    // site — see the module comment above.
    const entry_url = result.unlocked?.site_url
      ? `${result.unlocked.site_url}${result.unlocked.site_url.includes("?") ? "&" : "?"}t=${encodeURIComponent(token)}`
      : null;
    return json({
      error: false,
      message: result.message,
      unlocked: result.unlocked
        ? { title: result.unlocked.title, slug: result.unlocked.slug, entry_url }
        : null,
    });
  } catch (e) {
    console.error("Challenge flag submission failed", e);
    return json({ error: true, message: "A server error occurred. Please try again later." }, 500);
  }
}
