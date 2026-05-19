"use client";

import { cn, scoreGrade } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: { w: 80,  h: 58,  stroke: 6,  fs: 16, fsSub: 8  },
  md: { w: 120, h: 85,  stroke: 8,  fs: 22, fsSub: 10 },
  lg: { w: 160, h: 112, stroke: 10, fs: 30, fsSub: 12 },
};

export function ScoreGauge({ score, label, size = "md" }: ScoreGaugeProps) {
  const { w, h, stroke, fs, fsSub } = SIZES[size];
  const cx = w / 2;
  const cy = h * 0.76;
  const r = (w / 2) - stroke - 2;

  // Arc: semicircle, left to right
  const startX = cx - r;
  const startY = cy;
  const endX = cx + r;
  const endY = cy;

  // Score arc angle (0..180 degrees mapped to score 0..100)
  const angle = (score / 100) * 180;
  const rad = (angle - 180) * (Math.PI / 180);
  const arcX = cx + r * Math.cos(rad);
  const arcY = cy + r * Math.sin(rad);

  const trackD = `M ${startX} ${startY} A ${r} ${r} 0 0 1 ${endX} ${endY}`;
  const fillD = `M ${startX} ${startY} A ${r} ${r} 0 ${angle > 180 ? 1 : 0} 1 ${arcX} ${arcY}`;

  const color = score >= 71 ? "#16a34a" : score >= 41 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {/* Track */}
        <path d={trackD} fill="none" stroke="#e5e7eb" strokeWidth={stroke} strokeLinecap="round" />
        {/* Fill */}
        {score > 0 && (
          <path d={fillD} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
        )}
        {/* Score number */}
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={fs} fontWeight="bold" fill="#111827">
          {score}
        </text>
        <text x={cx} y={cy + fsSub + 1} textAnchor="middle" fontSize={fsSub} fill="#6b7280">
          /100
        </text>
      </svg>
      {label && (
        <div className="text-center">
          <div className="text-xs font-medium text-gray-700">{label}</div>
          <div className="text-xs" style={{ color }}>{scoreGrade(score)}</div>
        </div>
      )}
    </div>
  );
}
