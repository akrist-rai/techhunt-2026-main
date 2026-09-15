import React from "react";
import { WindowFrame } from "@/components/ui/window-frame";
import { cn } from "@/lib/utils";

// The one fixed box every dash route (hunt / scoreboard / resources) renders
// its content into — same width and height everywhere, positioned by the
// (dash) layout the same way the login card sits on the landing page.
// Content differs per page; the box never does. Anything too long to fit
// scrolls inside the body — it does not grow the window.
export function DashPanel({
  label,
  children,
  footer,
  className,
}: {
  label: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full max-w-[26rem]", className)}>
      <WindowFrame
        label={label}
        className="h-[min(68vh,620px)] min-h-[420px] shadow-[0_2px_4px_rgba(0,0,0,0.2),0_20px_50px_rgba(0,0,0,0.45)]"
        bodyClassName="flex flex-col min-h-0"
      >
        <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t-2 border-hunt-border p-4">
            {footer}
          </div>
        )}
      </WindowFrame>
    </div>
  );
}
