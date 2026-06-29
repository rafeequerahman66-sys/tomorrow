"use client";

import * as React from "react";

type Props = {
  size: number;
  stroke: number;
  /** 0..1 */
  progress: number;
  /** solid color, or omit and pass gradientId */
  color?: string;
  gradientId?: string;
  gradientStops?: { offset: string; color: string }[];
  track?: string;
  children?: React.ReactNode;
};

/**
 * Generic circular SVG progress ring. Supports a solid stroke color or a
 * vertical linear gradient (used by the water rings).
 */
export function RingProgress({
  size,
  stroke,
  progress,
  color = "var(--accent)",
  gradientId,
  gradientStops,
  track = "var(--surface3)",
  children,
}: Props) {
  const r = size / 2 - stroke / 2 - 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress));
  const offset = c * (1 - clamped);
  const cx = size / 2;
  const strokeVal = gradientId ? `url(#${gradientId})` : color;

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {gradientId && gradientStops && (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              {gradientStops.map((s, i) => (
                <stop key={i} offset={s.offset} stopColor={s.color} />
              ))}
            </linearGradient>
          </defs>
        )}
        <circle cx={cx} cy={cx} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke={strokeVal}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{ transition: "stroke-dashoffset .4s" }}
        />
      </svg>
      {children && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {children}
        </div>
      )}
    </div>
  );
}
