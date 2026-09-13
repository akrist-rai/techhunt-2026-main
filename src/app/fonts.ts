import { Big_Shoulders, Inter, JetBrains_Mono } from "next/font/google";

// TechHunt 2026 type system — closest-feeling open substitutes for
// hermes-agent's own licensed webfonts (Rules / Sigurd / AeonikFonoProTRIAL),
// matched by role rather than literally reused (those are Nous Research's
// own font files, not available for reuse).
export const fontDisplay = Big_Shoulders({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
});

export const fontBody = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const fontVariables = `${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`;
