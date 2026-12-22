import { EMOTIONS, type EmotionKey, type EmotionVector } from "../lib/types";
import { EMOTION_LABELS } from "../lib/emotions";
import type { Lang } from "../lib/types";

const COLORS: Record<EmotionKey, string> = {
  joy: "var(--joy)",
  trust: "var(--trust)",
  fear: "var(--fear)",
  surprise: "var(--surprise)",
  sadness: "var(--sadness)",
  anger: "var(--anger)",
  anticipation: "var(--anticipation)",
};

export function RadarChart({
  emotions,
  lang,
}: {
  emotions: EmotionVector;
  lang: Lang;
}) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 86;
  const points = EMOTIONS.map((key, index) => {
    const angle = (Math.PI * 2 * index) / EMOTIONS.length - Math.PI / 2;
    const r = (emotions[key] / 100) * radius;
    return {
      key,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      lx: cx + Math.cos(angle) * (radius + 18),
      ly: cy + Math.sin(angle) * (radius + 18),
    };
  });
  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="radar-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Emotion radar">
        {[0.35, 0.7, 1].map((scale) => (
          <circle
            key={scale}
            cx={cx}
            cy={cy}
            r={radius * scale}
            fill="none"
            stroke="#243044"
          />
        ))}
        {EMOTIONS.map((key, index) => {
          const angle = (Math.PI * 2 * index) / EMOTIONS.length - Math.PI / 2;
          return (
            <line
              key={key}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(angle) * radius}
              y2={cy + Math.sin(angle) * radius}
              stroke="#243044"
            />
          );
        })}
        <polygon points={polygon} fill="rgba(255,122,51,0.18)" stroke="var(--orange)" strokeWidth="2" />
        {points.map((point) => (
          <g key={point.key}>
            <circle cx={point.x} cy={point.y} r="3.5" fill={COLORS[point.key]} />
            <text
              x={point.lx}
              y={point.ly}
              textAnchor="middle"
              fill="#9aabc2"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              {EMOTION_LABELS[point.key][lang]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
