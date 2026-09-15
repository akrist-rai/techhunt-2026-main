#!/usr/bin/env python3
"""
Generates the chapter 11 ciphertext asset — a Vigenère cipher keyed by the
first letter of each main-story flag (chapters 1-10, in order), per the
chapter's own narrative ("ten words, ten locks... read only their first
letters, in the order I found them"). Deterministic — re-running reproduces
byte-identical output. Organizer-only; the plaintext/key below must never
ship to players.

Usage: python3 generate.py > ../../public/story-assets/11-ten-locks-one-key/ciphertext.txt
"""

FLAGS = [
    "Paranoia", "Lacunae", "Phantasm", "Anhedonia", "Oneirophrenia",
    "Dissonance", "Monomania", "Sonder", "Disinhibition", "Epicaricacy",
]
KEY = "".join(f[0] for f in FLAGS)

PLAINTEXT = (
    "anaya never vanished. she walked away on her own terms, the same "
    "night the archive lost its backup tapes. every trail you followed "
    "was one she built herself, for someone who might actually look. "
    "the last piece is not buried in a server or a shell, it is inside "
    "a handshake nobody thought to verify. find where the curve is too "
    "small to hide anything and you will find where she is now. the "
    "word for longing for a home that may only exist in memory is HIRAETH"
)


def vigenere_encrypt(plaintext: str, key: str) -> str:
    key = key.upper()
    out = []
    ki = 0
    for ch in plaintext:
        if ch.isalpha():
            shift = ord(key[ki % len(key)]) - ord("A")
            base = ord("A") if ch.isupper() else ord("a")
            out.append(chr((ord(ch) - base + shift) % 26 + base))
            ki += 1
        else:
            out.append(ch)
    return "".join(out)


def vigenere_decrypt(ciphertext: str, key: str) -> str:
    key = key.upper()
    out = []
    ki = 0
    for ch in ciphertext:
        if ch.isalpha():
            shift = ord(key[ki % len(key)]) - ord("A")
            base = ord("A") if ch.isupper() else ord("a")
            out.append(chr((ord(ch) - base - shift) % 26 + base))
            ki += 1
        else:
            out.append(ch)
    return "".join(out)


if __name__ == "__main__":
    ct = vigenere_encrypt(PLAINTEXT, KEY)
    assert vigenere_decrypt(ct, KEY) == PLAINTEXT, "round-trip failed"
    print(ct)
