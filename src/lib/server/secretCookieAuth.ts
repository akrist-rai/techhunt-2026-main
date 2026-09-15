import crypto from "crypto";

// Bonus 901 "Secret Cookie" only — deliberately isolated from the real
// session system (src/lib/server/auth.ts, which uses jose + AUTH_SECRET
// correctly). Different secret, different cookie name, different token
// format; nothing here can forge or touch a real access_token session.
//
// The vulnerability is intentional and specific: verifyToken() trusts an
// `alg: "none"` token's payload without checking any signature at all — a
// real, historically common JWT-library footgun (several libraries used
// to let the token itself dictate whether to verify anything). A player
// who notices the header/payload are just base64url JSON can forge a new
// `alg: none` token with `role: "admin"` and no signature at all.
const DEMO_SECRET = "bonus-901-do-not-reuse-this-secret";

function b64url(input: string): string {
  return Buffer.from(input).toString("base64url");
}

export type CookiePayload = { role: "guest" | "admin"; note?: string };

export function issueGuestToken(): string {
  const header = { alg: "HS256", typ: "JWT" };
  const payload: CookiePayload = {
    role: "guest",
    note: "issued by /bonus/secret-cookie",
  };
  const headerB64 = b64url(JSON.stringify(header));
  const payloadB64 = b64url(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", DEMO_SECRET)
    .update(`${headerB64}.${payloadB64}`)
    .digest("base64url");
  return `${headerB64}.${payloadB64}.${sig}`;
}

export function verifyToken(token: string): CookiePayload | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  const [headerB64, payloadB64, sigB64] = parts;

  let header: { alg?: string };
  let payload: CookiePayload;
  try {
    header = JSON.parse(Buffer.from(headerB64, "base64url").toString());
    payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString());
  } catch {
    return null;
  }

  if (header.alg === "none") {
    // BUG (intentional): no signature check at all for alg:"none".
    return payload;
  }

  if (header.alg === "HS256") {
    const expected = crypto
      .createHmac("sha256", DEMO_SECRET)
      .update(`${headerB64}.${payloadB64}`)
      .digest("base64url");
    if (expected !== sigB64) return null;
    return payload;
  }

  return null;
}
