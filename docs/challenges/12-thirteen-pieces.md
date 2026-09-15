# Chapter 12 — Thirteen Pieces

## Status: designed — toy-curve ECDH + AES-GCM pcap

Flag: `Apophenia`. The true finale: a small-order elliptic curve makes the
ECDH private scalar recoverable by baby-step-giant-step (or even brute
force — see timing below), and decrypting the resulting AES-GCM payload
reveals the flag directly.

## Player materials

- `public/story-assets/12-the-confession/chapter12.pcap` — synthetic
  Ethernet/IPv4/TCP capture of three packets: a `CHLO` (client hello, the
  client's EC public point), an `SHLO` (server hello, the server's EC
  public point), and a `DATA` packet (12-byte AES-GCM nonce + ciphertext).
  Real, checksummed TCP/IP packets — opens cleanly in Wireshark/tshark.
- `public/story-assets/12-the-confession/notebook_page.txt` — the curve
  parameters (`p`, `a`, `b`, generator `G`, order of `G`), framed
  in-story. These aren't the secret; recovering the private scalar is.

Generator/solver source: `challenges/12-the-confession/`.

## Intended solve

1. Open the pcap, extract the two public points from the `CHLO`/`SHLO`
   TCP payloads (big-endian `x`, `y`, 4 bytes each, after a 4-byte tag).
2. Using the curve params from `notebook_page.txt`, recover either
   party's private scalar from their public point via baby-step
   giant-step (curve order ≈ 998,505 — BSGS is near-instant; even a naive
   linear brute force finishes in under ~1.3s worst case in pure Python).
3. Compute the shared secret (`d * otherParty'sPublicPoint`), derive an
   AES-128 key via `SHA256(shared_x)[:16]`.
4. Decrypt the `DATA` packet's payload with AES-GCM (nonce from the first
   12 bytes, ciphertext+tag after that).
5. The decrypted plaintext is an HTTP-request-shaped message containing
   `FLAG: Apophenia` directly.

Organizer verification: `python3 challenges/12-the-confession/solve.py`
parses the shipped pcap from raw bytes (not the generator's in-memory
state) and recovers the flag end-to-end.

## Hints (draft)

1. *Soft:* "This is a real handshake, captured. Wireshark first."
2. *Medium:* "The curve is small on purpose — small enough that the
   'hard' discrete-log problem isn't hard here. Look up baby-step
   giant-step."
3. *Strong:* "Once you have the private scalar, ECDH is just one more
   scalar multiplication. Then it's AES-GCM with a key derived from the
   shared point's x-coordinate."

## Launch QA

- Re-run `challenges/12-the-confession/generate.py`, then
  `challenges/12-the-confession/solve.py` against the freshly generated
  pcap, confirming `Apophenia` end-to-end before every seed.
- Open the shipped pcap in an actual copy of Wireshark once, to confirm
  it's not just `tcpdump`-parseable but displays cleanly for players using
  a GUI.
