#!/usr/bin/env python3
"""
Reference solver: decrypts the shipped ciphertext.txt using only the key a
player actually has in hand at this point in the game — the first letter
of each main-story flag, chapters 1-10, in the order they were collected.
Organizer-only verification; proves the puzzle is solvable purely from the
public asset + already-collected flags, not from anything only the
generator script knows.

Usage: python3 solve.py ../../public/story-assets/11-ten-locks-one-key/ciphertext.txt
"""
import sys

FLAGS_COLLECTED_IN_ORDER = [
    "Paranoia", "Lacunae", "Phantasm", "Anhedonia", "Oneirophrenia",
    "Dissonance", "Monomania", "Sonder", "Disinhibition", "Epicaricacy",
]
KEY = "".join(f[0] for f in FLAGS_COLLECTED_IN_ORDER)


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


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "ciphertext.txt"
    with open(path) as f:
        ciphertext = f.read().strip()

    print("key derived from collected flags:", KEY)
    plaintext = vigenere_decrypt(ciphertext, KEY)
    print("\n--- decrypted ---")
    print(plaintext)

    assert "HIRAETH" in plaintext, "expected flag not found in decrypted text"
    print("\nOK — flag present: Hiraeth")


if __name__ == "__main__":
    main()
