import { DashPanel } from "@/components/dash-panel";
import AudioCaptionPlayer from "@/components/AudioCaptionPlayer";
import { ResourceLink } from "@/components/resource-link";
import { db } from "@/drizzle";
import { transcriptTable } from "@/drizzle/schema";
import { Question } from "@/types/General";
import { eq } from "drizzle-orm";
import FlagForm from "./FlagForm";
import StoryTodoBanner from "./story-todo-banner";
import { getActForQuestion } from "@/config/acts";

function resourceKind(type: string) {
  if (type === "image") return "image" as const;
  if (type === "zip") return "archive" as const;
  if (type === "url") return "link" as const;
  return "document" as const;
}

// One chapter, one fixed box: title + points, then whatever this chapter
// actually hands you to work with (a download, an audio clip — never
// invented filler when there's nothing), then the flag form
// pinned at the bottom. No split resource panel, no resizable layout — the
// window's size is fixed (see DashPanel); everything in here scrolls
// instead of pushing the box around.
export default async function QuestionPanel(props: {
  question: Question;
  attempt: boolean;
  solved: boolean;
  bonus?: boolean;
}) {
  const { question, attempt, solved, bonus = false } = props;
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
    !!transcript;

  return (
    <DashPanel
      label={
        bonus
          ? `BONUS ${question.no} — SIDE TRACK`
          : `CH.${question.no} — ${act.label.toUpperCase()}`
      }
      footer={
        attempt && question.flag ? (
          <FlagForm questionId={question.id} bonus={bonus} />
        ) : attempt && !question.flag ? (
          <p className="text-sm text-hunt-ink-muted font-mono">
            No flag to submit yet &mdash; see the note below.
          </p>
        ) : solved ? (
          <p className="text-sm text-hunt-ink-muted font-mono">
            &#10003; {bonus ? "Solved." : "Chapter cleared."}
          </p>
        ) : null
      }
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-2 w-2 rounded-full shrink-0"
          style={{
            background: bonus ? "var(--hunt-accent)" : `var(${act.accentVar})`,
          }}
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

      <div className="mt-6">
        {(question.question || downloadableAssets?.length || transcript) && (
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted">
              Evidence locker
            </h2>
            <span className="font-mono text-[10px] text-hunt-ink-muted">
              {Number(Boolean(question.question)) +
                (downloadableAssets?.length ?? 0) +
                Number(Boolean(transcript))}{" "}
              item(s)
            </span>
          </div>
        )}
        <div className="space-y-2">
        {question.question && (
          <ResourceLink
            href={`/api/questions/${question.no}/brief`}
            name={`chapter-${question.no}-briefing.md`}
            kind="briefing"
            download
          />
        )}

        {downloadableAssets?.map((asset) => (
          <ResourceLink
            key={asset.id}
            href={asset.url}
            name={asset.name ?? asset.type}
            kind={resourceKind(asset.type)}
            download={asset.type !== "url"}
          />
        ))}

        {transcript && (
          <AudioCaptionPlayer
            srt_url={transcript.transcript.url}
            audio_url={transcript.audio.url}
            questionNumber={question.no.toString()}
          />
        )}

        {!hasHandout && (
          <p className="rounded-sm border border-dashed border-hunt-border px-3 py-4 text-center text-xs font-mono text-hunt-ink-muted">
            No digital evidence is attached to this chapter.
          </p>
        )}
        </div>
      </div>
    </DashPanel>
  );
}
