/**
 * Pillar 1 · VectorRig Core (`src/engine/rig/VectorRig.ts`)
 *
 * Eliminates inverted arm angles, detached shoulders/heads, and blocky elbow gaps:
 *  1. Hierarchical Parent-Child Frame (torso tilt carries shoulders, arms, neck, and head).
 *  2. Mirror-Safe Semantic Angles (`outwardDeg > 0` ALWAYS swings arm outward away from torso).
 *  3. Anatomical Joint Clamping (physically prevents arms from crossing illegally through chest).
 *  4. Analytical 2-Bone IK Solver for semantic targets (`right_ear`, `forehead`, `desk_rest`, `offer`).
 */

export type ArmSide = "left" | "right";

export interface Point2D {
  x: number;
  y: number;
}

export interface ArmSemanticSpec {
  /** Positive = swings OUTWARD away from torso (0 = straight down along side). Range [-15, 135]. */
  outwardShoulderDeg?: number;
  /** Positive = bends forearm INWARD/UPWARD toward face/front. Range [-10, 145]. */
  inwardElbowDeg?: number;
  /** Optional 2-Bone IK target in torso-local coordinates (overrides manual angles). */
  ikTarget?: Point2D;
  /** Flip IK knee/elbow bend direction (default true = natural elbow-down human bend). */
  elbowDown?: boolean;
}

export interface SolvedArm {
  shoulderPos: Point2D;
  /** Final SVG rotate() angle in degrees for upper arm */
  upperSvgDeg: number;
  /** Final SVG rotate() angle in degrees for forearm relative to upper arm */
  lowerSvgDeg: number;
  upperLen: number;
  lowerLen: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const normalizeDeg = (deg: number) => {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  return d === -180 ? 180 : d;
};

/**
 * Analytical 2-Bone IK solver in torso-local coordinates (+Y is down, +X is right).
 * Returns SVG rotation angles (where 0 deg points straight down +Y).
 */
function solveTwoBoneIK(
  side: ArmSide,
  shoulder: Point2D,
  target: Point2D,
  L1: number,
  L2: number,
  elbowDown = true
): { upperSvgDeg: number; lowerSvgDeg: number } {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const dist = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 2, L1 + L2 - 1);

  const baseAngleRad = Math.atan2(-dx, dy);
  const cosShoulder = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
  const shoulderOffset = Math.acos(cosShoulder);
  const cosElbow = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
  const bendMag = Math.PI - Math.acos(cosElbow);

  // Natural human elbow-down bend: elbow drops outward/downward, forearm folds UP toward ear/forehead
  const sideSign = side === "left" ? 1 : -1;
  const bendDir = elbowDown ? -sideSign : sideSign;
  const upperRad = baseAngleRad + bendDir * shoulderOffset;
  const lowerRad = -bendDir * bendMag;

  return {
    upperSvgDeg: normalizeDeg((upperRad * 180) / Math.PI),
    lowerSvgDeg: normalizeDeg((lowerRad * 180) / Math.PI),
  };
}

export function solveArmPose(
  side: ArmSide,
  spec: ArmSemanticSpec,
  shoulderPos: Point2D = side === "left" ? { x: -44, y: -148 } : { x: 44, y: -148 },
  upperLen = 72,
  lowerLen = 66
): SolvedArm {
  if (spec.ikTarget) {
    const ik = solveTwoBoneIK(side, shoulderPos, spec.ikTarget, upperLen, lowerLen, spec.elbowDown ?? true);
    return {
      shoulderPos,
      upperSvgDeg: clamp(ik.upperSvgDeg, -168, 168),
      lowerSvgDeg: clamp(ik.lowerSvgDeg, -150, 150),
      upperLen,
      lowerLen,
    };
  }

  // Mirror-safe semantic conversion:
  // On LEFT side (x = -44), SVG +deg rotates downward arm OUTWARD to the left.
  // On RIGHT side (x = +44), SVG -deg rotates downward arm OUTWARD to the right.
  const outward = clamp(spec.outwardShoulderDeg ?? 12, -12, 135);
  const inwardElbow = clamp(spec.inwardElbowDeg ?? 14, -10, 142);
  const sign = side === "left" ? 1 : -1;

  return {
    shoulderPos,
    upperSvgDeg: sign * outward,
    lowerSvgDeg: -sign * inwardElbow,
    upperLen,
    lowerLen,
  };
}

/**
 * Pre-validated semantic IK targets in A-Kun's torso-local space
 * (Origin (0,0) = waist/base; Head center ≈ (0, -230); Right Ear ≈ (36, -226); Forehead ≈ (14, -248))
 */
export const AKUN_IK_TARGETS = {
  RIGHT_EAR_PHONE: { x: 46, y: -202 },
  FOREHEAD_RUB: { x: 18, y: -242 },
  OFFER_PLAN_RIGHT: { x: 146, y: -96 },
  DESK_REST_LEFT: { x: -58, y: -16 },
  DESK_REST_RIGHT: { x: 58, y: -16 },
} as const;
