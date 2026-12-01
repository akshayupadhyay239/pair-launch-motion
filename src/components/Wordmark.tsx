import React from "react";
import { Img, staticFile } from "remotion";
import { FONT_FAMILY } from "../fonts";

/** Brand mark: the supplied logo, or a small orbit glyph + text wordmark drawn in code. */
export const Wordmark: React.FC<{ name: string; logo?: string; height: number; accent: string; style?: React.CSSProperties }> = ({ name, logo, height, accent, style }) => {
  if (logo) {
    return <Img src={/^https?:\/\//.test(logo) ? logo : staticFile(logo)} style={{ height, width: "auto", ...style }} />;
  }
  return (
    <div style={{ display: "flex", alignItems: "center", gap: height * 0.32, ...style }}>
      <svg width={height} height={height} viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={6} fill={accent} />
        <ellipse cx={20} cy={20} rx={17} ry={7} fill="none" stroke="#fff" strokeWidth={2.4} transform="rotate(-24 20 20)" />
      </svg>
      <span style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: height * 0.78, letterSpacing: height * 0.16, color: "#fff", lineHeight: 1 }}>{name}</span>
    </div>
  );
};
