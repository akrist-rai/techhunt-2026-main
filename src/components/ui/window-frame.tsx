import React from "react";
import { cn } from "@/lib/utils";

// Shared "retro OS window" chrome — a dithered title bar + decorative close
// box — used everywhere a surface wants to read as one of the windows
// floating over the key art (the login card, a chapter, the assets panel,
// the scoreboard panels, the admin panel), so the whole app reads as one
// consistent system rather than the landing page being a one-off.
export function WindowFrame({
  label,
  className,
  bodyClassName,
  children,
}: {
  label?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-sm border-2 border-hunt-ink bg-white overflow-hidden shadow-[0_2px_0_rgba(255,255,255,0.3)_inset,0_14px_36px_rgba(0,0,0,0.28)]",
        className,
      )}
    >
      <div className="win-titlebar h-7 flex items-center justify-between px-2 border-b-2 border-hunt-ink shrink-0">
        {label ? (
          <span className="bg-white border-2 border-hunt-ink rounded-sm px-1.5 h-4 flex items-center text-[10px] font-mono font-bold text-hunt-ink leading-none">
            {label}
          </span>
        ) : (
          <span />
        )}
        <span
          aria-hidden="true"
          className="grid place-items-center h-4 w-4 bg-white border-2 border-hunt-ink text-[10px] leading-none font-mono text-hunt-ink shrink-0"
        >
          &times;
        </span>
      </div>
      <div className={cn("flex-1 min-h-0", bodyClassName)}>{children}</div>
    </div>
  );
}
