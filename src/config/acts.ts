// TechHunt 2026 groups the strictly-sequential story chapters into four
// "Acts" — a non-lore-inventing translation of pwnable.kr's four bracketed
// difficulty tiers ([Toddler's Bottle] / [Rookiss] / [Grotesque] /
// [Hacker's Secret]) onto this game's linear narrative structure.
//
// Act IV closes the story at chapter 12 ("Thirteen Pieces," the finale —
// see challenges/12-the-confession/) — its chip color stays the "odd" one
// out from the other three Acts on purpose, not because it's incomplete
// anymore.

export type Act = {
  id: string;
  label: string; // rendered as "[ Act I — The Archive ]", pwnable.kr-style
  title: string;
  accentVar: string; // CSS variable name, e.g. "--hunt-arc-1"
  min: number;
  max: number;
  gap?: boolean;
};

export const ACTS: Act[] = [
  {
    id: "act-1",
    label: "Act I",
    title: "The Archive",
    accentVar: "--hunt-arc-1",
    min: 0,
    max: 3,
  },
  {
    id: "act-2",
    label: "Act II",
    title: "The Unraveling",
    accentVar: "--hunt-arc-2",
    min: 4,
    max: 7,
  },
  {
    id: "act-3",
    label: "Act III",
    title: "The Static",
    accentVar: "--hunt-arc-3",
    min: 8,
    max: 10,
  },
  {
    id: "act-4",
    label: "Act IV",
    title: "The Confession",
    accentVar: "--hunt-arc-4",
    min: 11,
    max: 13,
  },
];

export function getActForQuestion(no: number): Act {
  return (
    ACTS.find((act) => no >= act.min && no <= act.max) ?? ACTS[ACTS.length - 1]
  );
}
