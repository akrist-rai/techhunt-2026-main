import { db } from "@/drizzle";
import { submissionTable } from "@/drizzle/schema";
import { auth } from "@/lib/server/auth";
import { eq } from "drizzle-orm";
import { DashPanel } from "@/components/dash-panel";
import ChallengeGrid, { GridEntry } from "@/components/challenge-grid";

// Every challenge, always listed — replaces the old "redirect straight to
// whichever chapter the team is currently on" hub (there's no single
// "current chapter" anymore; every challenge is independently solvable).
export default async function Questions() {
  const payload = await auth();

  const [questions, mySubmissions] = await Promise.all([
    db.query.questionTable.findMany({
      with: { questionCategories: { with: { category: true } } },
    }),
    db.query.submissionTable.findMany({
      where: eq(submissionTable.user_id, payload.id),
      columns: { question_id: true },
    }),
  ]);

  const solvedIds = new Set(mySubmissions.map((s) => s.question_id));

  // A challenge is "revealed" if it has no prerequisite, or its
  // prerequisite has been solved by this player — see
  // questionTable.unlocks_challenge_id / flagSubmit.ts. Built as a
  // reverse lookup (predecessor -> target) since the FK points the other
  // direction (target's predecessor stores `unlocks_challenge_id`).
  const predecessorByTargetId = new Map<string, (typeof questions)[number]>();
  for (const q of questions) {
    if (q.unlocks_challenge_id) {
      predecessorByTargetId.set(q.unlocks_challenge_id, q);
    }
  }

  const entries: GridEntry[] = questions.map((q) => {
    const predecessor = predecessorByTargetId.get(q.id);
    const revealed = !predecessor || solvedIds.has(predecessor.id);
    return {
      id: q.id,
      no: q.no,
      slug: q.slug,
      title: q.title,
      score: q.score,
      difficulty: q.difficulty,
      flag: q.flag,
      site_url: q.site_url,
      solved: solvedIds.has(q.id),
      revealed,
      categories: q.questionCategories.map((qc) => ({
        slug: qc.category.slug,
        label: qc.category.label,
      })),
    };
  });

  return (
    <DashPanel label={`THE HUNT — ${entries.filter((e) => e.solved).length}/${entries.length} SOLVED`}>
      <ChallengeGrid entries={entries} />
    </DashPanel>
  );
}
