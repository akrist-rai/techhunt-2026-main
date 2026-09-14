# Bonus 901 — Secret Cookie

## Status: concept only

This is a non-sequential 50-point bonus stub. Its only defined premise is:
“a flag is encrypted and stored in an HTTP cookie. Decrypt it.” No route,
cookie format, encryption algorithm, key-discovery path, participant asset,
or flag has been supplied.

## Required design decisions

Define exactly how the cookie is issued, how its value can be recovered
without stealing another participant's session, what cryptographic mistake is
intentional, and how the intended key/material is discovered. The challenge
must not reuse `AUTH_SECRET`, real session cookies, production secrets, or a
vulnerability that can affect other accounts.

## Required release work

Implement the isolated challenge route, document the expected flag and solve,
test it against a clean account, apply rate limits, and confirm ordinary
application cookies remain `httpOnly`, signed, and unaffected. Until then it
must not be advertised as playable.
