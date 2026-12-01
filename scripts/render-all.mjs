// Batch renderer: every pair in a JSON file x every format -> MP4 (H.264 via Remotion's bundled FFmpeg).
//   node scripts/render-all.mjs [--data data/pairs.json] [--formats PairLaunch,PairLaunchVertical,PairLaunchSquare] [--out out]
// Each JSON entry is merged over the default props, so an entry only needs what differs.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const dataPath = arg("data", "data/pairs.json");
const formats = arg("formats", "PairLaunch,PairLaunchVertical,PairLaunchSquare").split(",");
const outDir = arg("out", "out");
const entries = JSON.parse(fs.readFileSync(dataPath, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

console.log(`Bundling...`);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });

for (const entry of entries) {
  for (const id of formats) {
    // selectComposition runs calculateMetadata, so duration follows the entry's durationInSeconds
    const base = await selectComposition({ serveUrl, id, inputProps: {} });
    const inputProps = { ...base.props, ...entry, base: { ...base.props.base, ...entry.base }, quote: { ...base.props.quote, ...entry.quote }, brand: { ...base.props.brand, ...(entry.brand ?? {}) } };
    const composition = await selectComposition({ serveUrl, id, inputProps });
    const slug = `${inputProps.base.symbol}-${inputProps.quote.symbol}`.toLowerCase();
    const suffix = { PairLaunch: "16x9", PairLaunchVertical: "9x16", PairLaunchSquare: "1x1" }[id] ?? id;
    const file = path.join(outDir, `${slug}-${suffix}.mp4`);
    const t0 = Date.now();
    await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: file, inputProps });
    await renderStill({ composition, serveUrl, frame: composition.durationInFrames - 1, output: file.replace(/\.mp4$/, ".png"), inputProps });
    console.log(`${file}  ${composition.width}x${composition.height}  ${composition.durationInFrames}f  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
}
