# Pair Launch Motion

A data-driven [Remotion](https://www.remotion.dev) template that renders **trading-pair launch announcements**: two token coins orbit into place, the brand mark drops in, the pair name reveals letter by letter, and the subtitle tightens into place. One React component renders **16:9, 9:16 and 1:1** from the same props, and a batch script turns a JSON list of pairs into finished MP4s.

![preview](docs/preview.gif)

![formats](docs/formats.png)

Full-quality samples: [`docs/sol-usdc-16x9.mp4`](docs/sol-usdc-16x9.mp4) · [`docs/jlp-sol-9x16.mp4`](docs/jlp-sol-9x16.mp4)

I originally built it to announce new pairs for a DeFi exchange (Asgard Finance). This public version swaps their logo, licensed font and background footage for a demo brand ("Orbit"), an open font (Manrope, OFL) and a background drawn entirely in code. It needs no private assets to run.

## What it renders

An 8-second (240 frames at 30 fps) announcement card, timed in frames:

| Frames | Element | How it moves |
|---|---|---|
| 0–50 | Token coins | Both start stacked at 30% scale. They swing 180° around a flattened orbit (y × 0.3) while each spins 360°, then settle 108 px apart. All of it is spring-driven. |
| 30–60 | Brand mark | Spring drop from −30 px with an opacity fade |
| 45+ | Pair name | Per-character clip reveal (`clip-path: inset`) plus a rise, staggered 3 frames per character |
| 55–95 | Subtitle | Letter-spacing tightens from 20 px to 0 while it fades in |
| 70–100 | Underline | An accent line with a glow draws in under the pair name |
| 0–240 | Background | A procedural SVG perspective grid scrolling toward camera, seeded drifting particles, a breathing accent glow, one light sweep, and a slow 6% push-in |

Every value is a pure function of `useCurrentFrame()`. Randomness uses Remotion's seeded `random()`, so any frame renders identically on any machine. That's what lets Remotion render frames out of order and in parallel.

## What drives the output

Props are validated by a **zod schema** (`src/schema.ts`), so they can be edited live in Remotion Studio:

| Prop | Effect |
|---|---|
| `base`, `quote` | `{ symbol, color, color2, icon? }`. With no `icon`, the coin is drawn in SVG: a two-colour gradient, a reeded edge and the symbol. With an `icon`, the image is used instead. |
| `separator` | Joins the pair name (`SOL-USDC`, `SOL/USDC`) |
| `subtitle` | Line under the pair name |
| `brand` | `{ name, logo? }`. Gives a text wordmark plus an orbit glyph, or the supplied logo |
| `accent` | Glow, grid, underline and brand glyph colour |
| `durationInSeconds` | Sets the composition length via `calculateMetadata` |

The layout scales from `min(width, height) / 1080`, so the same component fills all three canvases (`PairLaunch` 1920×1080, `PairLaunchVertical` 1080×1920, `PairLaunchSquare` 1080×1080). Long pair names shrink to fit the frame width.

**Data → videos:** `data/pairs.json` is a list of pairs. Each entry only states what differs from the defaults:

```json
{ "base": { "symbol": "JLP", "color": "#C7F284", "color2": "#2E9F6B" },
  "quote": { "symbol": "SOL", "color": "#9945FF", "color2": "#14F195" },
  "subtitle": "pair trading is live on Orbit", "accent": "#C7F284" }
```

## How it's exported to video

`scripts/render-all.mjs` uses Remotion's Node API:

1. It runs `bundle()` once, which webpacks the React project.
2. For every pair × format, it runs `selectComposition()`. That applies the props and runs `calculateMetadata` for the duration.
3. `renderMedia()` renders frames in parallel headless-Chromium tabs, and Remotion's bundled **FFmpeg** encodes them to **H.264 MP4** (CRF 18).
4. `renderStill()` writes the last frame as a PNG poster.

Output: `out/<base>-<quote>-<16x9|9x16|1x1>.mp4` + `.png`. Four pairs × three formats (12 videos) render in about 4.5 minutes on an M-series MacBook Air.

## Run it

```bash
npm install
npm run dev                      # Remotion Studio: edit props live
npm run render:all               # every pair in data/pairs.json x 3 formats -> out/
node scripts/render-all.mjs --data data/pairs.json --formats PairLaunchVertical
npx remotion render PairLaunch out/custom.mp4 --props='{"base":{"symbol":"ETH","color":"#627EEA","color2":"#C0CBF6"}, ...}'
```

## Layout

```
src/
  Root.tsx              three compositions (16:9, 9:16, 1:1) sharing one component + schema
  PairLaunch.tsx        the animation: springs, orbit maths, per-character reveal
  schema.ts             zod props schema + defaults
  fonts.ts              Manrope faces loaded with @remotion/fonts (render waits for them)
  components/
    Background.tsx      procedural SVG grid, particles, glow, light sweep
    TokenBadge.tsx      coin drawn in SVG from symbol + colours (or an image)
    Wordmark.tsx        brand glyph + wordmark (or a logo image)
scripts/render-all.mjs  JSON -> bundle -> renderMedia (H.264) + poster stills
data/pairs.json         sample pairs
```

## License

Code: MIT. Font: Manrope, SIL Open Font License (`public/fonts/OFL-Manrope.txt`). The coin badges are drawn in code and use no token trademarks.
