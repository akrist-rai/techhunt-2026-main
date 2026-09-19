import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/drizzle";
import { eq, and } from "drizzle-orm";
import { questionTable, submissionTable } from "@/drizzle/schema";
import { auth } from "@/lib/server/auth";
import QuestionPanel from "@/components/question-no";

export default async function Question({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const no = (await params).no;
  const payload = await auth();

  const question = await db.query.questionTable.findFirst({
    where: eq(questionTable.no, parseInt(no)),
    with: {
      assets: {
        with: {
          transcript: {
            columns: {
              audio_id: true,
              transcript_id: true,
            },
          },
        },
      },
      questionCategories: { with: { category: true } },
    },
  });

  const fallback = (msg: string) => (
    <h1 className="p-8 font-display text-2xl text-hunt-foreground">{msg}</h1>
  );
  if (!question) return fallback("It don't exist homedawg");

  // Main-track challenges each live on their own separately-hosted,
  // separately-themed site — this page only ever renders content for the
  // side-track/bonus entries (no site_url). Anyone landing here directly
  // for a main-track `no` gets bounced straight out, same destination the
  // grid itself links to (src/components/challenge-grid.tsx).
  if (question.site_url) {
    redirect(`/api/challenges/${question.slug}/enter`);
  }

  const [existingSubmission, predecessor] = await Promise.all([
    db.query.submissionTable.findFirst({
      where: and(
        eq(submissionTable.question_id, question.id),
        eq(submissionTable.user_id, payload.id),
      ),
    }),
    db.query.questionTable.findFirst({
      where: eq(questionTable.unlocks_challenge_id, question.id),
      columns: { id: true },
    }),
  ]);
  const solved = !!existingSubmission;

  // Redact this challenge's own connection info the same way the grid
  // does, if it has an unsolved prerequisite — see
  // questionTable.unlocks_challenge_id / src/app/(dash)/questions/page.tsx.
  let revealedSiteUrl = question.site_url;
  if (predecessor) {
    const predecessorSolved = await db.query.submissionTable.findFirst({
      where: and(
        eq(submissionTable.question_id, predecessor.id),
        eq(submissionTable.user_id, payload.id),
      ),
    });
    if (!predecessorSolved) revealedSiteUrl = null;
  }

  return (
    <div className="w-full max-w-sm flex flex-col gap-3">
      <Link
        href="/questions"
        className="self-start font-mono text-xs uppercase tracking-[0.15em] text-hunt-foreground hover:text-hunt-accent transition-colors"
      >
        &larr; All challenges
      </Link>
      <QuestionPanel
        question={{
          ...question,
          site_url: revealedSiteUrl,
          categories: question.questionCategories.map((qc) => ({
            slug: qc.category.slug,
            label: qc.category.label,
          })),
        }}
        solved={solved}
      />
    </div>
  );
}
