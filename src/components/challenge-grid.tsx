import Link from "next/link";
import { Check, ExternalLink, Lock } from "lucide-react";
import { getCategoryStyle, DIFFICULTY_LABEL } from "@/config/categories";
import { cn } from "@/lib/utils";

export type GridEntry = {
  id: string;
  no: number;
  slug: string;
  title: string;
  score: number;
  difficulty: string;
  flag: string | null;
  // Set for the 13 main challenges, each of which is its own
  // separately-hosted, separately-themed site rather than a page in this
  // app — null for the side-track/bonus entries, which stay
  // hub-rendered (a downloadable artifact + an internal flag form, see
  // /questions/[no]).
  site_url: string | null;
  solved: boolean;
  // Whether this challenge's connection info has been handed to this
  // player yet (via a solved prerequisite's unlocks_challenge_id — see
  // flagSubmit.ts). Independent of `solved`: a challenge can be fully
  // visible and attemptable without its predecessor ever having been
  // solved by THIS player — recon that finds it another way still works,
  // per the "no rules" design. This flag only controls whether the grid
  // shows a redacted placeholder instead of the real link/description.
  revealed: boolean;
  categories: { slug: string; label: string }[];
};

// Replaces the old chapter-index.tsx "case file strip", generalized from
// a compact list-of-solved-chapters into the actual main hub view: every
// challenge, always visible, its solved/redacted state marked
// independently rather than being a single linear "how far have I
// progressed" pointer.
export default function ChallengeGrid({ entries }: { entries: GridEntry[] }) {
  const sorted = [...entries].sort((a, b) => a.no - b.no);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sorted.map((entry) => {
        const card = (
          <div
            className={cn(
              "flex h-full flex-col gap-2 rounded-sm border-2 border-hunt-ink bg-white p-4 text-hunt-ink transition-all",
              entry.revealed &&
                "hover:-translate-y-px hover:shadow-[3px_3px_0_var(--hunt-ink)]",
              !entry.revealed && "opacity-60",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-hunt-ink-muted">
                #{entry.no} ·{" "}
                {DIFFICULTY_LABEL[entry.difficulty] ?? entry.difficulty}
              </span>
              {entry.solved ? (
                <Check size={14} className="shrink-0 text-hunt-success" />
              ) : !entry.revealed ? (
                <Lock size={13} className="shrink-0 text-hunt-ink-muted" />
              ) : null}
            </div>

            <h3 className="flex items-center gap-1.5 font-display font-semibold text-hunt-ink">
              {entry.revealed ? entry.title : "Redacted"}
              {entry.revealed && entry.site_url && (
                <ExternalLink
                  size={13}
                  className="shrink-0 text-hunt-ink-muted"
                  aria-label="Hosted on its own site"
                />
              )}
            </h3>

            <div className="flex flex-wrap items-center gap-1.5">
              {entry.revealed &&
                entry.categories.map((category) => {
                  const style = getCategoryStyle(category.slug);
                  return (
                    <span
                      key={category.slug}
                      className="rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide"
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

            <div className="mt-auto flex items-center justify-between pt-2 font-mono text-xs text-hunt-ink-muted">
              <span>{entry.score} pts</span>
              {!entry.flag && entry.revealed && <span>not designed yet</span>}
            </div>
          </div>
        );

        // Main-track entries (site_url set) go through a route that
        // immediately 307s to a different origin. A Next <Link> treats
        // any href as an internal route and tries an RSC prefetch first,
        // which fails loudly against a cross-origin redirect target
        // before falling back to a real navigation anyway — a plain <a>
        // skips straight to that real navigation. Side-track entries
        // (no site_url) stay actual internal pages, so <Link> is right
        // for those.
        if (entry.site_url) {
          return entry.revealed ? (
            <a key={entry.id} href={`/api/challenges/${entry.slug}/enter`}>
              {card}
            </a>
          ) : (
            <span key={entry.id} aria-disabled="true">
              {card}
            </span>
          );
        }

        return entry.revealed ? (
          <Link key={entry.id} href={`/questions/${entry.no}`}>
            {card}
          </Link>
        ) : (
          <span key={entry.id} aria-disabled="true">
            {card}
          </span>
        );
      })}

      {sorted.length === 0 && (
        <p className="col-span-full rounded-sm border border-dashed border-hunt-border px-3 py-8 text-center text-xs font-mono text-hunt-ink-muted">
          Nothing here yet.
        </p>
      )}
    </div>
  );
}
