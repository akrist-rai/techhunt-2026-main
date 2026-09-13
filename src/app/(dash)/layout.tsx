import type { Metadata } from "next";
import Image from "next/image";
import "../globals.css";
import { fontVariables } from "../fonts";
import TopNav from "@/components/top-nav";
import { auth } from "@/functions/auth";

export const metadata: Metadata = {
  title: "TechHunt 2026 | Find Anaya",
  description:
    "A 13-chapter detective-noir CTF. Follow the trail she left behind.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const payload = await auth();

  return (
    <html lang="en">
      <body className={`${fontVariables} font-sans antialiased`}>
        <div className="relative h-screen w-full overflow-hidden bg-hunt-canvas flex flex-col">
          {/* same key-art backdrop as the landing page — the whole app is
              one continuous "windows floating over the archive" system,
              not a marketing page bolted onto a plain dashboard. */}
          <div className="fixed inset-0">
            <Image
              src="/brand/hero.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: "68% 20%" }}
            />
            {/* stronger scrim than the landing page: this backdrop sits
                behind dense, scrolling UI (tables, forms, long narrative
                text) rather than one hero card, so it needs to recede. */}
            <div className="absolute inset-0 bg-hunt-canvas/80" />
          </div>

          <div className="relative z-10 flex flex-col h-full min-h-0">
            <TopNav user={payload} />
            <main className="flex-1 min-h-0 overflow-y-auto">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
