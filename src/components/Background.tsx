import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Fully procedural backdrop: a deep gradient, a perspective grid that scrolls toward the camera,
 * seeded drifting particles and one light sweep. Every value is a pure function of the frame,
 * so any frame renders identically on any machine.
 */
export const Background: React.FC<{ accent: string; focusY: number }> = ({ accent, focusY }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  // --- perspective grid (floor): horizontal lines rush toward the viewer, verticals converge
  const horizonY = height * 0.62;
  const vpX = width / 2;
  const rows = 14;
  const speed = 0.012; // rows per frame
  const hLines = Array.from({ length: rows }, (_, i) => {
    const d = ((i + frame * speed) % rows) / rows; // 0 = horizon, 1 = bottom edge
    const y = horizonY + (height - horizonY) * d * d;
    return { y, o: 0.08 + 0.4 * d };
  });
  const cols = 22;
  const vLines = Array.from({ length: cols + 1 }, (_, i) => {
    const x = (i / cols - 0.5) * width * 3.2 + vpX;
    return { x };
  });

  // --- particles: seeded so they are identical on every render
  const particles = Array.from({ length: 70 }, (_, i) => {
    const x = random(`px-${i}`) * width;
    const y0 = random(`py-${i}`) * height;
    const v = 0.25 + random(`pv-${i}`) * 0.9;
    const r = 1 + random(`pr-${i}`) * 2.4;
    const y = (((y0 - frame * v) % height) + height) % height;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / 18 + i));
    return { x, y, r, o: tw * (0.25 + 0.5 * random(`po-${i}`)) };
  });

  // --- glow behind the icons breathes in once the pair has landed
  const glow = interpolate(frame, [0, 40, durationInFrames], [0.15, 0.55, 0.45], { extrapolateRight: "clamp" });
  const pulse = 1 + 0.04 * Math.sin(frame / 14);

  // --- a single diagonal light sweep as the title lands
  const sweepX = interpolate(frame, [48, 92], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // --- slow push-in on the whole backdrop
  const push = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 35%, #0d2140 0%, #06101f 55%, #02060d 100%)" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity={glow} />
              <stop offset="60%" stopColor={accent} stopOpacity={glow * 0.25} />
              <stop offset="100%" stopColor={accent} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity={0} />
              <stop offset="100%" stopColor="#fff" stopOpacity={1} />
            </linearGradient>
            <mask id="floorMask">
              <rect x={0} y={horizonY} width={width} height={height - horizonY} fill="url(#fade)" />
            </mask>
            <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fff" stopOpacity={0} />
              <stop offset="50%" stopColor="#fff" stopOpacity={0.07} />
              <stop offset="100%" stopColor="#fff" stopOpacity={0} />
            </linearGradient>
          </defs>

          <ellipse cx={width / 2} cy={focusY} rx={Math.min(width, height) * 0.62 * pulse} ry={Math.min(width, height) * 0.42 * pulse} fill="url(#glow)" />

          <g mask="url(#floorMask)" stroke={accent} strokeWidth={1.2}>
            {hLines.map((l, i) => (
              <line key={`h${i}`} x1={0} x2={width} y1={l.y} y2={l.y} strokeOpacity={l.o} />
            ))}
            {vLines.map((l, i) => (
              <line key={`v${i}`} x1={vpX} y1={horizonY} x2={l.x} y2={height} strokeOpacity={0.24} />
            ))}
          </g>

          {particles.map((p, i) => (
            <circle key={`p${i}`} cx={p.x} cy={p.y} r={p.r} fill="#cfe9ff" fillOpacity={p.o} />
          ))}

          <rect x={(sweepX - 0.25) * width} y={-height * 0.2} width={width * 0.25} height={height * 1.4} fill="url(#sweep)" transform={`rotate(18 ${width / 2} ${height / 2})`} />
        </svg>
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(100% 100% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
