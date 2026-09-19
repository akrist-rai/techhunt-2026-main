"use server";

import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rateLimit";
import { submitFlag, type SubmitFlagResult } from "@/lib/game/submitFlag";

// Used by challenge pages rendered inside this app itself — currently
// just the side-track/bonus downloadable-artifact entries (no >= 900),
// which never left this app's origin. The 13 main challenges each live
// on their own separately-themed site and submit through the public
// cross-origin API instead — see src/app/api/challenges/submit/route.ts,
// which shares the same underlying src/lib/game/submitFlag.ts logic.
const SUBMIT_LIMIT = 15;
const SUBMIT_WINDOW_MS = 60 * 1000;

// Explicit return type, same reason as submitFlag.ts's own — without it,
// inference through this function's nested try/catch (mixing
// SubmitFlagResult's `unlocked` field with the plain Errors.* shapes)
// collapses `unlocked`'s object shape down to `{}` for callers.
type FlagActionResult = SubmitFlagResult | { message: string; error: boolean; data?: unknown };

export async function flagSubmit(
  questionID: string,
  flag: string,
): Promise<FlagActionResult> {
  try {
    const payload = await auth();

    const { allowed, retryAfterMs } = rateLimit(
      `flagSubmit:${payload.id}`,
      SUBMIT_LIMIT,
      SUBMIT_WINDOW_MS,
    );
    if (!allowed) {
      return Errors.Unsuccessful(
        `Too many attempts — try again in ${Math.ceil(retryAfterMs / 1000)}s.`,
      );
    }

    try {
      return await submitFlag(payload.id, questionID, flag);
    } catch (e) {
      console.error("Flag submission failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}
