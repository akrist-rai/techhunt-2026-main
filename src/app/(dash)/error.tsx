"use client";

import { WindowFrame } from "@/components/ui/window-frame";

// Route-group error boundary for everything behind auth (/questions,
// /scoreboard, /resources, /admin). Also the safety net for a session that
// went bad mid-request (expired between middleware's check and the page's
// own auth() call) — offers logout as a recovery path alongside retry.
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="w-full max-w-sm">
      <WindowFrame label="ERROR.SYS" bodyClassName="p-6 text-center space-y-4">
        <h1 className="font-display font-bold text-lg text-hunt-ink">
          Something tore in the file.
        </h1>
        <p className="text-sm text-hunt-ink-muted">
          An unexpected error occurred.
        </p>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => reset()}
            className="rounded-sm bg-hunt-ink hover:bg-black transition-colors text-hunt-foreground font-mono font-bold uppercase tracking-[0.2em] text-sm px-4 py-2"
          >
            Try again
          </button>
          <form action="/logout" method="post">
            <button
              type="submit"
              className="text-xs font-mono text-hunt-ink-muted hover:text-hunt-ink transition-colors underline"
            >
              Or log out and back in
            </button>
          </form>
        </div>
      </WindowFrame>
    </div>
  );
}
