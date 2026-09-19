import type { Config } from "tailwindcss";

const colors = require("tailwindcss/colors");
const {
  default: flattenColorPalette,
} = require("tailwindcss/lib/util/flattenColorPalette");

export default {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
        // TechHunt 2026 theme colors (hermes-agent-derived light palette).
        // Swap these to re-theme the whole site, same mechanism the old
        // "halloween" theme used.
        hunt: {
          canvas: "var(--hunt-canvas)",
          "canvas-raised": "var(--hunt-canvas-raised)",
          "canvas-muted": "var(--hunt-canvas-muted)",
          border: "var(--hunt-border)",
          // text-on-dark-canvas
          foreground: "var(--hunt-foreground)",
          muted: "var(--hunt-muted)",
          // text-on-white-card ("ink" — see globals.css comment on why
          // these aren't interchangeable with foreground/muted above)
          ink: "var(--hunt-ink)",
          "ink-muted": "var(--hunt-ink-muted)",
          accent: "var(--hunt-accent)",
          "accent-strong": "var(--hunt-accent-strong)",
          "accent-light": "var(--hunt-accent-light)",
          "accent-ink": "var(--hunt-accent-ink)",
          success: "var(--hunt-success)",
          danger: "var(--hunt-danger)",
          catWeb: "var(--hunt-cat-web)",
          catPwn: "var(--hunt-cat-pwn)",
          catOsint: "var(--hunt-cat-osint)",
          catCrypto: "var(--hunt-cat-crypto)",
          catRe: "var(--hunt-cat-re)",
          catMalware: "var(--hunt-cat-malware)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), addVariablesForColors],
} satisfies Config;

function addVariablesForColors({ addBase, theme }: any) {
  let allColors = flattenColorPalette(theme("colors"));
  let newVars = Object.fromEntries(
    Object.entries(allColors).map(([key, val]) => [`--${key}`, val]),
  );

  addBase({
    ":root": newVars,
  });
}
