import Link from "next/link";
import "./globals.css";
import { fontVariables } from "./fonts";
import { WindowFrame } from "@/components/ui/window-frame";

// This app has two separate root layouts (src/app/()/layout.tsx and
// src/app/(dash)/layout.tsx — see "multiple root layouts" in the Next.js
// docs), so neither of them wraps a totally unmatched URL. Per that same
// doc, the top-level not-found.tsx has to bring its own <html>/<body>
// rather than relying on either group's layout.
export default function NotFound() {
  return (
    <html lang="en">
      <body className={`${fontVariables} font-sans antialiased`}>
        <div className="min-h-screen bg-hunt-canvas flex items-center justify-center p-6">
          <div className="w-full max-w-md">
            <WindowFrame
              label="404.SYS"
              bodyClassName="p-6 text-center space-y-4"
            >
              <h1 className="font-display font-bold text-2xl text-hunt-ink">
                That trail goes cold here.
              </h1>
              <p className="text-sm text-hunt-ink-muted">
                Nothing&rsquo;s filed under this address.
              </p>
              <Link
                href="/"
                className="inline-block rounded-sm bg-hunt-ink hover:bg-black transition-colors text-hunt-foreground font-mono font-bold uppercase tracking-[0.2em] text-sm px-4 py-2"
              >
                Back to the archive
              </Link>
            </WindowFrame>
          </div>
        </div>
      </body>
    </html>
  );
}
