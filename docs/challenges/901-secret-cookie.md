# Bonus 901 — Secret Cookie

## Status: designed — JWT `alg:none` privilege escalation

Flag: `Impostor`. Non-sequential 50-point bonus.

## How it works

`src/lib/server/secretCookieAuth.ts` is a small, deliberately isolated
token issuer/verifier — its own secret (`DEMO_SECRET`, hardcoded and
never `AUTH_SECRET`), its own cookie (`secret_cookie`, non-`httpOnly` on
purpose), its own token format (compact `header.payload.sig`, base64url
JSON — not a real JWT library). It never touches the real session system
(`src/lib/server/auth.ts`) or any other participant's account — reading
and forging your own cookie value in your own browser can't affect
anyone else.

The intentional bug: `verifyToken()` accepts a token whose header claims
`alg: "none"` and returns its payload **without checking any signature at
all** — a real, historically common JWT-library footgun. A normal issued
token is `alg: "HS256"`, properly signed.

## Player materials

`/bonus/secret-cookie` (`src/app/(dash)/bonus/secret-cookie/page.tsx`) —
click "Get Cookie" to receive a `role: "guest"` token, displayed on the
page. `role !== "admin"` shows "Only admins can see the flag."

## Intended solve

1. Get the cookie, note it's three base64url segments separated by dots
   (a JWT-shaped token).
2. Decode the header and payload segments — see `{"alg":"HS256",...}`
   and `{"role":"guest",...}`.
3. Forge a new token: header `{"alg":"none"}`, payload
   `{"role":"admin"}`, both base64url-encoded, joined with dots, empty
   signature segment (`header.payload.` — trailing dot, nothing after).
4. Replace the `secret_cookie` value in the browser (devtools, since it's
   not `httpOnly`) with the forged token and reload.
5. The page now shows `role: admin` and `Flag: Impostor`.

Organizer verification: manually confirmed the full forge — a legitimate
HS256 guest token verifies to `role: guest`; a forged `alg: none` token
with `role: admin` and no signature verifies to `role: admin`; a naively
tampered HS256 token (same header, edited payload, stale signature) is
correctly rejected. All three checked directly against
`secretCookieAuth.ts`, and the forged-admin path re-confirmed over real
HTTP against the running page.

## Hints (draft)

1. *Soft:* "That cookie isn't random noise. Three parts, dots between
   them — look familiar?"
2. *Medium:* "Decode each part as base64. One part names an algorithm."
3. *Strong:* "Some JWT implementations trust `alg: none` far more than
   they should. What happens if you tell it there's no signature to
   check?"

## Launch QA

- Confirm ordinary application cookies (`access_token`) remain
  `httpOnly`, signed with the real `AUTH_SECRET`, and completely
  unaffected by this route — `secretCookieAuth.ts` shares nothing with
  `src/lib/server/auth.ts`.
- Confirm `bonusFlagSubmit.ts`'s rate limit (15/min) covers this
  question's flag submission, even though the vulnerability itself isn't
  a guessing game (no brute-forceable oracle here — the exploit is a
  one-shot forge once understood).
