import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle";
import { questionTable, userTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/server/auth";
import { getActForQuestion } from "@/config/acts";
import { getBriefing } from "@/config/briefings";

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
    with: {
      assets: {
        columns: { name: true, url: true, type: true, downloadable: true },
      },
    },
  });
  if (!question) {
    return new NextResponse("Not found", { status: 404 });
  }

  const act = getActForQuestion(question.no);
  const briefing = getBriefing(question.no);
  const evidence = question.assets.length
    ? question.assets
        .map((asset) => {
          const link = asset.url.startsWith("/")
            ? `[${asset.name}](${asset.url})`
            : `\`${asset.name}\``;
          return `- ${link} — ${asset.type} · ${asset.downloadable ? "download" : "open"}`;
        })
        .join("\n")
    : "- No digital attachments recorded for this case.";
  const md = `# ${question.no}. ${question.title}

[ ${act.label} — ${act.title} ] · ${question.score} points

---

## Mission

${briefing.mission}

## Case narrative

${question.question ?? "No briefing on file for this chapter."}

## Field notes

${briefing.notes.map((note) => `- ${note}`).join("\n")}

## Evidence inventory

${evidence}

---

*This briefing contains no answer or flag. Preserve original evidence and
work from copies whenever possible.*

TechHunt 2026 — case file ${String(question.no).padStart(2, "0")}.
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
