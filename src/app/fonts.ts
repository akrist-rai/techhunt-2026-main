import localFont from "next/font/local";

// Fonts are bundled with the application so production builds do not depend
// on Google Fonts being reachable. This is essential for reproducible CI/CD
// and event-day recovery on a restricted network.
export const fontDisplay = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-display",
});

export const fontBody = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-body",
});

export const fontMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-mono",
});

export const fontVariables = `${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`;
