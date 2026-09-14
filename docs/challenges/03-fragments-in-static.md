# Chapter 3 — Fragments in Static

## Objective

Recognize a binary stream as image data, reshape it into a square, and scan
the resulting QR code.

## Player materials

`fragments_in_the_static.txt` is accompanied by a venue printout. The file
contains exactly 1,089 binary characters; the physical sheet should preserve
the same information at sufficient contrast and resolution to scan.

## Intended solve, step by step

1. “Order is born from switches” points to binary: every `0`/`1` is an off/on
   pixel.
2. Compute the square dimension: 1,089 = 33 × 33.
3. Fill a 33×33 grid row by row, mapping one binary value to black and the
   other to white.
4. The grid contains the three QR finder squares and is a Version-4 QR code.
5. Scan/decode the QR result and submit `Phantasm`.

## Verification and flag

The supplied text was reshaped and rendered; its QR structure was confirmed.
The seeded answer is **`Phantasm`** for 150 points.

## Hints and QA

- Soft: read the characters as switches rather than a number.
- Medium: ask what square has area 1,089.
- Strong: the resulting picture is a code a phone camera can read.
- Print and scan a production sample with multiple devices before launch;
  QR quiet-zone/cropping errors can make an otherwise valid puzzle fail.
