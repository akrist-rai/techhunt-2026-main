import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/drizzle";
import { questionTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/server/auth";

// The one place a hub session (an httpOnly cookie, invisible to any
// other origin) turns into a bearer token an external challenge site can
// actually use. A player hits this by clicking a challenge on /questions
// that has a site_url — see src/components/challenge-grid.tsx — gets
// redirected straight to that site with `?t=<token>` appended, and from
// there each further hop is minted by
// src/app/api/challenges/submit/route.ts's `unlocked.entry_url` instead
// (that request already carries the token, so it just forwards the same
// one rather than needing this cookie-reading step again).
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let payload;
  try {
    payload = await auth();
  } catch {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const question = await db.query.questionTable.findFirst({
    where: eq(questionTable.slug, slug),
    columns: { site_url: true },
  });
  if (!question?.site_url) {
    return NextResponse.redirect(new URL("/questions", req.url));
  }

  const rawToken = (await cookies()).get("access_token")?.value;
  if (!rawToken) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  void payload; // only needed to confirm the cookie verifies before forwarding it

  const separator = question.site_url.includes("?") ? "&" : "?";
  return NextResponse.redirect(
    `${question.site_url}${separator}t=${encodeURIComponent(rawToken)}`,
  );
}
