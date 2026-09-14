import Link from "next/link";
import { Lock, Check } from "lucide-react";
import { getActForQuestion } from "@/config/acts";
import { cn } from "@/lib/utils";

// Compact "case file index" — the one-at-a-time question view (see
// question-no.tsx) needs SOME way back to previously solved chapters
// without reintroducing the old full grid-of-every-chapter page. Each
// chip is tinted with its Act's accent color, same coding the question
// windows themselves use for their top border.
export default function ChapterIndex({
  questions,
  progress,
  currentNo,
}: {
  questions: { no: number; title: string }[];
  progress: number;
  currentNo: number;
}) {
  const sorted = [...questions].sort((a, b) => a.no - b.no);

  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      {sorted.map((q) => {
        const solved = q.no < progress;
        const current = q.no === currentNo;
        const locked = q.no > progress;
        const act = getActForQuestion(q.no);
        const chip = (
          <span
            className={cn(
              "inline-flex h-7 min-w-7 items-center justify-center gap-1 rounded-full border-2 px-2 font-mono text-xs font-bold transition-colors",
              current
                ? "bg-hunt-ink text-hunt-foreground border-hunt-ink"
                : solved
                  ? "bg-white text-hunt-ink hover:bg-hunt-canvas-raised/20"
                  : "bg-transparent text-hunt-muted border-hunt-border/60 cursor-not-allowed",
            )}
            style={
              !locked ? { borderColor: `var(${act.accentVar})` } : undefined
            }
            title={q.title}
          >
            {solved && !current && <Check size={12} className="shrink-0" />}
            {locked && <Lock size={11} className="shrink-0" />}
            {q.no}
          </span>
        );

        return locked ? (
          <span key={q.no} aria-disabled="true">
            {chip}
          </span>
        ) : (
          <Link key={q.no} href={`/questions/${q.no}`}>
            {chip}
          </Link>
        );
      })}
    </div>
  );
}
