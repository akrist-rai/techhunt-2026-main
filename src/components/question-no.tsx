import { FileDown, FileText } from "lucide-react";
import { DashPanel } from "@/components/dash-panel";
import AudioCaptionPlayer from "@/components/AudioCaptionPlayer";
import { db } from "@/drizzle";
import { transcriptTable } from "@/drizzle/schema";
import { Question } from "@/types/General";
import { eq } from "drizzle-orm";
import FlagForm from "./FlagForm";
import StoryTodoBanner from "./story-todo-banner";
import SshAccessPanel from "./ssh-access-panel";
import { getActForQuestion } from "@/config/acts";

// One chapter, one fixed box: title + points, then whatever this chapter
// actually hands you to work with (a download, an SSH sandbox, an audio
// clip — never invented filler when there's nothing), then the flag form
// pinned at the bottom. No split resource panel, no resizable layout — the
// window's size is fixed (see DashPanel); everything in here scrolls
// instead of pushing the box around.
export default async function QuestionPanel(props: {
  question: Question;
  attempt: boolean;
  solved: boolean;
}) {
  const { question, attempt, solved } = props;
  const act = getActForQuestion(question.no);

  const downloadableAssets = question.assets?.filter(
    (asset) => asset.downloadable && !asset.transcript,
  );
  const audioAsset = question.assets?.find(
    (asset) =>
      asset.type === "audio" && !asset.downloadable && asset.transcript,
  );
  const transcript = audioAsset?.transcript
    ? await db.query.transcriptTable.findFirst({
        where: eq(transcriptTable.audio_id, audioAsset.transcript.audio_id),
        with: {
          audio: { columns: { url: true } },
          transcript: { columns: { url: true } },
        },
      })
    : null;

  const hasHandout =
    !!question.question ||
    (downloadableAssets && downloadableAssets.length > 0) ||
    !!transcript ||
    question.no === 9;

  return (
    <DashPanel
      label={`CH.${question.no} — ${act.label.toUpperCase()}`}
      footer={
        attempt && question.flag ? (
          <FlagForm questionId={question.id} />
        ) : attempt && !question.flag ? (
          <p className="text-sm text-hunt-ink-muted font-mono">
            No flag to submit yet &mdash; see the note below.
          </p>
        ) : solved ? (
          <p className="text-sm text-hunt-ink-muted font-mono">
            &#10003; Chapter cleared.
          </p>
        ) : null
      }
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-2 w-2 rounded-full shrink-0"
          style={{ background: `var(${act.accentVar})` }}
        />
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-xl font-display font-bold text-hunt-ink opacity-50 shrink-0">
            {question.no}.
          </span>
          <h1 className="text-lg font-display font-semibold text-hunt-ink truncate">
            {question.title}
          </h1>
        </div>
      </div>
      <div className="mt-2 text-sm text-hunt-ink-muted">
        Points:{" "}
        <span className="text-hunt-accent-ink font-medium">
          {question.score}
        </span>
      </div>

      {/* no:0 is the scene-setting intro — no flag by design, not a gap */}
      {!question.flag && question.no > 0 && (
        <div className="mt-4">
          <StoryTodoBanner />
        </div>
      )}

      <div className="mt-5 space-y-3">
        {question.question && (
          <a
            href={`/api/questions/${question.no}/brief`}
            download
            className="flex items-center gap-2 rounded-sm border-2 border-hunt-ink bg-white hover:bg-hunt-canvas-raised/10 px-3 py-2 text-xs font-mono font-bold uppercase tracking-wide text-hunt-ink transition-colors"
          >
            <FileDown className="h-4 w-4 shrink-0" />
            Download briefing.md
          </a>
        )}

        {downloadableAssets?.map((asset) => (
          <a
            key={asset.id}
            href={asset.url}
            target="_blank"
            rel="noreferrer"
            download={asset.type !== "url"}
            className="flex items-center gap-2 rounded-sm border-2 border-hunt-ink bg-white hover:bg-hunt-canvas-raised/10 px-3 py-2 text-xs font-mono font-bold uppercase tracking-wide text-hunt-ink transition-colors"
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span className="truncate">{asset.name ?? asset.type}</span>
          </a>
        ))}

        {transcript && (
          <AudioCaptionPlayer
            srt_url={transcript.transcript.url}
            audio_url={transcript.audio.url}
            questionNumber={question.no.toString()}
          />
        )}

        {question.no === 9 && <SshAccessPanel />}

        {!hasHandout && (
          <p className="text-sm text-hunt-ink-muted font-mono">
            Nothing to download for this chapter.
          </p>
        )}
      </div>
    </DashPanel>
  );
}
