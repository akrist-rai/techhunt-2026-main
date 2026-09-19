// Renders a visible, can't-miss callout wherever a challenge has no flag
// wired up yet — currently every one of the 13 main sites, none of which
// are built/deployed yet (see seed/content.ts). Never invent a
// placeholder flag/answer for these — surface the gap instead.
export default function StoryTodoBanner({ note }: { note?: string }) {
  return (
    <div
      className="rounded-lg border px-4 py-3 text-sm"
      style={{
        borderColor: "var(--hunt-cat-malware)",
        backgroundColor: "color-mix(in srgb, var(--hunt-cat-malware) 8%, white)",
      }}
    >
      <div
        className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide"
        style={{ color: "var(--hunt-cat-malware)" }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ background: "var(--hunt-cat-malware)" }}
        />
        organizer TODO
      </div>
      <p className="mt-1.5 text-hunt-ink">
        {note ??
          "This challenge hasn't been built yet. Its site isn't live and there's no flag wired up."}
      </p>
    </div>
  );
}
