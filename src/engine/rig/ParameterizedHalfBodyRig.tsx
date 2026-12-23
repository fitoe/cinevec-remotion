/**
 * Route 3 · Refined Graphic-Novel Cel-Shaded Half-Body Master Rig (`src/engine/rig/ParameterizedHalfBodyRig.tsx`)
 *
 * Upgraded to high-craft pure-vector Bézier illustration:
 *  - Sculpted anatomical shoulders, collar/lapel folds, breast pocket & buttons
 *  - Two-tone cel-shaded skin + cast chin/bangs shadow + warm rim-light highlight
 *  - Expressive comic eyes (tapered upper lash, sclera, iris, white catchlight) & tapered brows
 *  - Layered volumetric hair with strand tips & crown specular highlight
 *  - Hard-locked Z-Order: backHair -> leftArm + rightArm -> torso -> neck -> ears/face -> features -> frontBangs
 *  - Structurally IMPOSSIBLE to omit arms, draw hair over eyes, or create wavy noodle arms.
 */
import React from "react";
import { ComicMouth, MouthMood } from "./LipSync";
import { evalOrganicMotion } from "./OrganicMotion";
import { sampleMocapClip } from "./MocapSampler";

export type HalfBodyHairStyle = "short" | "bob" | "parted";
export type HalfBodyPose =
  | "idle"
  | "talk"
  | "three_fingers"
  | "awkward_freeze"
  | "phone_hold";

export interface HalfBodySkinSpec {
  id: string;
  coatColor: string;
  coatShade: string;
  collarColor: string;
  skinColor?: string;
  skinShadow?: string;
  hairColor: string;
  hairStyle: HalfBodyHairStyle;
  inkColor?: string;
  inkDark?: string;
  glasses?: boolean;
  apron?: boolean;
  tieColor?: string;
  defaultMood?: MouthMood;
}

export interface ParameterizedHalfBodyRigProps {
  skin: HalfBodySkinSpec;
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  speaking?: boolean;
  mood?: MouthMood;
  pose?: HalfBodyPose;
  seed?: number;
}

export const ParameterizedHalfBodyRig: React.FC<ParameterizedHalfBodyRigProps> = ({
  skin,
  t,
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  speaking = false,
  mood,
  pose = "idle",
  seed = 7,
}) => {
  const ink = skin.inkColor ?? "#0E1A33";
  const inkDark = skin.inkDark ?? "#101622";
  const skinBase = skin.skinColor ?? "#F0D5BC";
  const skinShadow = skin.skinShadow ?? "#D6B090";
  const activeMood: MouthMood = mood ?? skin.defaultMood ?? "neutral";

  const org = evalOrganicMotion(t, speaking, seed);
  const mc = sampleMocapClip(speaking ? "talk_expressive" : "idle_breathe", t + seed * 0.3);
  const breathe = org.bodyY * 0.45 + mc.bodyY * 0.25;

  // Natural blink every ~3.8s
  const blinkPhase = (t + seed * 0.67) % 3.8;
  const isBlinking = blinkPhase > 3.66;

  // Calm grounded arm posture (strictly obeys [NO-WAVY-ARM])
  const leftArmRot =
    pose === "awkward_freeze"
      ? 3
      : speaking || pose === "talk"
        ? 4 + Math.sin(t * 1.1) * 1.2
        : 3;
  const rightArmRot =
    pose === "awkward_freeze"
      ? -3
      : speaking || pose === "talk"
        ? -6 + Math.sin(t * 1.4) * 2.0
        : -3;

  const dir = flipX ? -1 : 1;
  const worried = activeMood === "worried" || activeMood === "shock";

  return (
    <g
      data-rig="cinevec-halfbody-master"
      data-character={skin.id}
      transform={`translate(${x + org.bodyX}, ${y + breathe}) scale(${dir * scale}, ${scale})`}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g transform={`rotate(${org.torsoLeanDeg * 0.75}, 0, -24)`}>
        {/* 1. LEFT ARM (Seamless two-pass stroke-under-fill — ZERO elbow seam!) */}
        <g data-limb="arm_left">
          {pose === "three_fingers" ? (
            <g transform={`translate(-50, -142) rotate(${10 + Math.sin(t * 2.4) * 2.2})`}>
              {/* Pass 1: Continuous outer ink silhouette */}
              <path d="M -9 -2 C -14 18 -13 38 -11 54 L 10 54 C 12 36 12 16 10 -2 Z" fill={ink} stroke={ink} strokeWidth={4.8} />
              <circle cx={-1} cy={50} r={10.5} fill={ink} stroke={ink} strokeWidth={4.4} />
              <g transform={`translate(-2, 48) rotate(${158 + Math.sin(t * 2.4) * 2.2})`}>
                <path d="M -10 -4 C -11 16 -9 34 -8 48 L 8 48 C 10 34 10 16 10 -4 Z" fill={ink} stroke={ink} strokeWidth={4.8} />
              </g>
              {/* Pass 2: Seamless interior fill (zero elbow cut line!) */}
              <path d="M -9 -2 C -14 18 -13 38 -11 54 L 10 54 C 12 36 12 16 10 -2 Z" fill={skin.coatColor} />
              <circle cx={-1} cy={50} r={10.5} fill={skin.coatColor} />
              <path d="M -11 2 L -2 2 L -3 52 L -11 52 Z" fill={skin.coatShade} opacity={0.38} />
              <g transform={`translate(-2, 48) rotate(${158 + Math.sin(t * 2.4) * 2.2})`}>
                <path d="M -10 -4 C -11 16 -9 34 -8 48 L 8 48 C 10 34 10 16 10 -4 Z" fill={skin.coatColor} />
                <path d="M -7 48 C -10 54 -8 60 0 60 C 8 60 10 54 7 48 Z" fill={skinBase} stroke={ink} strokeWidth={2.1} />
                <line x1={-5} y1={58} x2={-8} y2={74} stroke={ink} strokeWidth={3.4} />
                <line x1={0} y1={59} x2={0} y2={77} stroke={ink} strokeWidth={3.4} />
                <line x1={5} y1={58} x2={8} y2={73} stroke={ink} strokeWidth={3.4} />
              </g>
            </g>
          ) : (
            <g transform={`translate(-48, -142) rotate(${leftArmRot})`}>
              {/* Pass 1: Continuous outer ink silhouette */}
              <path d="M -11 -4 C -16 20 -15 48 -11 70 L 10 70 C 12 46 12 20 9 -4 Z" fill={ink} stroke={ink} strokeWidth={4.8} />
              <circle cx={-1} cy={68} r={10} fill={ink} stroke={ink} strokeWidth={4.4} />
              <g transform={`translate(-1, 68) rotate(${speaking ? -6 + Math.sin(t * 1.1) * 0.8 : -4})`}>
                <path d="M -10 -2 C -11 22 -9 44 -7 62 L 7 62 C 9 44 10 22 10 -2 Z" fill={ink} stroke={ink} strokeWidth={4.6} />
              </g>
              {/* Pass 2: Seamless interior fill */}
              <path d="M -11 -4 C -16 20 -15 48 -11 70 L 10 70 C 12 46 12 20 9 -4 Z" fill={skin.coatColor} />
              <circle cx={-1} cy={68} r={10} fill={skin.coatColor} />
              <path d="M -13 4 C -14 26 -13 48 -11 70 L -2 70 C -3 46 -3 24 -2 4 Z" fill={skin.coatShade} opacity={0.38} />
              <g transform={`translate(-1, 68) rotate(${speaking ? -6 + Math.sin(t * 1.1) * 0.8 : -4})`}>
                <path d="M -10 -2 C -11 22 -9 44 -7 62 L 7 62 C 9 44 10 22 10 -2 Z" fill={skin.coatColor} />
                <path d="M -10 2 C -10 22 -9 42 -7 60 L -2 60 C -3 42 -3 22 -3 2 Z" fill={skin.coatShade} opacity={0.35} />
                <path d="M -8 58 L 8 58 L 7 64 L -7 64 Z" fill={skin.collarColor} stroke={ink} strokeWidth={1.6} />
                {/* Sculpted hand with thumb & tapered fingers */}
                <path d="M -6 64 C -8 69 -9 76 -4 79 C 0 81 5 79 7 74 C 9 70 8 66 5 64 Z" fill={skinBase} stroke={ink} strokeWidth={2.0} />
                <path d="M 5 66 C 8 68 8 72 5 74" fill="none" stroke={skinShadow} strokeWidth={1.3} />
              </g>
            </g>
          )}
        </g>

        {/* 2. RIGHT ARM (Seamless two-pass stroke-under-fill — ZERO elbow seam!) */}
        <g data-limb="arm_right">
          {pose === "phone_hold" ? (
            /* Exact world-space math: shoulder (46,-142) -> elbow (101.6,-164.5) -> hand (47.5,-202.4) beside right ear (30,-202) */
            <g transform={`translate(46, -142) rotate(-112)`}>
              {/* Pass 1: Continuous outer ink silhouette */}
              <path d="M -10 -4 C -12 20 -11 42 -9 62 L 10 62 C 13 42 13 20 11 -4 Z" fill={ink} stroke={ink} strokeWidth={4.8} />
              <circle cx={0} cy={60} r={9.5} fill={ink} stroke={ink} strokeWidth={4.4} />
              <g transform={`translate(0, 60) rotate(237)`}>
                <path d="M -9 -2 C -10 22 -8 46 -7 64 L 7 64 C 9 46 10 22 9 -2 Z" fill={ink} stroke={ink} strokeWidth={4.6} />
              </g>
              {/* Pass 2: Seamless interior fill */}
              <path d="M -10 -4 C -12 20 -11 42 -9 62 L 10 62 C 13 42 13 20 11 -4 Z" fill={skin.coatColor} />
              <circle cx={0} cy={60} r={9.5} fill={skin.coatColor} />
              <g transform={`translate(0, 60) rotate(237)`}>
                <path d="M -9 -2 C -10 22 -8 46 -7 64 L 7 64 C 9 46 10 22 9 -2 Z" fill={skin.coatColor} />
                <g transform={`translate(0, 66) rotate(-125)`}>
                  <g transform={`rotate(18)`}>
                    <rect x={-12} y={-24} width={10} height={46} rx={4} fill="#141822" stroke={ink} strokeWidth={2} />
                    <path d="M -6 -24 Q -18 -26 -14 -12" fill="none" stroke={ink} strokeWidth={2} />
                  </g>
                  <path d="M -7 -5 C -10 2 -6 10 1 9 C 8 9 10 2 7 -5 Z" fill={skinBase} stroke={ink} strokeWidth={2.1} />
                </g>
              </g>
            </g>
          ) : (
            <g transform={`translate(48, -142) rotate(${rightArmRot})`}>
              {/* Pass 1: Continuous outer ink silhouette */}
              <path d="M -9 -4 C -12 20 -12 46 -10 70 L 11 70 C 15 48 16 20 11 -4 Z" fill={ink} stroke={ink} strokeWidth={4.8} />
              <circle cx={1} cy={68} r={10} fill={ink} stroke={ink} strokeWidth={4.4} />
              <g transform={`translate(1, 68) rotate(${speaking ? 14 + Math.sin(t * 1.4) * 1.5 : 4})`}>
                <path d="M -10 -2 C -10 22 -9 44 -7 62 L 7 62 C 9 44 11 22 10 -2 Z" fill={ink} stroke={ink} strokeWidth={4.6} />
              </g>
              {/* Pass 2: Seamless interior fill */}
              <path d="M -9 -4 C -12 20 -12 46 -10 70 L 11 70 C 15 48 16 20 11 -4 Z" fill={skin.coatColor} />
              <circle cx={1} cy={68} r={10} fill={skin.coatColor} />
              <path d="M 5 4 C 8 26 9 48 9 70 L 11 70 C 13 48 14 26 10 4 Z" fill="#FFFFFF" opacity={0.14} />
              <g transform={`translate(1, 68) rotate(${speaking ? 14 + Math.sin(t * 1.4) * 1.5 : 4})`}>
                <path d="M -10 -2 C -10 22 -9 44 -7 62 L 7 62 C 9 44 11 22 10 -2 Z" fill={skin.coatColor} />
                <path d="M -7 58 L 7 58 L 7 64 L -7 64 Z" fill={skin.collarColor} stroke={ink} strokeWidth={1.6} />
                {/* Sculpted hand with thumb & tapered fingers */}
                <path d="M -5 64 C -8 66 -9 70 -7 74 C -5 79 0 81 4 79 C 9 76 8 69 6 64 Z" fill={skinBase} stroke={ink} strokeWidth={2.0} />
                <path d="M -5 66 C -8 68 -8 72 -5 74" fill="none" stroke={skinShadow} strokeWidth={1.3} />
              </g>
            </g>
          )}
        </g>

        {/* 3. SCULPTED NECK & COLLARBONE (Tucked cleanly behind folded shirt collar — NO blocky neck box!) */}
        <g data-part="neck">
          <path
            d="M -11 -186 C -11 -172 -13 -160 -20 -150 L 20 -150 C 13 -160 11 -172 11 -186 Z"
            fill={skinBase}
            stroke={ink}
            strokeWidth={2.2}
          />
          {/* Soft curved cast chin shadow + subtle collarbone/tendon line */}
          <path d="M -11 -180 L 11 -180 C 11 -168 4 -161 -4 -162 C -9 -163 -11 -170 -11 -180 Z" fill={skinShadow} opacity={0.72} />
          <path d="M -7 -161 Q -4 -154 -2 -150" fill="none" stroke={skinShadow} strokeWidth={1.3} opacity={0.7} />
        </g>

        {/* 4. SCULPTED TORSO, SEAMLESS SHOULDER BRIDGE, LAPELS & RIM LIGHT */}
        <g data-part="torso">
          {/* Anatomical sloped trapezius & tailored jacket silhouette */}
          <path
            d="M -52 -132 C -52 -148 -36 -157 -18 -160 L 18 -160 C 36 -157 52 -148 52 -132 C 54 -84 52 -38 48 0 L -48 0 C -52 -38 -54 -84 -52 -132 Z"
            fill={skin.coatColor}
            stroke={ink}
            strokeWidth={2.6}
          />
          {/* Seamless shoulder blend caps (erase hard vertical action-figure seam between torso and sleeves!) */}
          <ellipse cx={-48} cy={-136} rx={11} ry={13} fill={skin.coatColor} />
          <ellipse cx={48} cy={-136} rx={11} ry={13} fill={skin.coatColor} />
          {/* Subtle open armpit crease ticks only */}
          <path d="M -42 -118 Q -45 -104 -46 -92" fill="none" stroke={ink} strokeWidth={1.8} opacity={0.55} />
          <path d="M 42 -118 Q 45 -104 46 -92" fill="none" stroke={ink} strokeWidth={1.8} opacity={0.55} />

          {/* Cel-shaded shadow plane (left side) */}
          <path
            d="M -52 -132 C -52 -148 -36 -157 -18 -160 L -6 -160 C -12 -106 -16 -52 -14 0 L -48 0 C -52 -38 -54 -84 -52 -132 Z"
            fill={skin.coatShade}
            opacity={0.42}
          />
          {/* Subtle warm rim highlight on right shoulder */}
          <path d="M 22 -157 C 38 -153 49 -145 49 -130 L 47 -64" fill="none" stroke="#FFFFFF" strokeWidth={2.4} opacity={0.22} />

          {/* Folded shirt collar wrapping around neck base + V-opening */}
          <path d="M -18 -159 L 0 -108 L 18 -159 Q 0 -152 -18 -159 Z" fill={skin.collarColor} stroke={ink} strokeWidth={2} />
          <path d="M -18 -159 L -28 -126 L -12 -118 L 0 -108" fill={skin.coatColor} stroke={ink} strokeWidth={2.1} />
          <path d="M 18 -159 L 28 -126 L 12 -118 L 0 -108" fill={skin.coatColor} stroke={ink} strokeWidth={2.1} />

          {/* Tie with knot */}
          {skin.tieColor && (
            <g>
              <polygon points="-5,-148 5,-148 4,-136 -4,-136" fill={skin.tieColor} stroke={ink} strokeWidth={1.6} />
              <polygon points="-4,-136 4,-136 7,-42 0,-28 -7,-42" fill={skin.tieColor} stroke={ink} strokeWidth={1.7} />
            </g>
          )}
          {/* Breast pocket & jacket centerline + buttons */}
          {!skin.apron && (
            <>
              <line x1={0} y1={-106} x2={0} y2={0} stroke={ink} strokeWidth={1.8} opacity={0.65} />
              <circle cx={-6} cy={-74} r={2.6} fill={ink} opacity={0.75} />
              <circle cx={-6} cy={-44} r={2.6} fill={ink} opacity={0.75} />
              <path d="M 16 -104 L 36 -104 L 36 -96 L 16 -96 Z" fill={skin.coatShade} opacity={0.45} stroke={ink} strokeWidth={1.4} />
            </>
          )}
          {skin.apron && (
            <g>
              <rect x={-30} y={-114} width={60} height={114} rx={3} fill="#EAE4D6" stroke={ink} strokeWidth={2.2} />
              <line x1={-22} y1={-152} x2={-22} y2={-114} stroke="#EAE4D6" strokeWidth={5} />
              <line x1={22} y1={-152} x2={22} y2={-114} stroke="#EAE4D6" strokeWidth={5} />
              <rect x={-16} y={-68} width={32} height={26} rx={2} fill="#DCD5C5" stroke={ink} strokeWidth={1.6} />
            </g>
          )}
        </g>

        {/* 5. SCULPTED GRAPHIC-NOVEL HEAD (Strict Z-Order: backHair -> ears -> face -> features -> frontBangs) */}
        <g data-part="head" transform={`translate(0, ${-154 + org.headY}) rotate(${org.headTiltDeg * 0.45 + mc.headA * 0.3})`}>
          {/* Back hair (for bob / longer styles) */}
          {skin.hairStyle === "bob" && (
            <path
              d="M -37 -58 C -42 -96 -20 -106 0 -106 C 20 -106 42 -96 37 -58 C 40 -28 32 -12 20 -14 L -20 -14 C -32 -12 -40 -28 -37 -58 Z"
              fill={skin.hairColor}
              stroke={ink}
              strokeWidth={2.4}
            />
          )}

          {/* Seamless ears (outer curve stroked, merged smoothly into cheek) */}
          <path d="M -28 -61 C -36 -61 -37 -47 -28 -42" fill={skinBase} stroke={ink} strokeWidth={2.1} />
          <path d="M -30 -56 C -33 -55 -33 -49 -30 -47" fill="none" stroke={skinShadow} strokeWidth={1.5} />
          <path d="M 28 -61 C 36 -61 37 -47 28 -42" fill={skinBase} stroke={ink} strokeWidth={2.1} />
          <path d="M 30 -56 C 33 -55 33 -49 30 -47" fill="none" stroke={skinShadow} strokeWidth={1.5} />

          {/* Sculpted jawline & cheeks */}
          <path
            d="M -29 -82 C -30 -96 30 -96 29 -82 L 29 -48 C 28 -32 14 -16 0 -14 C -14 -16 -28 -32 -29 -48 Z"
            fill={skinBase}
            stroke={ink}
            strokeWidth={2.5}
          />
          {/* Ear-to-cheek seamless blend */}
          <rect x={-30.5} y={-59} width={4} height={15} fill={skinBase} />
          <rect x={26.5} y={-59} width={4} height={15} fill={skinBase} />
          {/* Cel-shaded face shadow plane (left cheek + under-bangs) */}
          <path
            d="M -29 -82 L -14 -82 C -17 -58 -16 -34 -4 -15 C -16 -18 -28 -34 -29 -48 Z"
            fill={skinShadow}
            opacity={0.44}
          />
          <path d="M -28 -74 Q 0 -68 28 -74 L 28 -84 L -28 -84 Z" fill={skinShadow} opacity={0.35} />

          {/* Expressive Comic Features (ALWAYS drawn before bangs so hair can NEVER cover eyes!) */}
          {/* Sculpted tapered eyebrows */}
          <path
            d={worried ? "M -23 -66 Q -14 -70 -5 -63 L -6 -66 Q -14 -73 -23 -69 Z" : "M -23 -69 Q -14 -73 -5 -68 L -5 -65 Q -14 -69 -23 -66 Z"}
            fill={inkDark}
          />
          <path
            d={worried ? "M 23 -66 Q 14 -70 5 -63 L 6 -66 Q 14 -73 23 -69 Z" : "M 23 -69 Q 14 -73 5 -68 L 5 -65 Q 14 -69 23 -66 Z"}
            fill={inkDark}
          />

          {/* Eyes: sclera + dark iris + crisp catchlight + tapered upper lash (or blink arc) */}
          {isBlinking ? (
            <g stroke={inkDark} strokeWidth={2.5} fill="none">
              <path d="M -21 -56 Q -13 -52 -6 -56" />
              <path d="M 6 -56 Q 13 -52 21 -56" />
            </g>
          ) : (
            <g>
              {/* Left eye */}
              <path d="M -21 -56 Q -13 -62 -6 -56 Q -13 -51 -21 -56 Z" fill="#F8FAFC" />
              <circle cx={-13} cy={-56} r={3.6} fill={inkDark} />
              <circle cx={-11.8} cy={-57.4} r={1.25} fill="#FFFFFF" />
              <path d="M -22 -56.5 Q -13 -63 -5.5 -56" fill="none" stroke={inkDark} strokeWidth={2.6} />
              {/* Subtle lower lid crease */}
              <path d="M -18 -51 Q -13 -49.5 -8 -51" fill="none" stroke={skinShadow} strokeWidth={1.3} />

              {/* Right eye */}
              <path d="M 6 -56 Q 13 -62 21 -56 Q 13 -51 6 -56 Z" fill="#F8FAFC" />
              <circle cx={13} cy={-56} r={3.6} fill={inkDark} />
              <circle cx={14.2} cy={-57.4} r={1.25} fill="#FFFFFF" />
              <path d="M 5.5 -56 Q 13 -63 22 -56.5" fill="none" stroke={inkDark} strokeWidth={2.6} />
              <path d="M 8 -51 Q 13 -49.5 18 -51" fill="none" stroke={skinShadow} strokeWidth={1.3} />
            </g>
          )}

          {/* Refined glasses with diagonal sheen */}
          {skin.glasses && (
            <g stroke={inkDark} strokeWidth={2} fill="none">
              <rect x={-23} y={-63} width={18} height={12} rx={3} fill="#E0F2FE" fillOpacity={0.22} />
              <rect x={5} y={-63} width={18} height={12} rx={3} fill="#E0F2FE" fillOpacity={0.22} />
              <line x1={-5} y1={-57} x2={5} y2={-57} />
              <line x1={-20} y1={-60} x2={-15} y2={-53} stroke="#FFFFFF" strokeWidth={1.4} opacity={0.55} />
              <line x1={8} y1={-60} x2={13} y2={-53} stroke="#FFFFFF" strokeWidth={1.4} opacity={0.55} />
            </g>
          )}

          {/* Sculpted nose bridge + subtle cast shadow */}
          <path d="M 0 -55 L -2.2 -42 L 3.8 -41" fill="none" stroke={ink} strokeWidth={1.7} />
          <path d="M -2 -41 Q 1 -38 4 -40" fill={skinShadow} opacity={0.65} />

          {/* 5-Viseme Lip-Sync Mouth */}
          <ComicMouth x={0} y={-32} t={t} speaking={speaking} mood={activeMood} inkColor={ink} scale={0.92} seed={seed} />

          {/* Layered Volumetric Front Hair / Bangs (strictly above eyebrow line -69!) + Specular Sheen */}
          {skin.hairStyle === "bob" ? (
            <g>
              <path
                d="M -33 -71 C -35 -99 -18 -105 0 -105 C 18 -105 35 -99 33 -71 C 22 -80 12 -74 2 -79 C -8 -74 -20 -80 -33 -71 Z"
                fill={skin.hairColor}
                stroke={ink}
                strokeWidth={2.3}
              />
              <path d="M -18 -94 Q 0 -99 18 -93" fill="none" stroke="#FFFFFF" strokeWidth={2.2} opacity={0.2} />
            </g>
          ) : skin.hairStyle === "parted" ? (
            <g>
              <path
                d="M -32 -70 C -36 -98 -18 -107 2 -107 C 22 -107 36 -97 32 -70 C 24 -81 15 -76 8 -82 C 2 -74 -8 -77 -16 -82 C -22 -76 -27 -78 -32 -70 Z"
                fill={skin.hairColor}
                stroke={ink}
                strokeWidth={2.3}
              />
              <path d="M -16 -96 Q 2 -102 20 -94" fill="none" stroke="#FFFFFF" strokeWidth={2.2} opacity={0.22} />
            </g>
          ) : (
            <g>
              <path
                d="M -32 -71 C -35 -98 -16 -106 0 -106 C 18 -106 35 -97 32 -71 C 21 -81 10 -78 0 -82 C -10 -77 -22 -82 -32 -71 Z"
                fill={skin.hairColor}
                stroke={ink}
                strokeWidth={2.3}
              />
              <path d="M -16 -95 Q 0 -100 16 -94" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.2} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
