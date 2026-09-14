// Renders a visible, can't-miss callout wherever a chapter's canonical
// content is still incomplete (chapter 8 & 10's flags are unset placeholders,
// and the "13 chapters promised vs 11 drafted" gap). Never invent replacement
// lore for these — surface the gap instead. See seed/content.ts.
export default function StoryTodoBanner({ note }: { note?: string }) {
  return (
    <div
      className="rounded-lg border px-4 py-3 text-sm"
      style={{
        borderColor: "var(--hunt-arc-4)",
        backgroundColor: "color-mix(in srgb, var(--hunt-arc-4) 8%, white)",
      }}
    >
      <div
        className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide"
        style={{ color: "var(--hunt-arc-4)" }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ background: "var(--hunt-arc-4)" }}
        />
        organizer TODO
      </div>
      <p className="mt-1.5 text-hunt-ink">
        {note ??
          "This chapter's challenge hasn't been finalized by the writing team yet. The narrative below is confirmed, but there's no flag wired up for it."}
      </p>
    </div>
  );
}
