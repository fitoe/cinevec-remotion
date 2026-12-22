import React from "react";
import { noise2D } from "@remotion/noise";
import mocapLibRaw from "../motions/mocap-2d-library.json";

interface MocapFrame2D {
  bodyY: number;
  torsoA: number;
  headA: number;
  rShA: number;
  rElA: number;
  lShA: number;
  lElA: number;
  lLegA: number;
  lKneeA: number;
  rLegA: number;
  rKneeA: number;
}
interface MocapClip2D {
  fps: number;
  duration: number;
  frames: MocapFrame2D[];
}
const mocapLib = mocapLibRaw as { clips: Record<string, MocapClip2D>; actionMap: Record<string, string> };

const LOOPING_BVH_ACTIONS = new Set(["walk", "idle", "talk"]);

/** Smoothly samples a baked 3D-BVH -> 2D skeletal pose curve at time `t` (loops cyclic clips; clamps one-shot poses!) */
function sampleBvhMocapPose(action: string, t: number): MocapFrame2D | null {
  const clipName = mocapLib.actionMap?.[action] || (mocapLib.clips?.[action] ? action : null);
  if (!clipName) return null;
  const clip = mocapLib.clips[clipName];
  if (!clip || !clip.frames?.length) return null;
  const n = clip.frames.length;
  if (n === 1) return clip.frames[0];
  const isLoop = LOOPING_BVH_ACTIONS.has(action);
  let i0: number, i1: number, frac: number;
  if (isLoop) {
    const fFloat = (((t * clip.fps) % n) + n) % n;
    i0 = Math.floor(fFloat);
    i1 = (i0 + 1) % n;
    frac = fFloat - i0;
  } else {
    // One-shot transition pose (kneel / bow / plead / gasp): smoothly enter pose once and HOLD cleanly!
    const fFloat = Math.max(0, Math.min(n - 1, t * clip.fps));
    i0 = Math.floor(fFloat);
    i1 = Math.min(n - 1, i0 + 1);
    frac = fFloat - i0;
  }
  const a = clip.frames[i0];
  const b = clip.frames[i1];
  const lerp = (x: number, y: number) => x + (y - x) * frac;
  return {
    bodyY: lerp(a.bodyY, b.bodyY),
    torsoA: lerp(a.torsoA, b.torsoA),
    headA: lerp(a.headA, b.headA),
    rShA: lerp(a.rShA, b.rShA),
    rElA: lerp(a.rElA, b.rElA),
    lShA: lerp(a.lShA, b.lShA),
    lElA: lerp(a.lElA, b.lElA),
    lLegA: lerp(a.lLegA, b.lLegA),
    lKneeA: lerp(a.lKneeA, b.lKneeA),
    rLegA: lerp(a.rLegA, b.rLegA),
    rKneeA: lerp(a.rKneeA, b.rKneeA),
  };
}

/** Analytic 2-Bone Inverse Kinematics solver (anatomically bends elbow forward/upward, NEVER hyperextends backward!) */
function solveTwoBoneIK(tx: number, ty: number, l1 = 38, l2 = 34): [number, number] {
  const dist = Math.max(8, Math.min(l1 + l2 - 1, Math.hypot(tx, ty)));
  const cosElbow = Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - dist * dist) / (2 * l1 * l2)));
  // Negative elbowDeg bends forearm naturally forward/upward in right-facing SVG space
  const elbowDeg = -((Math.PI - Math.acos(cosElbow)) * 180) / Math.PI;
  const targetAngle = Math.atan2(tx, ty); // 0 = straight down (+y), +pi/2 = straight forward (+x)
  const cosAlpha = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  // Shoulder opens slightly downward so forearm folds naturally upward to reach (tx, ty)
  const shRad = targetAngle - Math.acos(cosAlpha);
  const shDeg = (-shRad * 180) / Math.PI;
  return [shDeg, Math.min(-6, Math.max(-132, elbowDeg))];
}

export type PuppetRole = "mother_queen" | "queen" | "snow_white" | "huntsman" | "boar";
export type PuppetAction =
  | "idle"
  | "sew"
  | "prick"
  | "talk"
  | "cradle"
  | "walk"
  | "command"
  | "gasp"
  | "kneel"
  | "plead"
  | "bow"
  | "flee"
  | "raise_dagger"
  | "lunge"
  | "charge";

interface PuppetProps {
  role: PuppetRole;
  action: PuppetAction;
  t: number;
  x: number;
  y: number;
  facingRight?: boolean;
  scale?: number;
  rimColor?: string;
  opacity?: number;
  propInHand?: "dagger" | "velvet_box" | "apple" | null;
  /** If true, one-shot BVH poses (kneel/bow/plead) start already settled in their final pose (no re-kneeling across cuts!) */
  holdPose?: boolean;
}

export const SilhouettePuppet: React.FC<PuppetProps> = ({
  role,
  action,
  t,
  x,
  y,
  facingRight = true,
  scale = 1,
  rimColor = "#dff2ff",
  opacity = 1,
  propInHand = null,
  holdPose = false,
}) => {
  const dir = facingRight ? 1 : -1;
  const fill = "#090a11";

  // Dedicated Non-Humanoid Silhouette Rig: Charging Wild Boar
  if (role === "boar") {
    const bob = Math.abs(Math.sin(t * 11)) * 12;
    const legSwing = Math.sin(t * 11) * 28;
    const bsc = scale * 1.15;
    return (
      <g
        opacity={opacity}
        transform={`translate(${x.toFixed(1)}, ${(y - bob).toFixed(1)}) scale(${(dir * bsc).toFixed(3)}, ${bsc.toFixed(3)})`}
      >
        <path
          d="M-64,-34 Q-55,-74 -8,-78 Q34,-76 58,-52 L76,-42 L74,-28 L52,-22 Q24,-14 -42,-18 Q-66,-22 -64,-34 Z"
          fill={fill}
          stroke={rimColor}
          strokeWidth={1.5}
        />
        {/* Curved Ivory Tusk */}
        <path d="M60,-34 Q78,-42 74,-58 Q66,-44 56,-39 Z" fill="#fff8e0" />
        <polygon points="34,-70 46,-88 48,-66" fill={fill} stroke={rimColor} strokeWidth={1.1} />
        <path d="M-62,-44 Q-78,-54 -72,-64" fill="none" stroke={rimColor} strokeWidth={2.5} strokeLinecap="round" />
        <g transform={`translate(30,-22) rotate(${legSwing.toFixed(1)})`}>
          <path d="M-6,0 L-4,28 L5,28 L6,0 Z" fill={fill} />
        </g>
        <g transform={`translate(-34,-22) rotate(${(-legSwing).toFixed(1)})`}>
          <path d="M-6,0 L-4,28 L5,28 L6,0 Z" fill={fill} />
        </g>
      </g>
    );
  }

  const s = Math.sin(t * 2.6);
  const fast = Math.sin(t * 6.5);
  // Organic deterministic Perlin/Simplex secondary wind & cape inertia (zero mechanical loops)
  const organicWind = noise2D(`cape_${role}`, t * 0.9, 0.4) * 11;
  const headBreath = noise2D(`head_${role}`, t * 0.55, 1.2) * 3.2;

  let bodyY = 0;
  let torsoA = 0;
  let headA = headBreath;
  let rShA = 14 + s * 3;
  let rElA = -24;
  let lShA = -12 - s * 2;
  let lElA = -20;
  let lLegA = 0;
  let lKneeA = 0;
  let rLegA = 0;
  let rKneeA = 0;
  let capeWave = organicWind;

  // Hand-crafted Lotte Reiniger silky 12fps silhouette choreography (fluid, grounded, zero 4fps BVH stutter)
  if (action === "sew") {
    torsoA = 9;
    headA = 15 + s * 2.5;
    rShA = -44 + Math.sin(t * 3.6) * 14;
    rElA = -58 + Math.sin(t * 3.6) * 8;
    lShA = -36;
    lElA = -52;
  } else if (action === "prick") {
    torsoA = -7;
    headA = -6;
    bodyY = -3;
    rShA = -78 + fast * 3;
    rElA = -92;
    lShA = -44;
    lElA = -64;
  } else if (action === "talk") {
    torsoA = 3.5 + s * 1.2;
    headA = 3 + headBreath * 1.1;
    rShA = -36 + Math.sin(t * 2.8) * 9;
    rElA = -52 + Math.sin(t * 2.8 - 0.6) * 10;
    lShA = 12 - s * 3;
    lElA = -24;
    capeWave = 10 + organicWind;
  } else if (action === "cradle") {
    torsoA = 8 + s * 2.2;
    headA = 17 + s * 2;
    rShA = -36;
    rElA = -78;
    lShA = -34;
    lElA = -74;
  } else if (action === "walk" || action === "flee") {
    const spd = action === "flee" ? 8.8 : 4.8;
    const ph = t * spd;
    const w = Math.sin(ph);
    torsoA = (action === "flee" ? 16 : 4.5) + Math.abs(w) * 1.5;
    headA = (action === "flee" ? -5 : 1) + headBreath * 0.5;
    bodyY = -Math.abs(w) * (action === "flee" ? 10 : 3);
    lLegA = w * (action === "flee" ? 36 : 23);
    rLegA = -lLegA;
    lKneeA = Math.max(4, Math.sin(ph - 0.9) * (action === "flee" ? 48 : 30) + 10);
    rKneeA = Math.max(4, Math.sin(ph + Math.PI - 0.9) * (action === "flee" ? 48 : 30) + 10);
    rShA = -w * (action === "flee" ? 34 : 18);
    rElA = action === "flee" ? -58 : -32;
    lShA = w * (action === "flee" ? 30 : 16);
    lElA = action === "flee" ? -52 : -28;
    capeWave = (action === "flee" ? 28 : 16) + w * 7 + organicWind * 0.6;
  } else if (action === "command") {
    torsoA = -4 + s * 1.2;
    headA = -5 + headBreath * 0.6;
    rShA = -76 + s * 7;
    rElA = -28 + Math.sin(t * 2.6 - 0.5) * 8;
    lShA = 16;
    lElA = -28;
    capeWave = 14 + organicWind;
  } else if (action === "gasp") {
    torsoA = -10 + s * 1.5;
    headA = -12 + fast * 1.5;
    rShA = -52 + fast * 3;
    rElA = -84;
    lShA = -38;
    lElA = -72;
    capeWave = 20 + organicWind;
  } else if (action === "kneel") {
    // Graceful single-knee royal kneel (rock-solid grounded, gentle breathing only!)
    torsoA = 11 + s * 1.1;
    headA = 14 + headBreath * 0.5;
    lLegA = -74;
    lKneeA = 78;
    rLegA = 14;
    rKneeA = 76;
    rShA = -28 + s * 2.5;
    rElA = -64;
    lShA = 10;
    lElA = -38;
    capeWave = 10 + organicWind * 0.6;
  } else if (action === "plead") {
    torsoA = 15 + s * 1.8;
    headA = 8 + headBreath;
    lLegA = -74;
    lKneeA = 78;
    rLegA = 14;
    rKneeA = 76;
    rShA = -46 + s * 5;
    rElA = -62;
    lShA = -38 + s * 4;
    lElA = -58;
  } else if (action === "bow") {
    torsoA = 22 + s * 2.5;
    headA = 14;
    rShA = 18;
    rElA = -48;
    lShA = -22;
    lElA = -24;
    capeWave = 14 + organicWind;
  } else if (action === "raise_dagger") {
    torsoA = -5 + s * 1.2;
    headA = -3;
    rShA = -124 + Math.sin(t * 7) * 3.5;
    rElA = -24;
    lShA = 18;
    lElA = -30;
    capeWave = 15 + organicWind;
  } else if (action === "lunge") {
    torsoA = 22;
    rShA = -102;
    rElA = -18;
    lShA = 32;
    lElA = -28;
    lLegA = -32;
    lKneeA = 36;
    rLegA = 34;
    rKneeA = 14;
    capeWave = 30 + organicWind;
  }

  // Hard anatomical hinge-joint clamp: human elbows NEVER hyperextend backward (> -4°)!
  rElA = Math.min(-4, Math.max(-135, rElA));
  lElA = Math.min(-4, Math.max(-135, lElA));
  // Hard anatomical knee clamp: knees NEVER hyperextend forward (< 0°)!
  lKneeA = Math.max(0, Math.min(115, lKneeA));
  rKneeA = Math.max(0, Math.min(115, rKneeA));

  const baseScale = role === "queen" ? 1.05 : role === "snow_white" ? 0.9 : role === "huntsman" ? 1.03 : 0.98;
  const sc = scale * baseScale;
  const showLegs = role === "snow_white" || role === "huntsman";

  // Exact analytical foot/knee grounding solver: locks lowest contact point strictly onto y = 0 floor!
  if (showLegs) {
    const D2R = Math.PI / 180;
    const lKneeY = -92 + 46 * Math.cos(lLegA * D2R);
    const lFootY = lKneeY + 44 * Math.cos((lLegA + lKneeA) * D2R);
    const rKneeY = -92 + 46 * Math.cos(rLegA * D2R);
    const rFootY = rKneeY + 44 * Math.cos((rLegA + rKneeA) * D2R);
    const lowestContactY = Math.max(lKneeY, lFootY, rKneeY, rFootY);
    const airborneLift = action === "flee" ? bodyY * 0.5 : 0;
    bodyY = -lowestContactY + airborneLift;
  } else {
    // Gowned characters (queen / mother_queen): hem sits cleanly on y = 0 floor
    bodyY = 0;
  }

  return (
    <g
      opacity={opacity}
      transform={`translate(${x.toFixed(1)}, ${(y + bodyY).toFixed(1)}) scale(${(dir * sc).toFixed(3)}, ${sc.toFixed(3)})`}
    >
      {showLegs && (
        <>
          {/* Left Articulated Sculpted Leg (Tapered Thigh + Knee + Calf + Storybook Boot) */}
          <g transform={`translate(-5,-92) rotate(${lLegA.toFixed(1)})`}>
            <path d="M-7,0 Q-8,24 -5,46 L5,46 Q8,24 7,0 Z" fill="#06070d" stroke={rimColor} strokeWidth={0.9} />
            <g transform={`translate(0,46) rotate(${lKneeA.toFixed(1)})`}>
              <path d="M-5,0 Q-6,22 -5,38 L-7,44 L11,44 Q11,39 5,37 Q6,22 4.5,0 Z" fill="#06070d" stroke={rimColor} strokeWidth={0.9} />
            </g>
          </g>
          {/* Right Articulated Sculpted Leg */}
          <g transform={`translate(6,-92) rotate(${rLegA.toFixed(1)})`}>
            <path d="M-7,0 Q-8,24 -5,46 L5,46 Q8,24 7,0 Z" fill={fill} stroke={rimColor} strokeWidth={1} />
            <g transform={`translate(0,46) rotate(${rKneeA.toFixed(1)})`}>
              <path d="M-5,0 Q-6,22 -5,38 L-7,44 L12,44 Q12,39 5,37 Q6,22 4.5,0 Z" fill={fill} stroke={rimColor} strokeWidth={1} />
            </g>
          </g>
        </>
      )}

      <g transform={`rotate(${torsoA.toFixed(1)} 0 -92)`}>
        {/* Back Sculpted Arm (BEHIND torso for crisp 2.5D depth) */}
        <g transform={`translate(-6,-152) rotate(${lShA.toFixed(1)})`}>
          <path d="M-5,0 Q-6,18 -3.8,37 L3.8,37 Q5.5,18 4.8,0 Z" fill="#06070d" stroke={rimColor} strokeWidth={0.75} opacity={0.85} />
          <g transform={`translate(0,36) rotate(${lElA.toFixed(1)})`}>
            <path d="M-3.8,0 Q-4,18 -2.2,34 Q0,38 2.8,34 Q4,18 3.6,0 Z" fill="#06070d" stroke={rimColor} strokeWidth={0.75} opacity={0.85} />
          </g>
        </g>

        {role === "mother_queen" && (
          <>
            <path
              d="M-15,-162 L15,-162 L13,-102 Q36,-44 48,0 L-46,0 Q-28,-46 -14,-102 Z"
              fill={fill}
              stroke={rimColor}
              strokeWidth={1.3}
            />
            {action === "cradle" && (
              <g transform={`translate(24, -110) rotate(${(-14 + s * 2).toFixed(1)})`}>
                <ellipse cx={0} cy={0} rx={24} ry={12} fill="#f2f8ff" stroke="#f4c96b" strokeWidth={1.3} />
                <circle cx={-15} cy={-3} r={7.5} fill={fill} stroke="#ffffff" strokeWidth={1} />
              </g>
            )}
          </>
        )}

        {role === "queen" && (
          <>
            <path
              d={`M-10,-168 Q${(-58 - capeWave).toFixed(1)},-92 ${(-92 - capeWave * 1.4).toFixed(1)},0 L-20,0 Q-16,-80 -4,-162 Z`}
              fill="#0c0716"
              stroke="#f4c96b"
              strokeWidth={1.2}
            />
            <path
              d="M-24,-184 L-10,-164 L10,-164 L2,-176 L-12,-196 Z"
              fill={fill}
              stroke="#f4c96b"
              strokeWidth={1.2}
            />
            <path
              d="M-15,-166 L15,-166 L12,-106 Q34,-45 48,0 L-44,0 Q-28,-48 -14,-106 Z"
              fill={fill}
              stroke={rimColor}
              strokeWidth={1.3}
            />
          </>
        )}

        {role === "snow_white" && (
          <>
            <path
              d="M-13,-156 L13,-156 L11,-104 Q38,-56 46,-18 L-42,-18 Q-34,-56 -11,-104 Z"
              fill={fill}
              stroke={rimColor}
              strokeWidth={1.3}
            />
            <circle cx={-11} cy={-148} r={11} fill={fill} stroke={rimColor} strokeWidth={1.1} />
            <circle cx={11} cy={-148} r={11} fill={fill} stroke={rimColor} strokeWidth={1.1} />
          </>
        )}

        {role === "huntsman" && (
          <>
            <path
              d={`M-12,-162 Q${(-48 - capeWave).toFixed(1)},-105 ${(-64 - capeWave).toFixed(1)},-28 L-14,-48 Z`}
              fill="#0d131a"
              stroke={rimColor}
              strokeWidth={1}
            />
            <path d="M-16,-164 L16,-164 L14,-82 L-14,-82 Z" fill={fill} stroke={rimColor} strokeWidth={1.2} />
          </>
        )}

        {/* Front Expressive Sculpted Arm + Delicate Hand Silhouette + Props */}
        <g transform={`translate(5,-152) rotate(${rShA.toFixed(1)})`}>
          <path d="M-5.2,0 Q-6,18 -4,37 L4,37 Q5.8,18 5,0 Z" fill={fill} stroke={rimColor} strokeWidth={1.05} />
          <g transform={`translate(0,36) rotate(${rElA.toFixed(1)})`}>
            <path d="M-4,0 Q-4.2,18 -2.2,35 Q0.5,41 3.6,36 Q4.4,18 3.8,0 Z" fill={fill} stroke={rimColor} strokeWidth={1.05} />
            {action === "sew" && (
              <line x1={2} y1={36} x2={26} y2={16} stroke="#e6f4ff" strokeWidth={1.4} strokeLinecap="round" />
            )}
            {propInHand === "dagger" && (
              <g transform="translate(2, 38) rotate(12)">
                <rect x={-8} y={-3} width={16} height={4} rx={1} fill="#f4c96b" />
                <polygon points="-3,1 3,1 0,38" fill="#e8f6ff" stroke="#ffffff" strokeWidth={0.9} />
              </g>
            )}
            {propInHand === "velvet_box" && (
              <g transform="translate(6, 36)">
                <rect x={-13} y={-9} width={26} height={17} rx={2} fill="#2b0912" stroke="#f4c96b" strokeWidth={1.3} />
                <line x1={-13} y1={-1} x2={13} y2={-1} stroke="#ff3855" strokeWidth={1.6} opacity={0.85} />
              </g>
            )}
            {propInHand === "apple" && (
              <g transform="translate(0, 42)">
                <circle cx={0} cy={0} r={16} fill="#ff2442" opacity={0.28} />
                <circle cx={0} cy={0} r={9.5} fill="#f01e3c" stroke="#ffb3be" strokeWidth={1.2} />
              </g>
            )}
          </g>
        </g>

        {/* Head */}
        <g transform={`translate(2,-172) rotate(${headA.toFixed(1)})`}>
          {role === "mother_queen" && (
            <>
              <path
                d="M-12,-2 Q-16,-25 -1,-30 Q14,-29 15,-16 L19,-11 L14,-8 L15,-3 Q13,8 3,9 L-10,7 Z"
                fill={fill}
                stroke={rimColor}
                strokeWidth={1.2}
              />
              <path
                d={`M-14,-24 Q${(-44 - s * 4).toFixed(1)},6 ${(-54 - s * 6).toFixed(1)},64 Q-26,48 -14,12 Z`}
                fill="#1b2640"
                opacity={0.68}
                stroke={rimColor}
                strokeWidth={0.9}
              />
              <path d="M-12,-27 Q2,-36 14,-26" fill="none" stroke="#f4c96b" strokeWidth={2.2} />
              <circle cx={2} cy={-34} r={3.2} fill="#fff7d6" />
            </>
          )}
          {role === "queen" && (
            <>
              <path
                d="M-12,-4 Q-16,-24 -2,-30 Q14,-30 16,-16 L20,-10 L15,-7 L17,-2 L13,2 Q12,9 4,10 L-8,8 Z"
                fill={fill}
                stroke={rimColor}
                strokeWidth={1.2}
              />
              <circle cx={-13} cy={-22} r={9} fill={fill} stroke={rimColor} strokeWidth={1} />
              <polygon
                points="-14,-27 -17,-52 -6,-36 2,-58 9,-36 18,-48 14,-27"
                fill={fill}
                stroke="#f4c96b"
                strokeWidth={1.8}
              />
            </>
          )}
          {role === "snow_white" && (
            <>
              <path
                d="M-14,-2 Q-18,-26 0,-30 Q14,-30 15,-16 L19,-11 L14,-8 L15,-3 Q13,8 3,9 L-10,7 Z"
                fill={fill}
                stroke={rimColor}
                strokeWidth={1.2}
              />
              <path d="M-16,-14 Q-24,0 -14,12 Q-6,14 -4,4 Z" fill={fill} stroke={rimColor} strokeWidth={1} />
              <path d="M-6,-29 L-16,-42 L-3,-35 L7,-44 L4,-29 Z" fill="#e8384f" stroke="#ffd2d8" strokeWidth={0.8} />
            </>
          )}
          {role === "huntsman" && (
            <>
              <path
                d="M-12,-2 Q-15,-24 0,-29 Q14,-28 16,-15 L20,-9 L15,-6 L16,0 Q13,9 3,10 L-9,8 Z"
                fill={fill}
                stroke={rimColor}
                strokeWidth={1.2}
              />
              <path d="M-24,-22 Q2,-26 24,-20 L16,-28 Q2,-42 -16,-32 Z" fill={fill} stroke={rimColor} strokeWidth={1.2} />
              <path d="M-10,-33 Q-26,-52 -32,-42 Q-20,-34 -12,-29 Z" fill="#f4c96b" opacity={0.85} />
            </>
          )}
        </g>
      </g>
    </g>
  );
};
