# Chapter 2 — Lines between the Lost

## Objective

Find the hidden location data, convert ordered latitude/longitude points into
letter shapes, and assemble the resulting word.

## Player materials

The chapter includes `lies_between_the_lost.jpg` and seven coordinate files
for Ahmedabad, Mumbai, Kochi, Patna, Rajasthan, Pune, and Dubai. The image
is the discovery mechanism; the text files are the plotting data.

## Intended solve, step by step

1. Inspect image metadata rather than only the visible CEREBRO artwork.
2. The JPG's EXIF/XMP rights metadata contains the Drive link to the
   coordinate material.
3. Treat each city file as an ordered path: plot latitude/longitude pairs
   and connect each point to the next.
4. The verified drawings produce A (Ahmedabad), E (Mumbai), N (Kochi), A
   (Patna), L (Rajasthan), U (Pune), and C (Dubai).
5. Reorder the letters as L-A-C-U-N-A-E and submit `Lacunae`.

## Verification and flag

The EXIF link and all seven plots have been checked against shipped assets.
The seeded flag is **`Lacunae`**, worth 150 points.

## Hints and launch QA

- Soft: metadata can carry clues that are invisible in an image viewer.
- Medium: connect the coordinates in file order; they are drawings, not
  lookup locations.
- Strong: each drawing is one letter.
- Add an explicit ordering clue to the live handout or folder. Without one,
  the final arrangement is underdetermined and invites brute-force guesses.
