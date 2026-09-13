import { ScrollArea } from "@/components/ui/scroll-area";
import AudioCaptionPlayer from "@/components/AudioCaptionPlayer";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { WindowFrame } from "@/components/ui/window-frame";
import { db } from "@/drizzle";
import { transcriptTable } from "@/drizzle/schema";
import { Question } from "@/types/General";
import { eq } from "drizzle-orm";
import { FileDown } from "lucide-react";
import FlagForm from "./FlagForm";
import StoryTodoBanner from "./story-todo-banner";
import SshAccessPanel from "./ssh-access-panel";
import { getActForQuestion } from "@/config/acts";

export const assetsPanel = (question: Question) => {
  const assets = question.assets?.map((asset) => {
    if (asset.downloadable && !asset.transcript) {
      return {
        type: asset.type,
        url: asset.url,
        name: asset.name,
      };
    }
  });
  return (
    <WindowFrame
      label="RESOURCES"
      className="min-h-[50%] h-fit md:h-full"
      bodyClassName="overflow-auto p-6"
    >
      <ScrollArea className="h-full">
        <div className="space-y-4">
          {assets && assets.length > 0 ? <HoverEffect items={assets} /> : null}
          {question.assets?.map(async (asset) => {
            if (
              asset.type == "audio" &&
              !asset.downloadable &&
              asset.transcript
            ) {
              const transcript = await db.query.transcriptTable.findFirst({
                where: eq(transcriptTable.audio_id, asset.transcript.audio_id),
                with: {
                  audio: { columns: { url: true } },
                  transcript: { columns: { url: true } },
                },
              });
              if (!transcript) return null;
              return (
                <AudioCaptionPlayer
                  key={asset.id}
                  srt_url={transcript.transcript.url}
                  audio_url={transcript.audio.url}
                  questionNumber={question.no.toString()}
                />
              );
            }
          })}
          {question.no === 9 && <SshAccessPanel />}
          {(!assets || assets.length === 0) &&
            !question.assets?.some((a) => a.transcript) &&
            question.no !== 9 && (
              <p className="text-sm text-hunt-ink-muted font-mono">
                Nothing to download for this chapter.
              </p>
            )}
        </div>
      </ScrollArea>
    </WindowFrame>
  );
};

export const QuestionPanel = (props: {
  type: boolean;
  question: Question;
  attempt: boolean;
}) => {
  const act = getActForQuestion(props.question.no);
  return (
    <WindowFrame
      label={`CH.${props.question.no} — ${act.label.toUpperCase()}`}
      className={props.type ? "h-full" : "min-h-[60%] max-h-[80%]"}
      bodyClassName="flex flex-col text-hunt-ink"
    >
      <div className="p-6 px-8 border-b border-hunt-border">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full shrink-0"
            style={{ background: `var(${act.accentVar})` }}
          />
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-hunt-ink opacity-50">
              {props.question.no}.
            </span>
            <h1 className="text-xl font-display font-semibold text-hunt-ink">{props.question.title}</h1>
          </div>
        </div>
        <div className="mt-2 text-sm text-hunt-ink-muted">
          Points: <span className="text-hunt-accent-ink font-medium">{props.question.score}</span>
        </div>

        {/* The narrative used to render in full right here, which made this
            box grow or shrink with however long that chapter's story text
            was. It's a download now instead — same content, fixed-size box. */}
        {props.question.question && (
          <a
            href={`/api/questions/${props.question.no}/brief`}
            download
            className="mt-4 inline-flex items-center gap-2 rounded-sm border-2 border-hunt-ink bg-white hover:bg-hunt-canvas-raised/10 px-3 py-2 text-xs font-mono font-bold uppercase tracking-wide text-hunt-ink transition-colors"
          >
            <FileDown className="h-4 w-4 shrink-0" />
            Download briefing.md
          </a>
        )}

        {/* no:0 is the scene-setting intro — no flag by design, not a gap */}
        {!props.question.flag && props.question.no > 0 && (
          <div className="mt-4">
            <StoryTodoBanner />
          </div>
        )}
      </div>
      <div className="p-4 border-t border-hunt-border mt-auto">
        {props.attempt && props.question.flag && (
          <FlagForm type={props.type} question={props.question} />
        )}
        {props.attempt && !props.question.flag && (
          <p className="text-sm text-hunt-ink-muted font-mono">
            No flag to submit yet &mdash; see the note above.
          </p>
        )}
      </div>
    </WindowFrame>
  );
};
