import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { Payload } from "@/types/Payload";

// Verifies the session cookie's signature and expiry — not just its
// presence. Without this, an expired or tampered JWT used to sail through
// middleware and only fail later when auth() throws inside a server
// component/action, with no error.tsx to catch it: a raw crash instead of a
// clean redirect to login.
async function verifySession(req: NextRequest): Promise<Payload | null> {
  const token = req.cookies.get("access_token")?.value;
  if (!token) return null;

  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
    const { payload } = await jwtVerify<Payload>(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export default async function middleware(req: NextRequest) {
  const hadCookie = !!req.cookies.get("access_token");
  const payload = await verifySession(req);
  const isAuthed = !!payload;

  if (
    !isAuthed &&
    req.nextUrl.pathname !== "/" &&
    !req.nextUrl.pathname.startsWith("/certificate") &&
    !req.nextUrl.pathname.startsWith("/api/health")
  ) {
    const res = NextResponse.redirect(
      new URL("/", req.nextUrl.origin).toString(),
    );
    // The cookie was present but invalid/expired — clear it so the client
    // isn't stuck resending a dead token on every request.
    if (hadCookie) res.cookies.delete("access_token");
    return res;
  }

  if (isAuthed && req.nextUrl.pathname === "/") {
    return NextResponse.redirect(
      new URL("/questions", req.nextUrl.origin).toString(),
    );
  }

  // Belt-and-suspenders alongside the server-side role check on the admin
  // pages themselves: a non-admin who's simply authenticated shouldn't even
  // reach the admin UI.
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
    "/((?!_next/static|_next/image|icon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
