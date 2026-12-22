import React from "react";
import { solveArmPose, AKUN_IK_TARGETS, SolvedArm } from "../engine/rig/VectorRig";
import { ComicMouth, MouthMood } from "../engine/rig/LipSync";
import { evalOrganicMotion } from "../engine/rig/OrganicMotion";
import { sampleMocapClip } from "../engine/rig/MocapSampler";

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
  const org = evalOrganicMotion(t, speaking, 1);
  const mocapClip =
    pose === "talk_urgent"
      ? "talk_expressive"
      : pose === "confident_offer"
        ? "offer_gift"
        : pose === "slump_chair"
          ? "bow_respect"
          : speaking
            ? "talk_expressive"
            : "idle_breathe";
  const mc = sampleMocapClip(mocapClip, t);

  const breathe = org.bodyY * 0.5 + mc.bodyY * 0.35;
  const headNod =
    pose === "talk_urgent"
      ? mc.headA * 0.55 + org.headTiltDeg * 0.6
      : pose === "slump_chair"
        ? 6.5 + mc.headA * 0.25 + org.headTiltDeg * 0.4
        : pose === "rub_forehead"
          ? 5.5 + org.headTiltDeg * 0.6
          : mc.headA * 0.4 + org.headTiltDeg * 0.5;

  const blink = org.blinkScaleY;
  const mouthMood: MouthMood =
    pose === "confident_offer"
      ? "smile"
      : pose === "awkward_freeze" || pose === "slump_chair" || pose === "rub_forehead"
        ? "worried"
        : "neutral";

  const baseTorsoTilt = pose === "slump_chair" ? -3 : pose === "confident_offer" ? 2 : 0;
  const torsoTilt = baseTorsoTilt + mc.torsoA * 0.25 + org.torsoLeanDeg * 0.5;

  // Pillar 1: Real BVH Mocap Curves + Mirror-Safe Semantic Arm Solver + 2-Bone IK
  let leftArm: SolvedArm;
  let rightArm: SolvedArm;

  if (pose === "confident_offer") {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 14 + Math.abs(mc.lShA) * 0.25, inwardElbowDeg: 16 + Math.abs(mc.lElA) * 0.2 });
    rightArm = solveArmPose("right", { ikTarget: { x: AKUN_IK_TARGETS.OFFER_PLAN_RIGHT.x + mc.rShA * 0.2, y: AKUN_IK_TARGETS.OFFER_PLAN_RIGHT.y + mc.bodyY * 0.8 } });
  } else if (pose === "phone_hold") {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 14 + Math.abs(mc.lShA) * 0.2, inwardElbowDeg: 20 });
    rightArm = solveArmPose("right", { ikTarget: { x: AKUN_IK_TARGETS.RIGHT_EAR_PHONE.x, y: AKUN_IK_TARGETS.RIGHT_EAR_PHONE.y + org.headY * 0.8 } });
  } else if (pose === "talk_urgent") {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 22 + Math.abs(mc.lShA) * 0.45, inwardElbowDeg: 32 + Math.abs(mc.lElA) * 0.4 });
    rightArm = solveArmPose("right", { outwardShoulderDeg: 34 + Math.abs(mc.rShA) * 0.55, inwardElbowDeg: 40 + Math.abs(mc.rElA) * 0.45 });
  } else if (pose === "awkward_freeze") {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 10 + Math.abs(mc.lShA) * 0.15, inwardElbowDeg: 8 });
    rightArm = solveArmPose("right", { outwardShoulderDeg: 10 + Math.abs(mc.rShA) * 0.15, inwardElbowDeg: 8 });
  } else if (pose === "rub_forehead") {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 14 + Math.abs(mc.lShA) * 0.15, inwardElbowDeg: 24 });
    rightArm = solveArmPose("right", { ikTarget: { x: AKUN_IK_TARGETS.FOREHEAD_RUB.x + org.armLagRight * 0.9, y: AKUN_IK_TARGETS.FOREHEAD_RUB.y + org.headY } });
  } else if (pose === "slump_chair") {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 18 + Math.abs(mc.lShA) * 0.1, inwardElbowDeg: 16 });
    rightArm = solveArmPose("right", { outwardShoulderDeg: 18 + Math.abs(mc.rShA) * 0.1, inwardElbowDeg: 16 });
  } else {
    leftArm = solveArmPose("left", { outwardShoulderDeg: 12 + Math.abs(mc.lShA) * 0.25, inwardElbowDeg: 14 + Math.abs(mc.lElA) * 0.2 });
    rightArm = solveArmPose("right", { outwardShoulderDeg: 12 + Math.abs(mc.rShA) * 0.25, inwardElbowDeg: 14 + Math.abs(mc.rElA) * 0.2 });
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
      transform={`translate(${x + org.bodyX}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}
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

      {/* Hierarchical Upper-Body Frame: torso tilt carries arms, neck, and head together! */}
      <g transform={`rotate(${torsoTilt}, 0, -24)`}>
      {/* LAYER 1 (BEHIND TORSO): Back/Left Arm */}
      <g transform={`translate(${leftArm.shoulderPos.x}, ${leftArm.shoulderPos.y}) rotate(${leftArm.upperSvgDeg})`}>
        <circle cx={0} cy={0} r={12} fill={jacketShade} stroke={INK_PRIMARY} strokeWidth={2.4} />
        <path
          d={`M -11 0 L -12 ${leftArm.upperLen} L 11 ${leftArm.upperLen} L 12 0 Z`}
          fill={jacketShade}
          stroke={INK_PRIMARY}
          strokeWidth={2.5}
        />
        <g transform={`translate(0, ${leftArm.upperLen}) rotate(${leftArm.lowerSvgDeg})`}>
          <circle cx={0} cy={0} r={10.5} fill={jacketShade} stroke={INK_PRIMARY} strokeWidth={2.2} />
          <path
            d={`M -10 0 L -9 ${leftArm.lowerLen} L 9 ${leftArm.lowerLen} L 10 0 Z`}
            fill={jacketShade}
            stroke={INK_PRIMARY}
            strokeWidth={2.4}
          />
          <ellipse cx={0} cy={leftArm.lowerLen + 6} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
        </g>
      </g>

      {/* LAYER 1B (BEHIND TORSO): Right Upper Arm (keeps jacket/shirt shoulder silhouette 100% clean!) */}
      <g transform={`translate(${rightArm.shoulderPos.x}, ${rightArm.shoulderPos.y}) rotate(${rightArm.upperSvgDeg})`}>
        <circle cx={0} cy={0} r={12} fill={jacketFill} stroke={INK_PRIMARY} strokeWidth={2.4} />
        <path
          d={`M -11 0 L -10 ${rightArm.upperLen} L 12 ${rightArm.upperLen} L 12 0 Z`}
          fill={jacketFill}
          stroke={INK_PRIMARY}
          strokeWidth={2.5}
        />
        {/* If arm is resting at side, forearm also stays behind torso edge */}
        {(pose === "calm" || pose === "awkward_freeze" || pose === "slump_chair") && (
          <g transform={`translate(1, ${rightArm.upperLen}) rotate(${rightArm.lowerSvgDeg})`}>
            <circle cx={0} cy={0} r={10.5} fill={jacketFill} stroke={INK_PRIMARY} strokeWidth={2.2} />
            <path
              d={`M -10 0 L -9 ${rightArm.lowerLen} L 9 ${rightArm.lowerLen} L 10 0 Z`}
              fill={jacketFill}
              stroke={INK_PRIMARY}
              strokeWidth={2.4}
            />
            <ellipse cx={0} cy={rightArm.lowerLen + 6} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
          </g>
        )}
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

      {/* Neck & Locked Square-Lean Head with delayed follow-through & expressive brow lift */}
      <g transform={`translate(0, ${-172 + org.headY}) rotate(${headNod})`}>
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

        {/* Eyebrows with subtle speech lift */}
        <path
          d={`M -23 ${-68 + browTilt * 0.4 + org.browLift} L -7 ${-70 - browTilt * 0.5 + org.browLift}`}
          stroke={INK_DARK}
          strokeWidth={3.2}
          fill="none"
        />
        <path
          d={`M 7 ${-70 - browTilt * 0.5 + org.browLift} L 23 ${-68 + browTilt * 0.4 + org.browLift}`}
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

        {/* Mouth — 5-Viseme Comic Lip-Sync */}
        <ComicMouth x={0} y={-29} t={t} speaking={speaking} mood={mouthMood} inkColor={INK_PRIMARY} seed={1} />
      </g>

      {/* LAYER 3 (IN FRONT OF TORSO & HEAD): Active Right Forearm + Hand + Props */}
      {!(pose === "calm" || pose === "awkward_freeze" || pose === "slump_chair") && (
      <g transform={`translate(${rightArm.shoulderPos.x}, ${rightArm.shoulderPos.y}) rotate(${rightArm.upperSvgDeg})`}>
        <g transform={`translate(1, ${rightArm.upperLen}) rotate(${rightArm.lowerSvgDeg})`}>
          <circle cx={0} cy={0} r={10.5} fill={jacketFill} stroke={INK_PRIMARY} strokeWidth={2.2} />
          <path
            d={`M -10 0 L -9 ${rightArm.lowerLen} L 9 ${rightArm.lowerLen} L 10 0 Z`}
            fill={jacketFill}
            stroke={INK_PRIMARY}
            strokeWidth={2.4}
          />
          {/* Prop: 2009 Black Landline Receiver — drawn BEFORE curled gripping fingers so hand visibly holds handle */}
          {pose === "phone_hold" && (
            <g transform={`translate(-5, ${rightArm.lowerLen + 2}) rotate(${-(rightArm.upperSvgDeg + rightArm.lowerSvgDeg) + 24})`}>
              {/* Coiled black phone cord hanging from bottom mouthpiece */}
              <path
                d="M -6 26 Q -14 34 -4 42 Q -14 50 -4 58 Q -12 66 -2 74"
                fill="none"
                stroke={INK_DARK}
                strokeWidth={2.4}
              />
              {/* Curved handset: top earpiece at ear, bottom mouthpiece angled toward mouth */}
              <path
                d="M 5 -30 Q 15 0 5 30 L -11 26 L -9 14 L 1 11 L 1 -11 L -9 -14 L -11 -26 Z"
                fill={INK_DARK}
                stroke={INK_PRIMARY}
                strokeWidth={2.2}
              />
              {/* Hand & curled fingers wrapping OVER the outside of the handset handle */}
              <ellipse cx={6} cy={2} rx={9} ry={11} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.1} />
              <line x1={1} y1={-3} x2={11} y2={-2} stroke={INK_PRIMARY} strokeWidth={1.6} />
              <line x1={1} y1={2} x2={12} y2={3} stroke={INK_PRIMARY} strokeWidth={1.6} />
              <line x1={2} y1={7} x2={10} y2={8} stroke={INK_PRIMARY} strokeWidth={1.6} />
            </g>
          )}

          {pose !== "phone_hold" && (
            <ellipse cx={0} cy={rightArm.lowerLen + 6} rx={11} ry={9} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.2} />
          )}

          {/* Prop: 1987 Handwritten Plan */}
          {era === "1987" && pose === "confident_offer" && (
            <g transform={`translate(10, ${rightArm.lowerLen - 4}) rotate(12)`}>
              <rect x={-16} y={-24} width={36} height={46} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2.2} />
              <line x1={-10} y1={-12} x2={12} y2={-12} stroke={INK_PRIMARY} strokeWidth={1.8} />
              <line x1={-10} y1={-3} x2={14} y2={-3} stroke={INK_PRIMARY} strokeWidth={1.4} opacity={0.7} />
              <line x1={-10} y1={6} x2={10} y2={6} stroke={INK_PRIMARY} strokeWidth={1.4} opacity={0.7} />
            </g>
          )}
        </g>
      </g>
      )}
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
  const org = evalOrganicMotion(t, speaking, 2);
  const mc = sampleMocapClip("gasp_recoil", t);
  return (
    <g transform={`translate(${x + org.bodyX}, ${y + org.bodyY * 0.6 + mc.bodyY * 0.4}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${org.torsoLeanDeg * 0.5 + mc.torsoA * 0.25}, 0, -24)`}>
      {/* Blazer Torso with rounded shoulders & neck */}
      <path d="M -42 -140 Q -44 -152 -24 -154 L 24 -154 Q 44 -152 42 -140 L 48 0 L -48 0 Z" fill="#32435C" stroke={INK_PRIMARY} strokeWidth={2.6} />
      <polygon points="-16,-154 0,-114 16,-154" fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />
      <path d="M -11 -150 L -10 -174 L 10 -174 L 11 -150 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />

      {/* Head */}
      <g transform={`translate(-2, ${-154 + org.headY}) rotate(${org.headTiltDeg})`}>
        <circle cx={18} cy={-78} r={14} fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
        <path d="M -26 -80 Q 0 -92 26 -80 L 24 -32 Q 0 -14 -24 -32 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.6} />
        <path d="M -28 -64 Q -24 -94 4 -92 Q 26 -90 28 -60 Q 12 -78 -20 -72 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
        {/* Glasses + Panicked eyes */}
        <rect x={-19} y={-58} width={14} height={9} rx={2} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <rect x={3} y={-58} width={14} height={9} rx={2} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <line x1={-5} y1={-54} x2={3} y2={-54} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <circle cx={-13} cy={-53} r={2.1} fill={INK_DARK} />
        <circle cx={9} cy={-53} r={2.1} fill={INK_DARK} />
        {/* 5-Viseme Lip-Sync */}
        <ComicMouth x={-2} y={-30} t={t} speaking={speaking} mood="shock" inkColor={INK_PRIMARY} scale={0.9} seed={2} />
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
  const org = evalOrganicMotion(t, speaking, 3);
  const mc = sampleMocapClip(waving ? "wave_greet" : "idle_breathe", t);
  const waveAngle = waving ? 38 + Math.abs(mc.lShA) * 0.65 : 12 + Math.abs(mc.lShA) * 0.2;
  return (
    <g transform={`translate(${x + org.bodyX}, ${y + org.bodyY}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${org.torsoLeanDeg}, 0, -24)`}>
      {/* 1987 Patterned Blouse with rounded shoulders & proper neck */}
      <path d="M -44 -138 Q -44 -150 -24 -152 L 24 -152 Q 44 -150 44 -138 L 52 0 L -52 0 Z" fill="#A69573" stroke={INK_PRIMARY} strokeWidth={2.6} />
      <path d="M -44 -138 Q -44 -150 -24 -152 L 0 -152 L -6 0 L -52 0 Z" fill="#8B7B5C" opacity={0.45} />
      <path d="M -18 -152 L 0 -132 L 18 -152" fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />
      <path d="M -11 -148 L -10 -176 L 10 -176 L 11 -148 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />

      {/* Head (short wavy 80s bob) */}
      <g transform={`translate(0, ${-152 + org.headY}) rotate(${org.headTiltDeg})`}>
        <path d="M -30 -56 Q -34 -96 0 -98 Q 34 -96 30 -56 Q 34 -36 22 -32 L -22 -32 Q -34 -36 -30 -56 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.4} />
        <path d="M -24 -76 L 24 -76 L 23 -34 Q 0 -18 -23 -34 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.4} />
        {/* Wary slanted brows & eyes */}
        <line x1={-17} y1={-60} x2={-5} y2={-57} stroke={INK_DARK} strokeWidth={2.8} />
        <line x1={5} y1={-57} x2={17} y2={-60} stroke={INK_DARK} strokeWidth={2.8} />
        <circle cx={-11} cy={-51} r={2.3} fill={INK_DARK} />
        <circle cx={11} cy={-51} r={2.3} fill={INK_DARK} />
        <ComicMouth x={0} y={-34} t={t} speaking={speaking} mood="worried" inkColor={INK_PRIMARY} scale={0.9} seed={3} />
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
      {/* Companion slightly behind — strict BackHair -> Face -> Forehead Bangs z-order */}
      <g transform="translate(56, -8) scale(0.92)" opacity={0.94}>
        <path d="M -30 -130 Q -30 -142 -16 -144 L 16 -144 Q 30 -142 30 -130 L 38 0 L -38 0 Z" fill="#C9C3B4" stroke={INK_PRIMARY} strokeWidth={2.4} />
        <path d="M -8 -140 L -7 -166 L 7 -166 L 8 -140 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2} />
        {/* Back hair drawn BEHIND face */}
        <path d="M -27 -172 Q -28 -206 0 -206 Q 28 -206 27 -172 L 26 -146 L -26 -146 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
        <circle cx={0} cy={-172} r={23} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.4} />
        {/* Eyes & mouth */}
        <circle cx={-8} cy={-172} r={2.1} fill={INK_DARK} />
        <circle cx={8} cy={-172} r={2.1} fill={INK_DARK} />
        <line x1={-5} y1={-158} x2={5} y2={-158} stroke={INK_PRIMARY} strokeWidth={2} />
        {/* Forehead bangs strictly above eye line (y <= -180) */}
        <path d="M -24 -180 Q 0 -206 24 -180 Q 10 -189 -10 -189 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2} />
      </g>
      {/* Front Young Woman looking back warily — strict BackHair -> Face -> Forehead Bangs z-order */}
      <g>
        <path d="M -34 -134 Q -34 -146 -18 -148 L 18 -148 Q 34 -146 34 -134 L 42 0 L -42 0 Z" fill="#EDE6D6" stroke={INK_PRIMARY} strokeWidth={2.6} />
        <path d="M -34 -134 Q -34 -146 -18 -148 L -6 -148 L -12 0 L -42 0 Z" fill="#D5CCB8" opacity={0.55} />
        <path d="M -9 -144 L -8 -172 L 8 -172 L 9 -144 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={2.2} />
        {/* Head */}
        <g transform="translate(-2, -148)">
          {/* Back hair drawn BEHIND face */}
          <path d="M -27 -62 Q -28 -96 0 -96 Q 28 -96 27 -62 L 28 -24 L -26 -24 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2.2} />
          <path d="M -24 -76 Q 0 -92 24 -76 L 22 -30 Q 0 -14 -22 -30 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={2.4} />
          <circle cx={-10} cy={-50} r={2.2} fill={INK_DARK} />
          <circle cx={8} cy={-50} r={2.2} fill={INK_DARK} />
          <ComicMouth x={-2} y={-32} t={t} speaking={speaking} mood="neutral" inkColor={INK_PRIMARY} scale={0.85} seed={4} />
          {/* Forehead bangs strictly above eye line */}
          <path d="M -25 -64 Q -20 -94 4 -94 Q 26 -90 25 -62 Q 8 -76 -22 -64 Z" fill={INK_DARK} stroke={INK_PRIMARY} strokeWidth={2} />
        </g>
      </g>
    </g>
  );
};
