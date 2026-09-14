"use server";

import bcrypt from "bcrypt";
import { db } from "@/drizzle";
import { eq } from "drizzle-orm";
import { userTable } from "@/drizzle/schema";
import { Errors } from "@/classes/Errors";
import { cookies } from "next/headers";
import { Payload } from "@/types/Payload";
import { generateJWT } from "@/functions/auth";
import { rateLimit } from "@/functions/rateLimit";

// Keyed by the submitted email (pre-auth, so there's no user id yet) to
// blunt scripted password guessing without locking out a real team that
// mistypes their password a couple of times.
const SIGNIN_LIMIT = 8;
const SIGNIN_WINDOW_MS = 5 * 60 * 1000;

export async function signIn(email: string, password: string) {
  try {
    if (!process.env.AUTH_SECRET) {
      // A JWT cannot be signed without this. Returning a useful error here
      // keeps a missing deployment setting from looking like a failed click.
      return Errors.Unsuccessful(
        "Sign-in is unavailable: AUTH_SECRET has not been configured.",
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail.length > 254 ||
      password.length > 128 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return Errors.Unsuccessful("Incorrect email or password");
    }

    const { allowed, retryAfterMs } = rateLimit(
      `signin:${normalizedEmail}`,
      SIGNIN_LIMIT,
      SIGNIN_WINDOW_MS,
    );
    if (!allowed) {
      return Errors.Unsuccessful(
        `Too many attempts — try again in ${Math.ceil(retryAfterMs / 1000)}s.`,
      );
    }

    if (
      process.env.NEXT_PUBLIC_LOCKUP_TIME &&
      new Date(parseInt(process.env.NEXT_PUBLIC_LOCKUP_TIME)) < new Date()
    ) {
      const user = await db.query.userTable.findFirst({
        where: eq(userTable.email, normalizedEmail),
      });

      if (!user) {
        return Errors.Unsuccessful("Incorrect email or password");
      }

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return Errors.Unsuccessful("Incorrect email or password");
      }

      const payload = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      } as Payload;

      const token = await generateJWT(payload);
      (await cookies()).set("access_token", token, {
        httpOnly: true,
        // `secure` requires HTTPS; only enforce it once deployed, so local
        // http://localhost dev still works.
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        // Matches generateJWT's own 4-week token expiration in src/functions/auth.ts.
        maxAge: 60 * 60 * 24 * 7 * 4,
      });

      return {
        message: "Sign in successful",
        error: false,
        data: payload,
      };
    } else {
      return Errors.Unsuccessful("Sign in is locked");
    }
  } catch (e) {
    console.error("Sign-in failed", e);
    return Errors.DBError();
  }
}
