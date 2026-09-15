"use server";

import { db } from "@/drizzle";
import { eq, and, sql } from "drizzle-orm";
import { questionTable, submissionTable } from "@/drizzle/schema";
import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rateLimit";
import { flagMatches } from "@/lib/game/flagMatch";
import { DateTime } from "luxon";

// Counterpart to flagSubmit.ts for the non-sequential "First Fucks" bonus
// questions (seeded with `no` >= 900 — see content.ts). flagSubmit.ts's
// `user.progress !== question.no` gate would reject every bonus
// submission outright (progress only ever tracks the main 0-12 sequence),
// and bonus solves must never advance or otherwise touch main-story
// progress — they're a separate, optional side track. This action skips
// the progress gate entirely and never writes to userTable.

const SUBMIT_LIMIT = 15;
const SUBMIT_WINDOW_MS = 60 * 1000;

const BONUS_MIN_NO = 900;

export async function bonusFlagSubmit(questionID: string, flag: string) {
  try {
    const payload = await auth();

    const { allowed, retryAfterMs } = rateLimit(
      `bonusFlagSubmit:${payload.id}`,
      SUBMIT_LIMIT,
      SUBMIT_WINDOW_MS,
    );
    if (!allowed) {
      return Errors.Unsuccessful(
        `Too many attempts — try again in ${Math.ceil(retryAfterMs / 1000)}s.`,
      );
    }

    try {
      return await db.transaction(async (tx) => {
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${questionID}))`);
        const question = await tx.query.questionTable.findFirst({
          where: eq(questionTable.id, questionID),
        });

        if (!question) return Errors.NotFound("Question doesn't exist");
        if (question.no < BONUS_MIN_NO) {
          return Errors.Unsuccessful("Not a bonus question");
        }

        const existing = await tx.query.submissionTable.findFirst({
          where: and(
            eq(submissionTable.question_id, questionID),
            eq(submissionTable.user_id, payload.id),
          ),
        });
        if (existing) {
          return Errors.Unsuccessful("Already solved");
        }

        if (!flagMatches(question.flag, flag)) {
          return Errors.Unsuccessful("Wrong Answer!");
        }

        const submissionCount = await tx.$count(
          submissionTable,
          eq(submissionTable.question_id, questionID),
        );
        await tx.insert(submissionTable).values({
          question_id: questionID,
          user_id: payload.id,
          position: submissionCount + 1,
          time: DateTime.now().toISO(),
        });

        return {
          message: "Correct Answer!",
          error: false,
        };
      });
    } catch (e) {
      console.error("Bonus flag submission failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}
