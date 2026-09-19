// Static styling lookup for the six challenge disciplines a question can
// blend (web/crypto/pwn/osint/re/malware). Which disciplines apply to a
// given question is real DB data (categoryTable + questionCategoryTable in
// src/drizzle/schema.ts) — this file only maps a slug to a label/color for
// chip rendering, replacing the old src/config/acts.ts (which grouped
// chapters into four cosmetic, numeric-range "Acts" — a display grouping
// over a linear story that no longer exists).

export type CategorySlug =
  | "web"
  | "crypto"
  | "pwn"
  | "osint"
  | "re"
  | "malware";

export type CategoryStyle = {
  slug: CategorySlug;
  label: string;
  accentVar: string; // CSS variable name, e.g. "--hunt-cat-web"
};

export const CATEGORY_STYLES: Record<CategorySlug, CategoryStyle> = {
  web: { slug: "web", label: "Web", accentVar: "--hunt-cat-web" },
  crypto: { slug: "crypto", label: "Crypto", accentVar: "--hunt-cat-crypto" },
  pwn: { slug: "pwn", label: "Pwn", accentVar: "--hunt-cat-pwn" },
  osint: { slug: "osint", label: "OSINT", accentVar: "--hunt-cat-osint" },
  re: { slug: "re", label: "Reverse Eng.", accentVar: "--hunt-cat-re" },
  malware: {
    slug: "malware",
    label: "Malware",
    accentVar: "--hunt-cat-malware",
  },
};

export function getCategoryStyle(slug: string): CategoryStyle {
  return (
    CATEGORY_STYLES[slug as CategorySlug] ?? {
      slug: "web",
      label: slug,
      accentVar: "--hunt-cat-web",
    }
  );
}

export const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  expert: "Expert",
};
