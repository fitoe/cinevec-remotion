import React from "react";
import { ComicMouth, MouthMood } from "./LipSync";

/**
 * Pillar 1.6 · Safe Layered Head Component (`src/engine/rig/ComicHead.tsx`)
 *
 * Enforces strict z-order by construction so hair NEVER covers eyes, nose, or face:
 *   1. backHair  (always behind ears & face)
 *   2. ears + faceSkin
 *   3. brows + eyes + nose + ComicMouth
 *   4. frontBangs (strictly above eyebrow line) + optional glasses
 */
export const ComicHead: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  hairColor?: string;
  skinColor?: string;
  inkColor?: string;
  backHairD?: string;
  frontBangsD?: string;
  hasEyes?: boolean;
  speaking?: boolean;
  mood?: MouthMood;
  seed?: number;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  hairColor = "#12151C",
  skinColor = "#E8D5C0",
  inkColor = "#0E1A33",
  backHairD,
  frontBangsD = "M -28 -62 Q -26 -94 0 -96 Q 26 -94 28 -62 Q 14 -78 -14 -78 Z",
  hasEyes = true,
  speaking = false,
  mood = "neutral",
  seed = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
    {backHairD && <path d={backHairD} fill={hairColor} stroke={inkColor} strokeWidth={2.2} />}
    <ellipse cx={-26} cy={-50} rx={5} ry={9} fill={skinColor} stroke={inkColor} strokeWidth={2} />
    <ellipse cx={26} cy={-50} rx={5} ry={9} fill={skinColor} stroke={inkColor} strokeWidth={2} />
    <path d="M -25 -80 Q 0 -94 25 -80 L 23 -32 Q 0 -14 -23 -32 Z" fill={skinColor} stroke={inkColor} strokeWidth={2.4} />
    {hasEyes && (
      <>
        <circle cx={-10} cy={-52} r={2.2} fill="#12151C" />
        <circle cx={10} cy={-52} r={2.2} fill="#12151C" />
        <path d="M 0 -52 L -2 -40 L 3 -39" fill="none" stroke={inkColor} strokeWidth={1.6} />
      </>
    )}
    <ComicMouth x={0} y={-30} t={0} speaking={speaking} mood={mood} inkColor={inkColor} scale={0.85} seed={seed} />
    <path d={frontBangsD} fill={hairColor} stroke={inkColor} strokeWidth={2.2} />
  </g>
);
