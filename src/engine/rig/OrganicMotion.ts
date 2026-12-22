/**
 * Pillar 1.7 · Organic Motion & Overlapping Action Engine (`src/engine/rig/OrganicMotion.ts`)
 *
 * Eliminates robotic single-sine metronome animation by combining:
 *  1. Non-commensurate multi-harmonic breathing & lateral weight shifts
 *  2. Phase-delayed overlapping action (torso leads -> head lags 0.14s -> arms lag 0.24s)
 *  3. Speech-driven irregular head nods, brow lifts, and gesture bursts
 *  4. Natural irregular blinking (including occasional double-blinks)
 */

export interface OrganicState {
  bodyY: number;
  bodyX: number;
  torsoLeanDeg: number;
  headTiltDeg: number;
  headY: number;
  browLift: number;
  blinkScaleY: number;
  armLagLeft: number;
  armLagRight: number;
  gestureBurst: number;
}

/** Smooth pseudo-random organic wave (never repeats robotically like a single sine) */
function organicWave(t: number, seed = 0): number {
  return (
    0.55 * Math.sin(t * 1.47 + seed * 1.3) +
    0.30 * Math.sin(t * 2.63 + seed * 2.7 + 0.8) +
    0.15 * Math.cos(t * 0.71 + seed * 0.5)
  );
}

/** Irregular natural blink curve (returns 0.12..1.0) */
export function evalNaturalBlink(t: number, seed = 0): number {
  const cycle = (t + seed * 1.37) % 3.8;
  const isBlink1 = cycle > 3.42 && cycle < 3.56;
  const isDoubleBlink = seed % 2 === 0 && cycle > 3.64 && cycle < 3.76;
  if (isBlink1 || isDoubleBlink) {
    const p = isBlink1 ? (cycle - 3.42) / 0.14 : (cycle - 3.64) / 0.12;
    return 0.12 + 0.88 * Math.abs(p * 2 - 1);
  }
  return 1.0;
}

/** Evaluates full hierarchical organic motion with overlapping action & speech micro-acting */
export function evalOrganicMotion(t: number, speaking: boolean, seed = 1): OrganicState {
  // Torso leads
  const wBody = organicWave(t, seed);
  // Head lags by 0.14s (overlapping action)
  const wHead = organicWave(t - 0.14, seed + 0.4);
  // Arms lag by 0.24s
  const wArmL = organicWave(t - 0.24, seed + 1.1);
  const wArmR = organicWave(t - 0.22, seed + 2.3);

  // Speech emphasis bursts (irregular cadence matching natural Chinese speech stress)
  const speechEnvelope = speaking
    ? Math.max(0, Math.sin(t * 3.1 + seed) * 0.6 + Math.sin(t * 5.7 + seed * 2) * 0.4)
    : 0;
  const speechNod = speaking ? Math.sin(t * 6.4 + seed) * 2.8 * (0.4 + speechEnvelope) : 0;

  return {
    bodyY: wBody * 2.4,
    bodyX: organicWave(t * 0.65, seed + 4.2) * 2.2,
    torsoLeanDeg: organicWave(t * 0.8, seed + 2.0) * 1.8 + (speaking ? speechEnvelope * 1.4 : 0),
    headTiltDeg: wHead * 2.2 + speechNod,
    headY: (wHead - wBody) * 1.1 + (speaking ? speechEnvelope * 1.2 : 0),
    browLift: speaking ? -1.8 * speechEnvelope : wHead * 0.6,
    blinkScaleY: evalNaturalBlink(t, seed),
    armLagLeft: wArmL * 3.5 + (speaking ? speechEnvelope * 5.5 : 0),
    armLagRight: wArmR * 3.5 + (speaking ? speechEnvelope * 8.0 : 0),
    gestureBurst: speechEnvelope,
  };
}
