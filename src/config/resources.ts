// Site-wide downloadable resources (the player rulebook, etc.) — not tied
// to a specific chapter, so it doesn't belong in content.ts's per-question
// assets. Same manual pattern as every other asset URL in this codebase:
// upload the file via /admin/uploads, paste the resulting URL in here.
export type Resource = {
  name: string;
  href: string;
  kind: "briefing" | "image" | "archive" | "document" | "link";
};

// Empty until the player rulebook PDF is uploaded — see docs/latex/ and
// /admin/uploads. The resources page renders a "nothing yet" state rather
// than a broken link when this is empty.
export const RESOURCES: Resource[] = [];
