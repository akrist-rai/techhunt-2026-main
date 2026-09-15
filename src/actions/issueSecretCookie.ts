"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { issueGuestToken } from "@/lib/server/secretCookieAuth";

export async function issueSecretCookie() {
  const jar = await cookies();
  jar.set("secret_cookie", issueGuestToken(), {
    // Deliberately not httpOnly — the whole point is that a player reads
    // and edits this value themselves. Never model a real session cookie
    // this way; see src/lib/server/auth.ts for how the real one is set.
    httpOnly: false,
    sameSite: "lax",
    path: "/",
  });
  redirect("/bonus/secret-cookie");
}
