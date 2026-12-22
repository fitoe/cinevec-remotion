import React from "react";

export type AkunEra = "1987" | "2002_night" | "2009_night";
export type AkunPose =
  | "calm"
  | "confident_offer"
  | "phone_hold"
  | "talk_urgent"
  | "awkward_freeze"
  | "rub_forehead"
  | "slump_chair";

export const INK_PRIMARY = "#0E1A33";
export const INK_DARK = "#12151C";
export const PAPER_LIGHT = "#F5F2EA";
export const SKIN_BASE = "#E8D5C0";
export const SKIN_SHADOW = "#C9B097";

/**
 * Protagonist A-Kun (阿焜) — 100% Face-Locked Articulated Comic-Ink Vector Rig
 * 40yo Chinese male, short black hair, square-lean face, slightly tired expressive eyes.
 */
export const AkunPuppet: React.FC<{
  era: AkunEra;
  pose: AkunPose;
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  grayTemple?: number; // 0..1 graying temples in 2009
  speaking?: boolean;
}> = ({
  era,
  pose,
  t,
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  grayTemple = 0,
  speaking = false,
}) => {
  const breathe = Math.sin(t * 2.4) * 2.2;
  const headNod =
    pose === "talk_urgent"
      ? Math.sin(t * 7.5) * 3.5
      : pose === "slump_chair"
        ? 8 + Math.sin(t * 1.4) * 1.5
        : pose === "rub_forehead"
          ? 6 + Math.sin(t * 2.2) * 2
          : Math.sin(t * 1.8) * 1.4;

  const mouthOpen = speaking ? 2.5 + Math.abs(Math.sin(t * 11)) * 5.5 : 0;
  const blink = Math.sin(t * 0.9) > 0.96 ? 0.15 : 1;

  // Articulated arm angles (SVG +deg = clockwise: Left arm at x=-44 swings OUT with +deg; Right arm at x=+44 swings OUT with -deg)
  let rShoulder = -12 - Math.sin(t * 2) * 2;
  let rElbow = 14;
  let lShoulder = 12 + Math.sin(t * 2) * 2;
  let lElbow = -14;

  if (pose === "confident_offer") {
    rShoulder = -42 + Math.sin(t * 3.2) * 4;
    rElbow = -28;
    lShoulder = 14;
    lElbow = -16;
  } else if (pose === "phone_hold") {
    rShoulder = -32 + Math.sin(t * 3.5) * 2;
    rElbow = -126;
    lShoulder = 18 + Math.sin(t * 4) * 4;
    lElbow = -22;
  } else if (pose === "talk_urgent") {
    rShoulder = -55 + Math.sin(t * 8) * 12;
    rElbow = -45;
    lShoulder = 28 - Math.sin(t * 7) * 10;
    lElbow = -30;
  } else if (pose === "awkward_freeze") {
    rShoulder = -10;
    rElbow = 8;
    lShoulder = 10;
    lElbow = -8;
  } else if (pose === "rub_forehead") {
    rShoulder = -112 + Math.sin(t * 3.8) * 3.5;
    rElbow = -76;
    lShoulder = 16;
    lElbow = -18;
  } else if (pose === "slump_chair") {
    rShoulder = -18;
    rElbow = 18;
    lShoulder = 18;
    lElbow = -18;
  }

  // Wardrobe palette by era (strict monochrome comic-ink aesthetic)
  const jacketFill = era === "1987" ? "#7C7D76" : "#EAE8E1";
  const jacketShade = era === "1987" ? "#5A5C56" : "#CBD2DA";
  const shirtFill = era === "1987" ? "#D8D6CE" : "#F6F7F9";
  const tieColor = era === "2009_night" ? "#1E2D45" : "#304463";

  const browTilt =
    pose === "awkward_freeze" || pose === "rub_forehead" || pose === "slump_chair"
      ? 5
      : pose === "confident_offer"
        ? -3
        : 2;

  return (
    <g
      transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Office Leather Chair Backrest behind A-Kun when slumping */}
      {pose === "slump_chair" && (
        <path
          d="M -78 -225 Q -82 -260 -42 -264 L 42 -264 Q 82 -260 78 -225 L 70 0 L -70 0 Z"
          fill="#161E2B"
          stroke={INK_PRIMARY}
          strokeWidth={3}
        />
      )}

      {/* Back/Left Arm */}
      <g transform={`translate(-44, -148) rotate(${lShoulder})`}>
        <path
          d="M -10 0 L -16 74 L 10 74 L 14 0 Z"
          fill={jacketShade}
          stroke={INK_PRIMARY}
          strokeWidth={2.6}
        />
        <g transform={`translate(-3, 72) rotate(${lElbow})`}>
          <path
            d="M -11 0 L -9 66 L 9 66 L 11 0 Z"
            fill={jacketShade}
            stroke={INK_PRIMARY}
            strokeWidth={2.4}
          />
          <ellipse cx={0} cy={72} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
        </g>
      </g>

      {/* Torso */}
      <g>
        <path
          d="M -52 -156 Q -56 -166 -32 -172 L 32 -172 Q 56 -166 52 -156 L 44 0 L -44 0 Z"
          fill={jacketFill}
          stroke={INK_PRIMARY}
          strokeWidth={2.8}
        />
        {/* Graphic cel shadow on left side of torso */}
        <path d="M -51 -156 L -14 -170 L -18 0 L -44 0 Z" fill={jacketShade} opacity={0.55} />

        {/* Collar & Shirt V */}
        <polygon points="-24,-172 0,-124 24,-172" fill={shirtFill} stroke={INK_PRIMARY} strokeWidth={2.2} />

        {era === "1987" ? (
          <>
            {/* 1987 Old Gray Jacket Lapels & Zipper */}
            <path d="M -24 -172 L -36 -136 L -12 -128" fill={jacketShade} stroke={INK_PRIMARY} strokeWidth={2.4} />
            <path d="M 24 -172 L 36 -136 L 12 -128" fill={jacketFill} stroke={INK_PRIMARY} strokeWidth={2.4} />
            <line x1={0} y1={-124} x2={0} y2={0} stroke={INK_PRIMARY} strokeWidth={2.4} />
            {/* Breast pocket */}
            <rect x={12} y={-106} width={24} height={22} rx={2} fill={jacketShade} stroke={INK_PRIMARY} strokeWidth={2} />
          </>
        ) : (
          <>
            {/* 2002 / 2009 White Shirt + Loosened Tie */}
            <path d="M -24 -172 L -14 -146 L 0 -150 L 14 -146 L 24 -172" fill={shirtFill} stroke={INK_PRIMARY} strokeWidth={2.2} />
            {/* Loosened dark tie */}
            <path
              d="M -6 -146 L 6 -146 L 10 -132 L 12 -36 L 2 -22 L -9 -36 L -8 -132 Z"
              fill={tieColor}
              stroke={INK_PRIMARY}
              strokeWidth={2.2}
            />
            <line x1={0} y1={-130} x2={0} y2={0} stroke={INK_PRIMARY} strokeWidth={1.5} opacity={0.35} />
          </>
        )}
      </g>

      {/* Neck & Locked Square-Lean Head */}
      <g transform={`translate(0, -172) rotate(${headNod})`}>
        {/* Neck */}
        <path d="M -14 4 L -13 -22 L 13 -22 L 14 4 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.4} />

        {/* Ears */}
        <ellipse cx={-34} cy={-54} rx={6} ry={11} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
        <ellipse cx={34} cy={-54} rx={6} ry={11} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />

        {/* Square-Lean Face Silhouette (100% locked across all eras) */}
        <path
          d="M -32 -88 L 32 -88 L 33 -44 L 22 -18 Q 0 -10 -22 -18 L -33 -44 Z"
          fill={SKIN_BASE}
          stroke={INK_PRIMARY}
          strokeWidth={2.8}
        />
        {/* Comic cheek & jaw shadow */}
        <path d="M -32 -86 L -12 -86 L -16 -20 L -22 -18 L -33 -44 Z" fill={SKIN_SHADOW} opacity={0.45} />

        {/* Short Black Hair */}
        <path
          d="M -35 -64 Q -38 -100 -18 -108 Q 4 -112 26 -104 Q 38 -96 35 -62 Q 30 -82 14 -86 Q -10 -90 -28 -80 Z"
          fill={INK_DARK}
          stroke={INK_PRIMARY}
          strokeWidth={2.4}
        />
        {/* Hair highlight ink lines */}
        <path d="M -14 -100 Q 4 -102 18 -96" fill="none" stroke="#364A6E" strokeWidth={2} />

        {/* Graying Temples (2009 collapse morph) */}
        {grayTemple > 0.02 && (
          <g opacity={Math.min(1, grayTemple)}>
            <path d="M -34 -64 L -28 -76 L -25 -66 Z" fill="#D5DCE4" stroke={INK_PRIMARY} strokeWidth={1.1} />
            <path d="M 34 -64 L 28 -76 L 25 -66 Z" fill="#D5DCE4" stroke={INK_PRIMARY} strokeWidth={1.1} />
            <line x1={-31} y1={-66} x2={-28} y2={-78} stroke="#F0F4F8" strokeWidth={2.2} />
            <line x1={31} y1={-66} x2={28} y2={-78} stroke="#F0F4F8" strokeWidth={2.2} />
          </g>
        )}

        {/* Eyebrows */}
        <path
          d={`M -23 ${-68 + browTilt * 0.4} L -7 ${-70 - browTilt * 0.5}`}
          stroke={INK_DARK}
          strokeWidth={3.2}
          fill="none"
        />
        <path
          d={`M 7 ${-70 - browTilt * 0.5} L 23 ${-68 + browTilt * 0.4}`}
          stroke={INK_DARK}
          strokeWidth={3.2}
          fill="none"
        />

        {/* Slightly Tired Expressive Eyes + Subtle Eye Bags */}
        <g transform={`translate(-15, -58) scale(1, ${blink})`}>
          <ellipse cx={0} cy={0} rx={6.5} ry={3.8} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.8} />
          <circle cx={1.5} cy={0} r={2.3} fill={INK_DARK} />
        </g>
        <g transform={`translate(15, -58) scale(1, ${blink})`}>
          <ellipse cx={0} cy={0} rx={6.5} ry={3.8} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.8} />
          <circle cx={1.5} cy={0} r={2.3} fill={INK_DARK} />
        </g>
        {/* Subtle fatigue under-eye lines */}
        <path d="M -21 -52 Q -15 -49 -9 -52" fill="none" stroke={INK_PRIMARY} strokeWidth={1.2} opacity={0.45} />
        <path d="M 9 -52 Q 15 -49 21 -52" fill="none" stroke={INK_PRIMARY} strokeWidth={1.2} opacity={0.45} />

        {/* Nose bridge */}
        <path d="M 0 -58 L -2 -41 L 5 -40" fill="none" stroke={INK_PRIMARY} strokeWidth={2} />

        {/* Mouth */}
        {mouthOpen > 1.2 ? (
          <ellipse cx={0} cy={-29} rx={8} ry={Math.min(6, mouthOpen * 0.65)} fill="#3A2328" stroke={INK_PRIMARY} strokeWidth={2} />
        ) : pose === "confident_offer" ? (
          <path d="M -10 -31 Q 0 -24 12 -32" fill="none" stroke={INK_PRIMARY} strokeWidth={2.4} />
        ) : pose === "awkward_freeze" || pose === "slump_chair" ? (
          <path d="M -10 -28 Q 0 -31 10 -27" fill="none" stroke={INK_PRIMARY} strokeWidth={2.4} />
        ) : (
          <line x1={-9} y1={-29} x2={9} y2={-29} stroke={INK_PRIMARY} strokeWidth={2.4} />
        )}
      </g>

      {/* Front/Right Arm + Props */}
      <g transform={`translate(44, -148) rotate(${rShoulder})`}>
        <path
          d="M -12 0 L -10 74 L 14 74 L 12 0 Z"
          fill={jacketFill}
          stroke={INK_PRIMARY}
          strokeWidth={2.6}
        />
        <g transform={`translate(2, 72) rotate(${rElbow})`}>
          <path
            d="M -10 0 L -9 66 L 9 66 L 10 0 Z"
            fill={jacketFill}
            stroke={INK_PRIMARY}
            strokeWidth={2.4}
          />
          <ellipse cx={0} cy={72} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />

          {/* Prop: 1987 Handwritten Plan */}
          {era === "1987" && (pose === "confident_offer" || pose === "awkward_freeze") && (
            <g transform="translate(10, 62) rotate(12)">
              <rect x={-16} y={-24} width={36} height={46} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2.2} />
              <line x1={-10} y1={-12} x2={12} y2={-12} stroke={INK_PRIMARY} strokeWidth={1.8} />
              <line x1={-10} y1={-3} x2={14} y2={-3} stroke={INK_PRIMARY} strokeWidth={1.4} opacity={0.7} />
              <line x1={-10} y1={6} x2={10} y2={6} stroke={INK_PRIMARY} strokeWidth={1.4} opacity={0.7} />
            </g>
          )}

          {/* Prop: 2009 Black Landline Receiver right beside right ear */}
          {pose === "phone_hold" && (
            <g transform="translate(-8, 66) rotate(78)">
              <path
                d="M -28 -6 Q 0 -16 28 -6 L 24 8 L 12 6 L 10 -2 L -10 -2 L -12 6 L -24 8 Z"
                fill={INK_DARK}
                stroke={INK_PRIMARY}
                strokeWidth={2.2}
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/**
 * 2009 Panicked Female Accountant carrying tall stack of ledgers
 */
export const Finance2009Puppet: React.FC<{
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  speaking?: boolean;
}> = ({ t, x = 0, y = 0, scale = 1, speaking = false }) => {
  const pant = Math.sin(t * 7) * 3.5;
  const mouth = speaking ? 4 + Math.abs(Math.sin(t * 12)) * 4 : 2;
  return (
    <g transform={`translate(${x}, ${y + pant}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      {/* Blazer Torso with rounded shoulders & neck */}
      <path d="M -42 -140 Q -44 -152 -24 -154 L 24 -154 Q 44 -152 42 -140 L 48 0 L -48 0 Z" fill="#32435C" stroke={INK_PRIMARY} strokeWidth={2.6} />
      <polygon points="-16,-154 0,-114 16,-154" fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />
      <path d="M -11 -150 L -10 -174 L 10 -174 L 11 -150 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />

      {/* Head */}
      <g transform={`translate(-2, -154) rotate(${Math.sin(t * 8) * 3})`}>
        <circle cx={18} cy={-78} r={14} fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
        <path d="M -26 -80 Q 0 -92 26 -80 L 24 -32 Q 0 -14 -24 -32 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.6} />
        <path d="M -28 -64 Q -24 -94 4 -92 Q 26 -90 28 -60 Q 12 -78 -20 -72 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
        {/* Glasses + Panicked eyes */}
        <rect x={-19} y={-58} width={14} height={9} rx={2} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <rect x={3} y={-58} width={14} height={9} rx={2} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <line x1={-5} y1={-54} x2={3} y2={-54} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <circle cx={-13} cy={-53} r={2.1} fill={INK_DARK} />
        <circle cx={9} cy={-53} r={2.1} fill={INK_DARK} />
        {/* Open alarmed mouth */}
        <ellipse cx={-2} cy={-30} rx={7} ry={mouth} fill="#3A2328" stroke={INK_PRIMARY} strokeWidth={2} />
      </g>

      {/* Tall Stack of Red-Stamped Ledgers clutched in front */}
      <g transform={`translate(-36, -110) rotate(${Math.sin(t * 9) * 2.5})`}>
        {[0, 1, 2, 3, 4].map((idx) => (
          <g key={idx} transform={`translate(${idx % 2 === 0 ? -2 : 3}, ${idx * 16})`}>
            <rect x={-44} y={0} width={88} height={14} rx={2} fill={idx === 2 ? "#DCE4EC" : PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2.2} />
            <rect x={-44} y={0} width={12} height={14} fill={idx % 2 === 0 ? "#B83B3B" : "#2D4263"} stroke={INK_PRIMARY} strokeWidth={1.8} />
          </g>
        ))}
        {/* Loose flying paper */}
        <path
          d={`M -24 -12 Q -10 ${-28 - Math.sin(t * 6) * 8} 12 -18 L 18 -4 L -20 0 Z`}
          fill={PAPER_LIGHT}
          stroke={INK_PRIMARY}
          strokeWidth={1.8}
        />
      </g>
    </g>
  );
};

/**
 * 1987 Middle-aged Auntie with woven market basket
 */
export const Auntie1987Puppet: React.FC<{
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  waving?: boolean;
  speaking?: boolean;
}> = ({ t, x = 0, y = 0, scale = 1, waving = true, speaking = false }) => {
  const waveAngle = waving ? -40 + Math.sin(t * 10) * 18 : 10;
  const mouth = speaking ? 3.5 + Math.abs(Math.sin(t * 10)) * 3.5 : 0;
  return (
    <g transform={`translate(${x}, ${y + Math.sin(t * 3) * 2}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      {/* 1987 Patterned Blouse with rounded shoulders & proper neck */}
      <path d="M -44 -138 Q -44 -150 -24 -152 L 24 -152 Q 44 -150 44 -138 L 52 0 L -52 0 Z" fill="#A69573" stroke={INK_PRIMARY} strokeWidth={2.6} />
      <path d="M -44 -138 Q -44 -150 -24 -152 L 0 -152 L -6 0 L -52 0 Z" fill="#8B7B5C" opacity={0.45} />
      <path d="M -18 -152 L 0 -132 L 18 -152" fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />
      <path d="M -11 -148 L -10 -176 L 10 -176 L 11 -148 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />

      {/* Head (short wavy 80s bob) */}
      <g transform="translate(0, -152)">
        <path d="M -30 -56 Q -34 -96 0 -98 Q 34 -96 30 -56 Q 34 -36 22 -32 L -22 -32 Q -34 -36 -30 -56 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.4} />
        <path d="M -24 -76 L 24 -76 L 23 -34 Q 0 -18 -23 -34 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.4} />
        {/* Wary slanted brows & eyes */}
        <line x1={-17} y1={-60} x2={-5} y2={-57} stroke={INK_DARK} strokeWidth={2.8} />
        <line x1={5} y1={-57} x2={17} y2={-60} stroke={INK_DARK} strokeWidth={2.8} />
        <circle cx={-11} cy={-51} r={2.3} fill={INK_DARK} />
        <circle cx={11} cy={-51} r={2.3} fill={INK_DARK} />
        {mouth > 1 ? (
          <ellipse cx={0} cy={-34} rx={6.5} ry={mouth * 0.6} fill="#3A2328" stroke={INK_PRIMARY} strokeWidth={1.8} />
        ) : (
          <path d="M -8 -34 Q 0 -37 8 -33" fill="none" stroke={INK_PRIMARY} strokeWidth={2.2} />
        )}
      </g>

      {/* Waving Dismissive Arm */}
      <g transform={`translate(-40, -132) rotate(${waveAngle})`}>
        <path d="M -9 0 L -11 64 L 9 64 L 11 0 Z" fill="#A69573" stroke={INK_PRIMARY} strokeWidth={2.4} />
        <ellipse cx={0} cy={70} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
      </g>

      {/* Woven Market Basket + Scallions */}
      <g transform="translate(46, -54)">
        <path d="M -22 0 Q 0 -34 22 0" fill="none" stroke={INK_PRIMARY} strokeWidth={3} />
        <path d="M -26 0 L 26 0 L 20 36 L -20 36 Z" fill="#C8B078" stroke={INK_PRIMARY} strokeWidth={2.4} />
        <line x1={-22} y1={12} x2={22} y2={12} stroke={INK_PRIMARY} strokeWidth={1.4} />
        <line x1={-20} y1={24} x2={20} y2={24} stroke={INK_PRIMARY} strokeWidth={1.4} />
        {/* Green scallions */}
        <path d="M -12 0 L -18 -24 M -4 0 L -6 -26 M 6 0 L 12 -22" stroke="#4D6B4A" strokeWidth={3.2} />
      </g>
    </g>
  );
};

/**
 * 1987 Two Young Women walking briskly away
 */
export const YoungWomen1987Puppet: React.FC<{
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  speaking?: boolean;
}> = ({ t, x = 0, y = 0, scale = 1, speaking = false }) => {
  const step = Math.sin(t * 7.5) * 3.5;
  return (
    <g transform={`translate(${x}, ${y + step}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      {/* Companion slightly behind */}
      <g transform="translate(56, -8) scale(0.92)" opacity={0.9}>
        <path d="M -30 -138 L 30 -138 L 38 0 L -38 0 Z" fill="#C9C3B4" stroke={INK_PRIMARY} strokeWidth={2.4} />
        <circle cx={0} cy={-172} r={24} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.4} />
        <path d="M -25 -174 Q 0 -204 25 -174 L 22 -156 Q 0 -174 -22 -156 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
      </g>
      {/* Front Young Woman looking back warily */}
      <g>
        <path d="M -34 -134 Q -34 -146 -18 -148 L 18 -148 Q 34 -146 34 -134 L 42 0 L -42 0 Z" fill="#EDE6D6" stroke={INK_PRIMARY} strokeWidth={2.6} />
        <path d="M -34 -134 Q -34 -146 -18 -148 L -6 -148 L -12 0 L -42 0 Z" fill="#D5CCB8" opacity={0.55} />
        <path d="M -9 -144 L -8 -172 L 8 -172 L 9 -144 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />
        {/* Head */}
        <g transform="translate(-2, -148)">
          <path d="M -24 -76 Q 0 -92 24 -76 L 22 -30 Q 0 -16 -22 -30 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.4} />
          <path d="M -26 -62 Q -22 -96 4 -94 Q 28 -90 26 -54 L 28 -26 L 18 -26 L 18 -64 Q 0 -76 -22 -64 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
          <circle cx={-10} cy={-50} r={2.2} fill={INK_DARK} />
          <circle cx={8} cy={-50} r={2.2} fill={INK_DARK} />
          {speaking ? (
            <ellipse cx={-2} cy={-32} rx={5.5} ry={3.5 + Math.abs(Math.sin(t * 11)) * 2.5} fill="#3A2328" stroke={INK_PRIMARY} strokeWidth={1.8} />
          ) : (
            <line x1={-6} y1={-32} x2={4} y2={-32} stroke={INK_PRIMARY} strokeWidth={2} />
          )}
        </g>
      </g>
    </g>
  );
};
