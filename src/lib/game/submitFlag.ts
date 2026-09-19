import { db } from "@/drizzle";
import { and, eq, sql } from "drizzle-orm";
import { questionTable, submissionTable } from "@/drizzle/schema";
import { flagMatches } from "@/lib/game/flagMatch";
import { DateTime } from "luxon";

export type UnlockedChallenge = {
  title: string;
  site_url: string | null;
  slug: string;
} | null;

export type SubmitFlagResult =
  | { message: string; error: true }
  | { message: string; error: false; unlocked: UnlockedChallenge };

// The actual solve-checking transaction, shared by two callers:
// - src/actions/flagSubmit.ts, a Next.js server action used by challenge
//   pages rendered inside this app (currently just the side-track/bonus
//   downloadable-artifact entries — see docs/challenges — which never
//   left this app's origin to begin with).
// - src/app/api/challenges/submit/route.ts, a public cross-origin API
//   route the 13 separately-hosted, separately-themed challenge sites
//   call into. Each of those is its own frontend for exactly one
//   challenge; this app is the single shared backend all of them submit
//   flags against and record solves in, per the "keep the backend the
//   same" design — nothing about scoring, solve-tracking, or the unlock
//   chain is duplicated per-site.
//
// Every challenge is independently checkable — no linear "current
// chapter" gate (removed along with the old userTable.progress column).
export async function submitFlag(
  userId: string,
  questionId: string,
  flag: string,
): Promise<SubmitFlagResult> {
  return db.transaction(async (tx) => {
    // Serialize scoring for this question. Without this, simultaneous
    // correct submissions could receive the same leaderboard position.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${questionId}))`);
    const question = await tx.query.questionTable.findFirst({
      where: eq(questionTable.id, questionId),
    });

    if (!question) return { message: "Question doesn't exist", error: true };

    const existing = await tx.query.submissionTable.findFirst({
      where: and(
        eq(submissionTable.question_id, questionId),
        eq(submissionTable.user_id, userId),
      ),
    });
    if (existing) {
      return { message: "Already solved", error: true };
    }
    if (!flagMatches(question.flag, flag)) {
      return { message: "Wrong Answer!", error: true };
    }

    const submissionCount = await tx.$count(
      submissionTable,
      eq(submissionTable.question_id, questionId),
    );
    await tx.insert(submissionTable).values({
      question_id: questionId,
      user_id: userId,
      position: submissionCount + 1,
      time: DateTime.now().toISO(),
    });

    // Solving this challenge reveals the next one's connection info, if
    // one is configured — a pure visibility unlock, not an access gate
    // (nothing here ever blocked submitting to that next challenge
    // directly; see questionTable.unlocks_challenge_id). Reshaped into a
    // plain, explicit object (rather than returning Drizzle's inferred
    // partial-select row directly) so this stays simple and stable across
    // both callers' boundaries (a server action's RSC payload and a
    // cross-origin JSON API response).
    const unlockedRow = question.unlocks_challenge_id
      ? await tx.query.questionTable.findFirst({
          where: eq(questionTable.id, question.unlocks_challenge_id),
          columns: { title: true, site_url: true, slug: true },
        })
      : null;
    const unlocked: UnlockedChallenge = unlockedRow
      ? {
          title: unlockedRow.title,
          site_url: unlockedRow.site_url,
          slug: unlockedRow.slug,
        }
      : null;

    return {
      message: "Correct Answer!",
      error: false,
      unlocked,
    };
  });
}
