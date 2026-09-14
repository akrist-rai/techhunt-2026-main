import type { Metadata } from "next";
import Image from "next/image";
import "../globals.css";
import { fontVariables } from "../fonts";
import TopNav from "@/components/top-nav";
import { auth } from "@/lib/server/auth";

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
          {/* same key-art backdrop as the landing page, no scrim — the whole
              app is one continuous "windows floating over the archive"
              system, not a marketing page bolted onto a plain dashboard.
              Every dash route now renders into one fixed-size window
              anchored right-of-center (see DashPanel), same spot the login
              card sits on the landing page, so nothing here ever resizes
              the "box" itself — content scrolls inside it instead. */}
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
          </div>

          <div className="relative z-10 flex flex-col h-full min-h-0">
            <TopNav user={payload} />
            <main className="flex-1 min-h-0 flex items-center justify-center lg:justify-end px-6 lg:px-[8%] py-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
