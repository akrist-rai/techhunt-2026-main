import { describe, expect, it } from "vitest";
import { flagMatches } from "./flagMatch";

describe("flagMatches", () => {
  it("matches an exact submission", () => {
    expect(flagMatches("Paranoia", "Paranoia")).toBe(true);
  });

  it("is case-insensitive (the ch.1/6/9 casing bug this fixes)", () => {
    expect(flagMatches("Disinhibition", "disinhibition")).toBe(true);
    expect(flagMatches("DISSONANCE", "dissonance")).toBe(true);
  });

  it("trims incidental whitespace from copy-paste", () => {
    expect(flagMatches("Paranoia", "  Paranoia  \n")).toBe(true);
    expect(flagMatches("  Paranoia  ", "Paranoia")).toBe(true);
  });

  it("rejects a wrong answer", () => {
    expect(flagMatches("Paranoia", "Lacunae")).toBe(false);
  });

  it("never matches when the question has no flag configured yet", () => {
    expect(flagMatches(null, "")).toBe(false);
    expect(flagMatches(null, "anything")).toBe(false);
    expect(flagMatches(undefined, "anything")).toBe(false);
  });

  it("does not treat an empty expected flag as a wildcard", () => {
    expect(flagMatches("", "")).toBe(false);
    expect(flagMatches("   ", "")).toBe(false);
  });
});
