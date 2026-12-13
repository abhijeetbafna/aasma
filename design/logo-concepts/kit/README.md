# Aasma logo — Nested

## The idea

An arch inside an arch. A goal holds the steps below it, and a private doorway
opens into your own vault. It is drawn from circles and straight legs, so it
stays calm and geometric at any size.

## Files

- `mark.svg` — one-colour master, black on transparent, 200 × 220.
- `mark-white.svg` — reversed master for dark backgrounds.
- `tile.svg` — the app icon: white mark on the brand gradient, 64 × 64.
- `tile.png` — 512 px app icon.
- `concepts.png` — the greyscale sheet used to pick the direction.

## Colour

- Primary: `#2563eb` (blue)
- Accent: `#0891b2` (teal)
- Tile gradient: `#2563eb` at the top left to `#0891b2` at the bottom right, 135°
- Mark on the tile: `#ffffff`

The one-colour mark works in solid `#2563eb`, black or white.

## Clear space

Keep at least the width of the outer arch's stroke (24 units on the master) free
on every side.

## Minimum sizes

- Mark: 20 px tall on screen, 8 mm in print.
- Tile: 16 px. Below 24 px the two arches start to touch, so keep the tile at
  16 px or more and use a flat background.

## Use it

- In the app the mark is drawn by `AasmaLogo` in `src/components/bits.tsx`.
- `public/favicon.svg` is the tile. `public/favicon.ico` is generated from it by
  `scripts/make-favicon-ico.mjs`.
- The name stays next to the mark where there is room. In tight places, such as
  the mobile header, the mark stands alone.

## Do not

- Squash, rotate, or outline the mark.
- Put the mark on a busy photo.
- Rebuild the tile with a different gradient or a second accent colour.
