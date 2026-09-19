import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { Payload } from "@/types/Payload";

// Verify the session at the request boundary so expired or tampered tokens
// receive a clean redirect rather than reaching a server component/action.
async function verifySession(req: NextRequest): Promise<Payload | null> {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return null;

  try {
    const secret = process.env.AUTH_SECRET;
    if (!secret || secret.length < 32) return null;
    const { payload } = await jwtVerify<Payload & { tokenUse?: string }>(
      token,
      new TextEncoder().encode(secret),
    );
    if (payload.tokenUse === "certificate") return null;
    return payload;
  } catch {
    return null;
  }
}

export default async function proxy(req: NextRequest) {
  const hadCookie = !!req.cookies.get("access_token");
  const payload = await verifySession(req);
  const isAuthed = !!payload;

  if (
    !isAuthed &&
    req.nextUrl.pathname !== "/" &&
    !req.nextUrl.pathname.startsWith("/certificate") &&
    !req.nextUrl.pathname.startsWith("/api/health") &&
    // Cross-origin route for the 13 separately-hosted challenge sites —
    // it authenticates via an `Authorization: Bearer` header instead of
    // this app's own httpOnly cookie (which those sites can't see at
    // all, being a different origin), and does that check itself; see
    // src/app/api/challenges/submit/route.ts. Redirecting it to `/` here
    // would turn every cross-origin submission into a same-origin HTML
    // redirect response instead of the JSON one it's supposed to get.
    !req.nextUrl.pathname.startsWith("/api/challenges/submit")
  ) {
    const res = NextResponse.redirect(
      new URL("/", req.nextUrl.origin).toString(),
    );
    if (hadCookie) res.cookies.delete("access_token");
    return res;
  }

  if (isAuthed && req.nextUrl.pathname === "/") {
    return NextResponse.redirect(
      new URL("/questions", req.nextUrl.origin).toString(),
    );
  }

  if (
    isAuthed &&
    req.nextUrl.pathname.startsWith("/admin") &&
    payload.role !== "admin"
  ) {
    return NextResponse.redirect(
      new URL("/questions", req.nextUrl.origin).toString(),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
