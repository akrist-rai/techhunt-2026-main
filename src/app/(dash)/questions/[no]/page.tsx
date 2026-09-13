
import { db } from "@/drizzle";
import { asc, eq } from "drizzle-orm";
import { questionTable, userTable } from "@/drizzle/schema";
import { auth } from "@/functions/auth";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import type { Question } from "@/types/General";
import { assetsPanel, QuestionPanel } from "@/components/question-no";
import ChapterIndex from "@/components/chapter-index";

export default async function Question({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const no = (await params).no;
  const payload = await auth();

  const user = await db.query.userTable.findFirst({
    where: eq(userTable.id, payload.id),
  });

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
    },
  });

  const fallback = (msg: string) => (
    <h1 className="p-8 font-display text-2xl text-hunt-foreground">{msg}</h1>
  );
  if (!user) return fallback("It don't exist homedawg");
  if (!question) return fallback("It don't exist homedawg");
  if (user.progress < question.no) {
    return fallback("Nuh uh, you can't see that homedawg");
  }

  // Every chapter up to the current one, for the compact case-file index —
  // deliberately just {no, title}, not the full narrative/flag payload the
  // grid used to ship down for every chapter at once.
  const allQuestions = await db.query.questionTable.findMany({
    orderBy: [asc(questionTable.no)],
    columns: { no: true, title: true },
  });

  return (
    <div className="h-full flex flex-col px-4 md:px-8 py-4 md:py-6">
      <ChapterIndex
        questions={allQuestions}
        progress={user.progress}
        currentNo={question.no}
      />
      <div className="hidden md:block w-full flex-1 min-h-0">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel minSize={25} defaultSize={50}>
            <QuestionPanel
              type={true}
              question={question}
              attempt={user.progress == question.no}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel minSize={25} defaultSize={50}>
            {assetsPanel(question)}
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <div className="md:hidden flex-1 min-h-0 overflow-y-auto space-y-4">
        <QuestionPanel
          type={false}
          question={question}
          attempt={user.progress == question.no}
        />
        {assetsPanel(question)}
      </div>
    </div>
  );
}
