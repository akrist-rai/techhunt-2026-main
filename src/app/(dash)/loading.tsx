import { WindowFrame } from "@/components/ui/window-frame";

// Matches DashPanel's own fixed box sizing so there's no layout shift when
// the real content swaps in once the page's data finishes loading.
export default function Loading() {
  return (
    <div className="w-full max-w-sm">
      <WindowFrame
        label="LOADING..."
        className="h-[68vh] max-h-[600px] min-h-[440px]"
        bodyClassName="flex items-center justify-center"
      >
        <span className="font-mono text-sm text-hunt-ink-muted uppercase tracking-widest animate-pulse">
          Loading&hellip;
        </span>
      </WindowFrame>
    </div>
  );
}
