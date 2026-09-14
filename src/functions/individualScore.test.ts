import { describe, expect, it } from "vitest";
import calculateScore from "./individualScore";

// calculateScore(p, k, n): p = the question's base point value, k = this
// solver's submission position (1 = first blood), n = the total number of
// submissions the question has received. See its one caller,
// src/app/(dash)/scoreboard/page.tsx, for how the arguments are derived.
const harmonic = (n: number) =>
  Array.from({ length: n }, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b, 0);

describe("calculateScore", () => {
  it("awards the full point value when there's a single solver", () => {
    expect(calculateScore(100, 1, 1)).toBeCloseTo(100);
  });

  it("awards later solvers a smaller share than earlier ones on the same question", () => {
    const totalSolves = 5;
    const first = calculateScore(100, 1, totalSolves);
    const second = calculateScore(100, 2, totalSolves);
    const third = calculateScore(100, 3, totalSolves);
    expect(second).toBeLessThan(first);
    expect(third).toBeLessThan(second);
  });

  it("scales linearly with the question's point value", () => {
    expect(calculateScore(200, 2, 5)).toBeCloseTo(
      2 * calculateScore(100, 2, 5),
    );
  });

  it("matches the harmonic-sum formula p / (k * H_n) directly", () => {
    expect(calculateScore(300, 2, 4)).toBeCloseTo(300 / (2 * harmonic(4)));
  });
});
