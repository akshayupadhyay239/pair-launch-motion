import React from "react";
import { Img, staticFile } from "remotion";
import { FONT_FAMILY } from "../fonts";
import type { Token } from "../schema";

const src = (p: string) => (/^https?:\/\//.test(p) ? p : staticFile(p));

/** A token icon: the supplied image, or a coin drawn in SVG from the symbol and two colours. */
export const TokenBadge: React.FC<{ token: Token; size: number; style?: React.CSSProperties }> = ({ token, size, style }) => {
  if (token.icon) {
    return <Img src={src(token.icon)} style={{ width: size, height: size, borderRadius: "50%", ...style }} />;
  }
  const id = `g-${token.symbol}`;
  const label = token.symbol.slice(0, 7);
  const fs = label.length <= 3 ? 42 : label.length === 4 ? 34 : label.length === 5 ? 28 : 22;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" style={style}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={token.color} />
          <stop offset="100%" stopColor={token.color2} />
        </linearGradient>
        <radialGradient id={`${id}-hi`} cx="30%" cy="25%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={80} cy={80} r={78} fill={`url(#${id})`} />
      <circle cx={80} cy={80} r={64} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        return <line key={i} x1={80 + Math.cos(a) * 70} y1={80 + Math.sin(a) * 70} x2={80 + Math.cos(a) * 75} y2={80 + Math.sin(a) * 75} stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5} />;
      })}
      <circle cx={80} cy={80} r={78} fill={`url(#${id}-hi)`} />
      <text x={80} y={80 + fs * 0.36} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={fs} fill="#fff" letterSpacing={1}>
        {label}
      </text>
    </svg>
  );
};
