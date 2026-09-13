import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle";
import { questionTable, userTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/functions/auth";
import { getActForQuestion } from "@/config/acts";

// The chapter narrative used to render inline in the question window,
// which meant the window's height rode up and down with however long that
// chapter's story text happened to be. Instead, the window stays a fixed
// size and the story is a briefing you download — same content, just off
// to the side as a resource instead of bloating the box. Never include
// question.flag here — this must not leak the answer.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ no: string }> },
) {
  const no = parseInt((await params).no, 10);
  if (Number.isNaN(no)) {
    return new NextResponse("Not found", { status: 404 });
  }

  let payload;
  try {
    payload = await auth();
  } catch {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const user = await db.query.userTable.findFirst({
    where: eq(userTable.id, payload.id),
  });
  if (!user || user.progress < no) {
    return new NextResponse("Not found", { status: 404 });
  }

  const question = await db.query.questionTable.findFirst({
    where: eq(questionTable.no, no),
  });
  if (!question) {
    return new NextResponse("Not found", { status: 404 });
  }

  const act = getActForQuestion(question.no);
  const md = `# ${question.no}. ${question.title}

[ ${act.label} — ${act.title} ] · ${question.score} points

---

${question.question ?? "No briefing on file for this chapter."}

---
TechHunt 2026 — case file, chapter ${question.no}.
`;

  const filename = `chapter-${question.no}-${question.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}.md`;

  return new NextResponse(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
