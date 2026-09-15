import Link from "next/link";
import { DashPanel } from "@/components/dash-panel";
import { db } from "@/drizzle";
import { questionTable, submissionTable } from "@/drizzle/schema";
import { asc, eq, gte } from "drizzle-orm";
import { auth } from "@/lib/server/auth";

// Non-sequential "First Fucks" bonus questions (no >= 900 — see
// content.ts) never gate on user.progress, so they get their own listing
// instead of living in the main /questions/[no] sequential flow.
const BONUS_MIN_NO = 900;

export default async function BonusList() {
  const payload = await auth();

  const [bonusQuestions, mySubmissions] = await Promise.all([
    db.query.questionTable.findMany({
      where: gte(questionTable.no, BONUS_MIN_NO),
      orderBy: [asc(questionTable.no)],
      columns: { id: true, no: true, title: true, score: true, flag: true },
    }),
    db.query.submissionTable.findMany({
      where: eq(submissionTable.user_id, payload.id),
      columns: { question_id: true },
    }),
  ]);

  const solvedIds = new Set(mySubmissions.map((s) => s.question_id));

  return (
    <DashPanel label="BONUS.SYS">
      <h1 className="text-lg font-display font-semibold text-hunt-ink">
        Side Tracks
      </h1>
      <p className="mt-2 text-sm text-hunt-ink-muted">
        Optional, non-sequential challenges. Solving these doesn&apos;t
        unlock or block anything in the main story.
      </p>

      <div className="mt-6 space-y-2">
        {bonusQuestions.map((q) => {
          const solved = solvedIds.has(q.id);
          return (
            <Link
              key={q.id}
              href={`/questions/bonus/${q.no}`}
              className="group flex items-center gap-3 rounded-sm border-2 border-hunt-ink bg-white p-3 text-hunt-ink transition-all hover:-translate-y-px hover:shadow-[3px_3px_0_var(--hunt-ink)]"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-xs font-bold">
                  {q.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-hunt-ink-muted">
                  {q.score} pts{!q.flag ? " · not designed yet" : ""}
                </span>
              </span>
              {solved && (
                <span className="shrink-0 text-xs font-mono text-hunt-success">
                  &#10003;
                </span>
              )}
            </Link>
          );
        })}

        {bonusQuestions.length === 0 && (
          <p className="rounded-sm border border-dashed border-hunt-border px-3 py-4 text-center text-xs font-mono text-hunt-ink-muted">
            Nothing here yet.
          </p>
        )}
      </div>
    </DashPanel>
  );
}
