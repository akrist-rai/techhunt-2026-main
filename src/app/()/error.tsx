"use client";

import { WindowFrame } from "@/components/ui/window-frame";

// Route-group error boundary — catches throws from pages under this group
// (the landing page, the certificate routes) so a server-side error renders
// an in-theme message instead of Next's default crash screen. Must be a
// client component per the App Router error.tsx contract.
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-hunt-canvas flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <WindowFrame
          label="ERROR.SYS"
          bodyClassName="p-6 text-center space-y-4"
        >
          <h1 className="font-display font-bold text-2xl text-hunt-ink">
            Something tore in the file.
          </h1>
          <p className="text-sm text-hunt-ink-muted">
            An unexpected error occurred.
          </p>
          <button
            onClick={() => reset()}
            className="inline-block rounded-sm bg-hunt-ink hover:bg-black transition-colors text-hunt-foreground font-mono font-bold uppercase tracking-[0.2em] text-sm px-4 py-2"
          >
            Try again
          </button>
        </WindowFrame>
      </div>
    </div>
  );
}
