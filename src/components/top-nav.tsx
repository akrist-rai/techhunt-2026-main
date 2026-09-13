"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Payload } from "@/types/Payload";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconLinkPlus,
  IconTrophy,
  IconUserBolt,
} from "@tabler/icons-react";

// Top nav bar, replacing the old collapsible left sidebar — mirrors the
// landing page's floating header (wordmark left, "???"-style flourish
// energy on the right) so the whole app reads as one continuous window
// system, not "marketing page" + "separate dashboard app".
export default function TopNav({ user }: { user: Payload }) {
  const pathname = usePathname();

  const links = [
    { label: "The Hunt", href: "/questions", icon: IconBrandTabler },
    { label: "Scoreboard", href: "/scoreboard", icon: IconTrophy },
    { label: "Rasputin", href: "/rasputin", icon: IconLinkPlus },
    user.role === "admin" && {
      label: "Users",
      href: "/admin/users",
      icon: IconUserBolt,
    },
  ].filter(Boolean) as { label: string; href: string; icon: typeof IconTrophy }[];

  return (
    <header className="sticky top-0 z-30 border-b border-hunt-border bg-hunt-canvas/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/questions"
          className="shrink-0 inline-flex items-center gap-2 font-mono font-bold text-sm md:text-base tracking-[0.15em] uppercase text-hunt-foreground"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-hunt-accent text-hunt-ink text-xs font-display font-bold">
            26
          </span>
          <span className="hidden sm:inline">
            TechHunt <span className="text-hunt-accent">2026</span>
          </span>
        </Link>

        <nav className="flex-1 flex items-center gap-1 md:gap-2 overflow-x-auto">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                title={link.label}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-md font-mono text-xs uppercase tracking-wide transition-colors",
                  active
                    ? "bg-hunt-accent text-hunt-ink"
                    : "text-hunt-foreground hover:bg-hunt-canvas-raised",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden md:inline">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 flex items-center gap-4">
          <span className="hidden lg:inline font-mono text-[10px] uppercase tracking-wide text-hunt-muted">
            built by akrist
          </span>
          <Link
            href="/logout"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide text-hunt-foreground hover:text-hunt-danger transition-colors"
          >
            <IconArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
