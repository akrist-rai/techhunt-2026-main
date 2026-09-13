import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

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
  return (
    <html lang="en">
      <body className={`${fontVariables} font-sans antialiased`}>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
