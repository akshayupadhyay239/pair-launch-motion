import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT_FAMILY = "Manrope";

// @remotion/fonts blocks rendering (delayRender) until each face is loaded, so frame 0 never
// renders with a fallback font.
export const fontsReady = Promise.all(
  [300, 500, 700].map((weight) =>
    loadFont({
      family: FONT_FAMILY,
      url: staticFile(`fonts/manrope-latin-${weight}-normal.woff2`),
      weight: String(weight),
    }),
  ),
);
