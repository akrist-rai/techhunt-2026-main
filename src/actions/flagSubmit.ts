"use server";

import { db } from "@/drizzle";
import { eq, sql } from "drizzle-orm";
import { questionTable, submissionTable, userTable } from "@/drizzle/schema";
import { Errors } from "@/classes/Errors";
import { auth } from "@/functions/auth";
import { rateLimit } from "@/functions/rateLimit";
import { flagMatches } from "@/functions/flagMatch";
import { DateTime } from "luxon";

// Generous enough for a human re-typing a flag a few times, tight enough to
// blunt a script guessing answers.
const SUBMIT_LIMIT = 15;
const SUBMIT_WINDOW_MS = 60 * 1000;

export async function flagSubmit(questionID: string, flag: string) {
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
      return await db.transaction(async (tx) => {
        // Serialize scoring for this question. Without this, simultaneous
        // correct submissions could receive the same leaderboard position.
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${questionID}))`);
        const [question, user] = await Promise.all([
          tx.query.questionTable.findFirst({
            where: eq(questionTable.id, questionID),
          }),
          tx.query.userTable.findFirst({
            where: eq(userTable.id, payload.id),
          }),
        ]);

        if (!question) return Errors.NotFound("Question doesn't exist");
        if (!user) return Errors.NotFound("User doesn't exist");
        // A solved chapter must not be re-submitted, and later chapters must
        // not be attempted by calling the action directly.
        if (user.progress !== question.no) {
          return Errors.Unsuccessful("You can't submit for this question");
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
        await tx
          .update(userTable)
          .set({
            progress: question.no + 1,
          })
          .where(eq(userTable.id, payload.id));

        return {
          message: "Correct Answer!",
          error: false,
        };
      });
    } catch (e) {
      console.error("Flag submission failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}
