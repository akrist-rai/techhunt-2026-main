"use server";

import { db } from "@/drizzle";
import { and, eq, sql } from "drizzle-orm";
import { questionTable, submissionTable, userTable } from "@/drizzle/schema";
import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rateLimit";
import { flagMatches } from "@/lib/game/flagMatch";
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
        // Normally redundant with the progress check above (solving a
        // chapter advances progress past it, which blocks re-submission on
        // its own) — except for the story's real final chapter, where
        // progress deliberately does NOT advance past it (see below), so
        // this is the only thing preventing a duplicate submissionTable row
        // on a second correct submit there.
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

        // userTable.progress has a foreign key into questionTable.no, so
        // advancing past the last chapter (nothing seeded at no+1 — the
        // story's real final chapter) would violate it. Only advance when
        // a next chapter actually exists; otherwise leave progress
        // pointing at the chapter just solved, which is already guaranteed
        // to exist. On that final chapter specifically, question-no.tsx
        // will keep showing the flag form instead of switching to
        // "chapter cleared" (attempt stays true since progress still
        // equals question.no) — a cosmetic quirk on the very last screen
        // of the game, not a functional gap: the `existing` check above
        // already prevents a second submission from doing anything.
        const nextQuestion = await tx.query.questionTable.findFirst({
          where: eq(questionTable.no, question.no + 1),
          columns: { no: true },
        });
        if (nextQuestion) {
          await tx
            .update(userTable)
            .set({
              progress: question.no + 1,
            })
            .where(eq(userTable.id, payload.id));
        }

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
