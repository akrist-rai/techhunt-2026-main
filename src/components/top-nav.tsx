"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Payload } from "@/types/Payload";

// Floating nav, styled straight off docs/reference/ui.png: plain uppercase mono links
// sitting directly on the key art — no bar, no blur, no pills. Same
// left-wordmark / right-flourish rhythm as the landing page header, so the
// whole app (marketing page + dashboard) reads as one continuous window
// system instead of two different UIs bolted together.
// Contributor headshots shown in the navbar, sourced from public/team
// (the public/team/goats subfolder is excluded on purpose).
const CONTRIBUTORS = [
  { src: "/team/akrist.jpeg", name: "Akrist" },
  { src: "/team/chunmun.jpeg", name: "Chunmun" },
  { src: "/team/pratham.jpeg", name: "Pratham" },
];

export default function TopNav({ user }: { user: Payload }) {
  const pathname = usePathname();

  const links = [
    { label: "The Hunt", href: "/questions" },
    { label: "Side Tracks", href: "/questions/bonus" },
    { label: "Scoreboard", href: "/scoreboard" },
    { label: "Resources", href: "/resources" },
    user.role === "admin" && { label: "Users", href: "/admin/users" },
    user.role === "admin" && { label: "Uploads", href: "/admin/uploads" },
    user.role === "admin" && { label: "Questions", href: "/admin/questions" },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between px-5 md:px-12 py-5 md:py-8 max-w-7xl w-full mx-auto gap-x-5 gap-y-4">
      <Link href="/questions" className="shrink-0 flex items-center gap-2.5">
        <Image
          src="/brand/logo.png"
          alt=""
          width={55}
          height={64}
          className="h-8 md:h-10 w-auto"
        />
        <span className="font-mono font-bold text-base md:text-lg tracking-[0.15em] uppercase text-hunt-foreground">
          TechHunt <span className="text-hunt-accent">2026</span>
        </span>
      </Link>

      <nav className="order-3 flex w-full items-center gap-4 overflow-x-auto pb-1 md:order-2 md:w-auto md:gap-8 md:pb-0">
        {links.map((link) => {
          // Highlight only the single best (longest) match — otherwise a
          // nested route like /questions/bonus would light up both "Side
          // Tracks" and the "The Hunt" prefix it also happens to satisfy.
          const matches = links.filter(
            (l) => pathname === l.href || pathname.startsWith(l.href + "/"),
          );
          const bestMatch = matches.sort(
            (a, b) => b.href.length - a.href.length,
          )[0];
          const active = bestMatch?.href === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap rounded-sm px-1 py-1 font-mono text-xs md:text-sm tracking-[0.15em] uppercase transition-colors",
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

      <div className="order-2 flex shrink-0 items-center gap-4 md:order-3">
        <div className="flex items-center -space-x-2.5">
          {CONTRIBUTORS.map((contributor) => (
            <div key={contributor.src} className="group relative">
              <div
                tabIndex={0}
                className="relative h-7 w-7 md:h-8 md:w-8 shrink-0 cursor-default overflow-hidden rounded-full border-2 border-hunt-foreground/30 shadow-sm outline-none transition-all duration-300 ease-out group-hover:z-20 group-hover:scale-110 group-hover:border-hunt-accent group-hover:shadow-[0_0_0_3px_rgba(111,206,63,0.35)] group-focus-within:z-20 group-focus-within:scale-110 group-focus-within:border-hunt-accent group-focus-within:shadow-[0_0_0_3px_rgba(111,206,63,0.35)]"
              >
                <Image
                  src={contributor.src}
                  alt={contributor.name}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>

              {/* Hover / focus popup: bigger preview + name */}
              <div className="pointer-events-none absolute right-0 top-full z-30 flex translate-y-1 flex-col items-center gap-2 pt-3 opacity-0 transition-all duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white shadow-xl md:h-20 md:w-20">
                  <Image
                    src={contributor.src}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <span className="whitespace-nowrap rounded-sm bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-hunt-ink shadow-md">
                  {contributor.name}
                </span>
              </div>
            </div>
          ))}
        </div>

        <form action="/logout" method="post">
          <button
            type="submit"
            className="shrink-0 font-mono text-sm tracking-[0.2em] uppercase text-hunt-foreground hover:text-hunt-danger transition-colors"
          >
            Logout
          </button>
        </form>
      </div>
    </header>
  );
}
