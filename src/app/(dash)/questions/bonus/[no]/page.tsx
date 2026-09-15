import Link from "next/link";
import { db } from "@/drizzle";
import { and, eq } from "drizzle-orm";
import { questionTable, submissionTable } from "@/drizzle/schema";
import { auth } from "@/lib/server/auth";
import QuestionPanel from "@/components/question-no";

const BONUS_MIN_NO = 900;

export default async function BonusQuestion({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const no = parseInt((await params).no);
  const payload = await auth();

  const fallback = (msg: string) => (
    <h1 className="p-8 font-display text-2xl text-hunt-foreground">{msg}</h1>
  );

  if (isNaN(no) || no < BONUS_MIN_NO) {
    return fallback("It don't exist homedawg");
  }

  const question = await db.query.questionTable.findFirst({
    where: eq(questionTable.no, no),
    with: {
      assets: {
        with: {
          transcript: {
            columns: { audio_id: true, transcript_id: true },
          },
        },
      },
    },
  });

  if (!question) return fallback("It don't exist homedawg");

  const existing = await db.query.submissionTable.findFirst({
    where: and(
      eq(submissionTable.question_id, question.id),
      eq(submissionTable.user_id, payload.id),
    ),
  });
  const solved = !!existing;

  return (
    <div className="w-full max-w-sm flex flex-col gap-3">
      <Link
        href="/questions/bonus"
        className="self-start font-mono text-xs uppercase tracking-[0.15em] text-hunt-foreground hover:text-hunt-accent transition-colors"
      >
        &larr; Side Tracks
      </Link>
      <QuestionPanel
        question={question}
        attempt={!solved}
        solved={solved}
        bonus
      />
    </div>
  );
}
