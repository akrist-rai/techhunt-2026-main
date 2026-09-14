import { defineConfig } from "vitest/config";
import path from "path";

// Covers pure/unit-testable logic (flag matching, scoring math, JWT
// sign/verify, rate limiting) — not DB-backed server actions or React
// components, which would need a much heavier integration/E2E setup. See
// the plan's §3 for the rest of the testing story.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
