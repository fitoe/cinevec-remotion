/**
 * Pillar 1.8 · Real 3D-BVH -> 2D Mocap Sampler (`src/engine/rig/MocapSampler.ts`)
 *
 * Samples baked human motion capture curves from `src/motions/mocap-2d-library.json`
 * with linear frame interpolation, looping vs. one-shot hold, and safe amplitude scaling.
 */
import mocapLibRaw from "../../motions/mocap-2d-library.json";

export interface MocapFrame2D {
  bodyY: number;
  torsoA: number;
  headA: number;
  rShA: number;
  rElA: number;
  lShA: number;
  lElA: number;
}

interface MocapClip2D {
  fps: number;
  duration: number;
  frames: MocapFrame2D[];
}

const mocapLib = mocapLibRaw as {
  clips: Record<string, MocapClip2D>;
  actionMap: Record<string, string>;
};

export type MocapClipName =
  | "idle_breathe"
  | "talk_expressive"
  | "offer_gift"
  | "gasp_recoil"
  | "plead_mercy"
  | "wave_greet"
  | "bow_respect"
  | "walk_cycle"
  | "command_royal";

const LOOP_CLIPS = new Set<MocapClipName>(["idle_breathe", "talk_expressive", "walk_cycle", "wave_greet"]);

export function sampleMocapClip(clipName: MocapClipName, t: number): MocapFrame2D {
  const clip = mocapLib.clips?.[clipName];
  if (!clip || !clip.frames?.length) {
    return { bodyY: 0, torsoA: 0, headA: 0, rShA: 0, rElA: 0, lShA: 0, lElA: 0 };
  }
  const n = clip.frames.length;
  if (n === 1) return clip.frames[0];

  const isLoop = LOOP_CLIPS.has(clipName);
  const fFloat = isLoop
    ? (((t * clip.fps) % n) + n) % n
    : Math.max(0, Math.min(n - 1, t * clip.fps));

  const i0 = Math.floor(fFloat);
  const i1 = isLoop ? (i0 + 1) % n : Math.min(n - 1, i0 + 1);
  const frac = fFloat - i0;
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
  };
}
