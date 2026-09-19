import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { Payload } from "@/types/Payload";

const MIN_AUTH_SECRET_LENGTH = 32;

export function getAuthSecret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < MIN_AUTH_SECRET_LENGTH) {
    throw new Error("AUTH_SECRET must be set to a random value of at least 32 characters");
  }
  return new TextEncoder().encode(value);
}

// Verifies a raw session JWT string, independent of where it came from.
// `auth()` below is the same-origin case (reads it from the httpOnly
// cookie); the cross-origin challenge-submission API
// (src/app/api/challenges/submit/route.ts) is the other caller — those
// requests arrive from one of the 13 separately-hosted challenge sites,
// which can't see this app's cookie at all (different origin), so the
// same token instead travels as a query param on the redirect between
// sites and gets sent back as an `Authorization: Bearer` header.
export async function verifyAccessToken(jwt: string) {
  const secret = getAuthSecret();
  try {
    const { payload }: { payload: Payload & { tokenUse?: string } } =
      await jwtVerify(jwt, secret);
    if (payload.tokenUse === "certificate") {
      throw new Error("Certificate tokens cannot be used as sessions");
    }
    return payload;
  } catch (e) {
    throw new Error(String(e));
  }
}

export async function auth() {
  const jwt = (await cookies()).get("access_token")?.value;
  if (!jwt) {
    throw new Error("No token found");
  }
  return verifyAccessToken(jwt);
}

export async function generateJWT(payload: Payload) {
  const secret = getAuthSecret();
  const alg = "HS256";

  return await new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime("4w")
    .sign(secret);
}
