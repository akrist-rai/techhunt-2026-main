import { beforeAll, describe, expect, it } from "vitest";
import { jwtVerify } from "jose";
import { generateJWT } from "./auth";
import { Payload } from "@/types/Payload";

// generateJWT is also what src/app/()/certificate/sign/route.ts calls to
// sign a certificate (with a CertificatePayload shape instead of a session
// Payload — SignJWT doesn't care about the TS type at runtime), and
// src/app/()/certificate/[id]/page.tsx verifies it with jwtVerify using the
// same AUTH_SECRET. These tests exercise that sign/verify round trip and
// the two ways a forged certificate should be rejected.
const SECRET = "test-only-secret-do-not-use-elsewhere";

beforeAll(() => {
  process.env.AUTH_SECRET = SECRET;
});

const samplePayload: Payload = {
  id: "user-1",
  username: "team-alpha",
  email: "team@example.com",
  role: "participant",
};

describe("generateJWT / jwtVerify", () => {
  it("round-trips a payload signed and verified with the same secret", async () => {
    const token = await generateJWT(samplePayload);
    const secretKey = new TextEncoder().encode(SECRET);

    const { payload: verified } = await jwtVerify(token, secretKey);

    expect(verified.id).toBe(samplePayload.id);
    expect(verified.username).toBe(samplePayload.username);
    expect(verified.role).toBe(samplePayload.role);
  });

  it("rejects a token verified against the wrong secret (a forged certificate)", async () => {
    const token = await generateJWT(samplePayload);
    const wrongSecret = new TextEncoder().encode("a-different-secret");

    await expect(jwtVerify(token, wrongSecret)).rejects.toThrow();
  });

  it("rejects a tampered token", async () => {
    const token = await generateJWT(samplePayload);
    const secretKey = new TextEncoder().encode(SECRET);

    // Flip the last couple of characters of the signature segment.
    const tampered = token.slice(0, -2) + (token.endsWith("AA") ? "BB" : "AA");

    await expect(jwtVerify(tampered, secretKey)).rejects.toThrow();
  });
});
