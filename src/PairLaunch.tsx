import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./components/Background";
import { TokenBadge } from "./components/TokenBadge";
import { Wordmark } from "./components/Wordmark";
import { FONT_FAMILY } from "./fonts";
import type { PairLaunchProps } from "./schema";

/**
 * Pair launch card. One layout for every aspect ratio: sizes are in "units" of min(width, height) / 1080.
 *
 * Timeline (30 fps):
 *   0-50   the two token badges orbit around each other and settle side by side
 *   30-60  brand mark drops in
 *   45+    pair name: per-character clip reveal, 3 frames apart
 *   55-95  subtitle: letter-spacing tightens while it fades in
 *   70-100 accent underline draws under the pair name
 */
export const PairLaunch: React.FC<PairLaunchProps> = ({ base, quote, separator, subtitle, brand, accent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  const u = (Math.min(width, height) / 1080) * (portrait ? 1.25 : 1);

  const sp = (delay: number, damping: number, stiffness: number, mass = 1, durationInFrames = 30) =>
    spring({ frame: Math.max(0, frame - delay), fps, config: { damping, stiffness, mass }, durationInFrames });

  // --- token orbit: both badges start stacked, swing 180 degrees round a flattened orbit, then sit apart
  const rot = sp(0, 14, 80, 1, 50);
  const sep = sp(0, 12, 100, 1, 50);
  const iconScale = interpolate(sp(0, 15, 120, 0.8, 40), [0, 1], [0.3, 1]);
  const angle = interpolate(rot, [0, 1], [0, 180]); // position on the orbit
  const spin = angle * 2; // each badge turns a full 360 so it lands upright
  const orbit = interpolate(sep, [0, 1], [0, 54]) * u;
  const a1 = (-angle * Math.PI) / 180;
  const a2 = ((180 - angle) * Math.PI) / 180;
  const p1 = { x: Math.cos(a1) * orbit, y: Math.sin(a1) * orbit * 0.3 };
  const p2 = { x: Math.cos(a2) * orbit, y: Math.sin(a2) * orbit * 0.3 };

  // --- brand mark
  const logo = sp(30, 12, 100);

  // --- pair name, one spring per character
  const name = `${base.symbol}${separator}${quote.symbol}`;
  const chars = name.split("");
  const maxName = (portrait ? 0.86 : 0.7) * width;
  const fontSize = Math.min(174 * u, maxName / (chars.length * 0.64));

  // --- subtitle
  const sub = sp(55, 18, 60, 1, 40);

  // --- underline
  const line = interpolate(sp(70, 20, 90, 1, 30), [0, 1], [0, 1]);

  const badge = 158 * u;
  const focusY = portrait ? height * 0.42 : height * 0.36;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <Background accent={accent} focusY={focusY} />
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: (portrait ? 160 : 40) * u }}>
        <Wordmark
          name={brand.name}
          logo={brand.logo}
          height={46 * u}
          accent={accent}
          style={{ marginBottom: 96 * u, opacity: logo, transform: `translateY(${interpolate(logo, [0, 1], [-30, 0]) * u}px)` }}
        />

        <div style={{ position: "relative", width: 320 * u, height: 160 * u, marginBottom: 54 * u }}>
          <TokenBadge
            token={base}
            size={badge}
            style={{
              position: "absolute", left: "50%", top: "50%", zIndex: 2,
              transform: `translate(-50%, -50%) translate(${p1.x}px, ${p1.y}px) scale(${iconScale}) rotate(${-spin}deg)`,
              filter: `drop-shadow(0 ${8 * u}px ${40 * u}px rgba(1, 40, 92, 0.9))`,
            }}
          />
          <TokenBadge
            token={quote}
            size={badge}
            style={{
              position: "absolute", left: "50%", top: "50%", zIndex: 1,
              transform: `translate(-50%, -50%) translate(${p2.x}px, ${p2.y}px) scale(${iconScale}) rotate(${spin}deg)`,
            }}
          />
        </div>

        <div style={{ position: "relative", display: "flex", alignItems: "baseline", fontSize, fontWeight: 500, color: "#fff", lineHeight: 1, marginBottom: 6 * u }}>
          {chars.map((c, i) => {
            const p = sp(45 + i * 3, 10, 100);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  clipPath: `inset(${interpolate(p, [0, 1], [100, 0])}% 0 0 0)`,
                  transform: `translateY(${interpolate(p, [0, 1], [30, 0]) * u}px)`,
                }}
              >
                {c}
              </span>
            );
          })}
        </div>

        <div style={{ width: fontSize * chars.length * 0.5 * line, height: 4 * u, borderRadius: 2 * u, background: accent, boxShadow: `0 0 ${18 * u}px ${accent}`, marginBottom: 28 * u }} />

        <div style={{ fontSize: 70 * u * Math.min(1, fontSize / (174 * u) + 0.15), fontWeight: 300, color: "#8b9bb0", opacity: interpolate(sub, [0, 1], [0, 0.9]), letterSpacing: interpolate(sub, [0, 1], [20, 0]) * u, whiteSpace: "nowrap" }}>
          {subtitle}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
