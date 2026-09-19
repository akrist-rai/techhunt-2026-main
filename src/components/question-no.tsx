import { DashPanel } from "@/components/dash-panel";
import AudioCaptionPlayer from "@/components/AudioCaptionPlayer";
import { ResourceLink } from "@/components/resource-link";
import { db } from "@/drizzle";
import { transcriptTable } from "@/drizzle/schema";
import { Question } from "@/types/General";
import { eq } from "drizzle-orm";
import FlagForm from "./FlagForm";
import StoryTodoBanner from "./story-todo-banner";
import { getCategoryStyle, DIFFICULTY_LABEL } from "@/config/categories";

function resourceKind(type: string) {
  if (type === "image") return "image" as const;
  if (type === "zip") return "archive" as const;
  if (type === "url") return "link" as const;
  return "document" as const;
}

// Side-track challenges (no >= 900) are the same shape as the 13 main
// ones, just outside the numbered main track — see content.ts.
const SIDE_TRACK_MIN_NO = 900;

// One challenge, one fixed box: title + points/difficulty/categories, then
// whatever it actually hands you to work with (a download, a link to its
// live site), then the flag form pinned at the bottom.
export default async function QuestionPanel(props: {
  question: Question;
  solved: boolean;
}) {
  const { question, solved } = props;
  const sideTrack = question.no >= SIDE_TRACK_MIN_NO;
  const categories = question.categories ?? [];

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
    !!question.site_url;

  return (
    <DashPanel
      label={
        sideTrack
          ? `SIDE TRACK ${question.no}`
          : `#${question.no} — ${DIFFICULTY_LABEL[question.difficulty] ?? question.difficulty}`
      }
      footer={
        !solved && question.flag ? (
          <FlagForm questionId={question.id} />
        ) : !solved && !question.flag ? (
          <p className="text-sm text-hunt-ink-muted font-mono">
            No flag to submit yet &mdash; see the note below.
          </p>
        ) : (
          <p className="text-sm text-hunt-ink-muted font-mono">
            &#10003; Solved.
          </p>
        )
      }
    >
      <div className="flex items-center gap-2">
        {categories.map((category) => {
          const style = getCategoryStyle(category.slug);
          return (
            <span
              key={category.slug}
              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide"
              style={{
                borderColor: `var(${style.accentVar})`,
                color: `var(${style.accentVar})`,
              }}
            >
              {style.label}
            </span>
          );
        })}
      </div>
      <div className="mt-2 flex items-baseline gap-2 min-w-0">
        <h1 className="text-lg font-display font-semibold text-hunt-ink truncate">
          {question.title}
        </h1>
      </div>
      <div className="mt-2 text-sm text-hunt-ink-muted">
        Points:{" "}
        <span className="text-hunt-accent-ink font-medium">
          {question.score}
        </span>
      </div>

      {!question.flag && (
        <div className="mt-4">
          <StoryTodoBanner />
        </div>
      )}

      <div className="mt-6">
        {(question.question ||
          downloadableAssets?.length ||
          transcript ||
          question.site_url) && (
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted">
              Evidence locker
            </h2>
            <span className="font-mono text-[10px] text-hunt-ink-muted">
              {Number(Boolean(question.question)) +
                (downloadableAssets?.length ?? 0) +
                Number(Boolean(transcript)) +
                Number(Boolean(question.site_url))}{" "}
              item(s)
            </span>
          </div>
        )}
        <div className="space-y-2">
          {question.question && (
            <ResourceLink
              href={`/api/questions/${question.no}/brief`}
              name={`challenge-${question.no}-briefing.md`}
              kind="briefing"
              download
            />
          )}

          {question.site_url && (
            <ResourceLink
              href={question.site_url}
              name={question.site_url}
              kind="link"
              download={false}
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
              No digital evidence is attached to this challenge.
            </p>
          )}
        </div>
      </div>
    </DashPanel>
  );
}
