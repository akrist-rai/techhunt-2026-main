/**
 * Whether a submitted flag matches the expected one for a question.
 *
 * Trimmed and case-insensitive: several chapters hand players a lowercase
 * answer straight from puzzle output while the seeded flag is capitalized
 * (see docs/answer-key.md's casing-bug note), and stray leading/trailing
 * whitespace from copy-paste shouldn't fail an otherwise-correct answer
 * either. A question with no flag configured yet (`expected` null/undefined)
 * can never be satisfied.
 */
export function flagMatches(
  expected: string | null | undefined,
  submitted: string,
): boolean {
  const normalizedExpected = expected?.trim().toLowerCase();
  const normalizedSubmitted = submitted.trim().toLowerCase();
  return !!normalizedExpected && normalizedExpected === normalizedSubmitted;
}
