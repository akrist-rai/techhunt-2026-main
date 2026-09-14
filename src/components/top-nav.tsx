"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Payload } from "@/types/Payload";

// Floating nav, styled straight off ui.png: plain uppercase mono links
// sitting directly on the key art — no bar, no blur, no pills. Same
// left-wordmark / right-flourish rhythm as the landing page header, so the
// whole app (marketing page + dashboard) reads as one continuous window
// system instead of two different UIs bolted together.
export default function TopNav({ user }: { user: Payload }) {
  const pathname = usePathname();

  const links = [
    { label: "The Hunt", href: "/questions" },
    { label: "Scoreboard", href: "/scoreboard" },
    { label: "Rasputin", href: "/rasputin" },
    user.role === "admin" && { label: "Users", href: "/admin/users" },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <header className="relative z-30 flex items-center justify-between px-6 md:px-12 py-6 md:py-8 max-w-7xl w-full mx-auto gap-6">
      <Link
        href="/questions"
        className="shrink-0 font-mono font-bold text-base md:text-lg tracking-[0.15em] uppercase text-hunt-foreground"
      >
        TechHunt <span className="text-hunt-accent">2026</span>
      </Link>

      <nav className="flex items-center gap-5 md:gap-10 overflow-x-auto">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap font-mono text-sm tracking-[0.15em] uppercase transition-colors",
                active
                  ? "text-hunt-accent"
                  : "text-hunt-foreground hover:text-hunt-accent",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <form action="/logout" method="post">
        <button
          type="submit"
          className="shrink-0 font-mono text-sm tracking-[0.2em] uppercase text-hunt-foreground hover:text-hunt-danger transition-colors"
        >
          Logout
        </button>
      </form>
    </header>
  );
}
