import React from "react";

/**
 * Pillar 1.5 · Comic 5-Viseme Lip-Sync Engine (`src/engine/rig/LipSync.tsx`)
 *
 * Replaces monotonous single-oval flapping with 5 expressive comic-ink mouth shapes
 * driven by realistic syllable bursts + inter-clause micro-pauses.
 */
export type MouthMood = "neutral" | "smile" | "worried" | "shock";
type Viseme = "closed" | "narrow" | "wide_a" | "round_o" | "teeth_e";

function pickViseme(t: number, speaking: boolean, seed = 0): Viseme {
  if (!speaking) return "closed";
  // Natural Chinese speech rhythm (~4.8 syllables/sec) with brief clause pauses
  const phraseCycle = (t * 0.85 + seed * 0.37) % 1.0;
  if (phraseCycle > 0.84) return "closed"; // brief breath/clause pause
  const syl = Math.floor(t * 7.5 + seed * 3.1);
  const hash = Math.abs(Math.sin(syl * 12.9898 + seed * 78.233) * 43758.5453) % 1;
  if (hash < 0.16) return "closed";
  if (hash < 0.38) return "narrow";
  if (hash < 0.64) return "teeth_e";
  if (hash < 0.84) return "wide_a";
  return "round_o";
}

export const ComicMouth: React.FC<{
  x?: number;
  y?: number;
  t: number;
  speaking: boolean;
  mood?: MouthMood;
  inkColor?: string;
  scale?: number;
  seed?: number;
}> = ({
  x = 0,
  y = -29,
  t,
  speaking,
  mood = "neutral",
  inkColor = "#0E1A33",
  scale = 1,
  seed = 1,
}) => {
  const v = pickViseme(t, speaking, seed);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      {v === "closed" && (
        mood === "smile" ? (
          <path d="M -9 -1 Q 0 5 10 -2" fill="none" stroke={inkColor} strokeWidth={2.3} />
        ) : mood === "worried" ? (
          <path d="M -9 2 Q 0 -3 9 2" fill="none" stroke={inkColor} strokeWidth={2.3} />
        ) : mood === "shock" ? (
          <path d="M -6 1 Q 0 -2 6 1" fill="none" stroke={inkColor} strokeWidth={2.3} />
        ) : (
          <line x1={-8} y1={0} x2={8} y2={0} stroke={inkColor} strokeWidth={2.3} />
        )
      )}

      {v === "narrow" && (
        <path
          d="M -8 0 Q 0 -2.5 8 0 Q 0 3.5 -8 0 Z"
          fill="#3A2328"
          stroke={inkColor}
          strokeWidth={1.9}
        />
      )}

      {v === "teeth_e" && (
        <g>
          <path
            d="M -9 -2 Q 0 -3.5 9 -2 Q 8 4 0 4.5 Q -8 4 -9 -2 Z"
            fill="#3A2328"
            stroke={inkColor}
            strokeWidth={1.9}
          />
          <path d="M -6.5 -1.6 L 6.5 -1.6 L 5.5 0.6 L -5.5 0.6 Z" fill="#F5F2EA" stroke="none" />
        </g>
      )}

      {v === "wide_a" && (
        <g>
          <path
            d="M -8 -2.5 Q 0 -4 8 -2.5 Q 9 6 0 7 Q -9 6 -8 -2.5 Z"
            fill="#3A2328"
            stroke={inkColor}
            strokeWidth={1.9}
          />
          <path d="M -5.5 -2.2 L 5.5 -2.2 L 4.8 -0.2 L -4.8 -0.2 Z" fill="#F5F2EA" stroke="none" />
          <path d="M -4.5 4.2 Q 0 2.4 4.5 4.2 Q 0 6.2 -4.5 4.2 Z" fill="#8C4A52" stroke="none" />
        </g>
      )}

      {v === "round_o" && (
        <ellipse cx={0} cy={1} rx={4.6} ry={5.4} fill="#3A2328" stroke={inkColor} strokeWidth={1.9} />
      )}
    </g>
  );
};
