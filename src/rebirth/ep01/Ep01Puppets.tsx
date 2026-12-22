import React from "react";
import { INK_PRIMARY, INK_DARK, PAPER_LIGHT, SKIN_BASE, SKIN_SHADOW } from "../ComicPuppets";
import { ComicMouth, MouthMood } from "../../engine/rig/LipSync";
import { evalOrganicMotion } from "../../engine/rig/OrganicMotion";
import { sampleMocapClip } from "../../engine/rig/MocapSampler";

/**
 * Shared reusable helper for EP1 supporting characters — built with proper neck, rounded shoulders,
 * and 5-viseme ComicMouth lip-sync.
 */
export const SupportPuppet: React.FC<{
  role: "barber_1987" | "doctor_1987" | "father_1994" | "mother_1994" | "investor_1994" | "bystander_1987";
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  speaking?: boolean;
  mood?: MouthMood;
  seed?: number;
  threeFingers?: boolean;
}> = ({ role, t, x = 0, y = 0, scale = 1, speaking = false, mood = "neutral", seed = 7, threeFingers = false }) => {
  const org = evalOrganicMotion(t, speaking, seed);
  const mc = sampleMocapClip(speaking ? "talk_expressive" : "idle_breathe", t + seed * 0.3);
  const breathe = org.bodyY * 0.5 + mc.bodyY * 0.3;
  const isDoc = role === "doctor_1987";
  const isBarber = role === "barber_1987";
  const isFather = role === "father_1994";
  const isMother = role === "mother_1994";
  const isInv = role === "investor_1994";

  const coat = isDoc
    ? "#EDF2F7"
    : isBarber
      ? "#C8C2B4"
      : isFather
        ? "#6E7F91"
        : isMother
          ? "#8E6F64"
          : isInv
            ? "#2A3447"
            : "#7D7A6E";
  const coatShade = isDoc ? "#CBD5E1" : isInv ? "#1B2230" : "#5B6470";

  return (
    <g transform={`translate(${x + org.bodyX}, ${y + breathe}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${org.torsoLeanDeg}, 0, -24)`}>
      {/* Shoulders & Torso */}
      <path d="M -46 -138 Q -48 -154 -26 -156 L 26 -156 Q 48 -154 46 -138 L 48 0 L -48 0 Z" fill={coat} stroke={INK_PRIMARY} strokeWidth={2.6} />
      <path d="M -46 -138 Q -48 -154 -26 -156 L 0 -156 L -8 0 L -48 0 Z" fill={coatShade} opacity={0.32} />
      <polygon points="-20,-156 0,-120 20,-156" fill={isDoc ? "#475569" : PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />

      {/* Investor holding up 3 fingers ("医生哪找？怎么审批？多少付钱客户？") */}
      {isInv && threeFingers && (
        <g transform={`translate(-56, -124) rotate(${-14 + Math.sin(t * 3) * 3})`}>
          <path d="M -12 52 L -10 0 L 12 0 L 14 52 Z" fill={coat} stroke={INK_PRIMARY} strokeWidth={2.4} />
          <ellipse cx={0} cy={-6} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
          {/* 3 crisp raised fingers */}
          <line x1={-6} y1={-12} x2={-9} y2={-30} stroke={INK_PRIMARY} strokeWidth={3.5} />
          <line x1={0} y1={-14} x2={0} y2={-33} stroke={INK_PRIMARY} strokeWidth={3.5} />
          <line x1={6} y1={-12} x2={9} y2={-29} stroke={INK_PRIMARY} strokeWidth={3.5} />
        </g>
      )}

      {/* Barber apron strap */}
      {isBarber && <rect x={-28} y={-110} width={56} height={110} fill="#E6E1D4" stroke={INK_PRIMARY} strokeWidth={2.2} />}

      {/* Neck */}
      <path d="M -12 -152 L -11 -176 L 11 -176 L 12 -152 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />

      {/* Head */}
      <g transform={`translate(0, ${-152 + org.headY}) rotate(${org.headTiltDeg * 0.5 + mc.headA * 0.35})`}>
        {/* Mother's back bob hair drawn BEHIND face & ears */}
        {isMother && (
          <path
            d="M -35 -56 Q -39 -96 0 -98 Q 39 -96 35 -56 Q 38 -20 24 -18 L -24 -18 Q -38 -20 -35 -56 Z"
            fill="#2A2628"
            stroke={INK_PRIMARY}
            strokeWidth={2.4}
          />
        )}
        <ellipse cx={-30} cy={-50} rx={5.5} ry={9.5} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2} />
        <ellipse cx={30} cy={-50} rx={5.5} ry={9.5} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2} />
        <path d="M -29 -82 L 29 -82 L 29 -42 Q 0 -12 -29 -42 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.6} />

        {/* Hair / Bangs drawn on top of forehead only */}
        {isMother ? (
          <path
            d="M -32 -60 Q -34 -94 0 -96 Q 34 -94 32 -60 Q 18 -78 -2 -76 Q -18 -74 -32 -60 Z"
            fill="#2A2628"
            stroke={INK_PRIMARY}
            strokeWidth={2.2}
          />
        ) : (
          <path
            d="M -32 -60 Q -34 -96 0 -100 Q 34 -96 32 -60 Q 16 -80 -18 -78 Z"
            fill={isDoc || isFather ? "#3E434C" : INK_DARK}
            stroke={INK_PRIMARY}
            strokeWidth={2.2}
          />
        )}

        {/* Doctor Glasses */}
        {isDoc && (
          <g stroke={INK_DARK} strokeWidth={2} fill="none">
            <rect x={-21} y={-62} width={15} height={10} rx={2} fill={PAPER_LIGHT} fillOpacity={0.3} />
            <rect x={6} y={-62} width={15} height={10} rx={2} fill={PAPER_LIGHT} fillOpacity={0.3} />
            <line x1={-6} y1={-57} x2={6} y2={-57} />
          </g>
        )}

        {/* Eyes & Brows */}
        <line x1={-20} y1={-68} x2={-6} y2={isFather ? -64 : -68} stroke={INK_DARK} strokeWidth={2.8} />
        <line x1={6} y1={isFather ? -64 : -68} x2={20} y2={-68} stroke={INK_DARK} strokeWidth={2.8} />
        <circle cx={-13} cy={-56} r={2.4} fill={INK_DARK} />
        <circle cx={13} cy={-56} r={2.4} fill={INK_DARK} />
        <path d="M 0 -56 L -2 -42 L 4 -41" fill="none" stroke={INK_PRIMARY} strokeWidth={1.8} />

        {/* 5-Viseme Lip-Sync */}
        <ComicMouth x={0} y={-36} t={t} speaking={speaking} mood={mood} inkColor={INK_PRIMARY} scale={0.95} seed={seed} />
      </g>
      </g>
    </g>
  );
};
