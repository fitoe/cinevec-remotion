/**
 * 《重生之回到40年前做医美》3D 电影版 · 第一集完整版（镜 01–24，42 句全对白 + 4 幕配乐 + 全 8 套 3D 实景）
 *
 * Generation-2 Deep Cinema Upgrade:
 *   - True Anatomical Seated vs Standing Blocking (`seated: true` at 2009 clinic chair, 2026 CEO leather chair,
 *     1987/1994 rental study chair, 1994 parents' dining chairs, and 1994 teahouse wooden stools! Seated eye-line `y ≈ 1.12m`,
 *     standing eye-line `y ≈ 1.56m` — ZERO characters standing tall behind low 75cm desks or kneeling in mid-air!)
 *   - Multi-Angle Intra-Shot Cinema Editing: long dialogue shots (`s10a`, `s10b`, `s11`, `s12`, `s15`, `s18`, `s19`, `s20`)
 *     dynamically cut between Establishing Two-Shot, Over-The-Shoulder (OTS) A, Reverse OTS B, and Reaction Close-Up (CU)
 *     synchronized to the exact dialogue speaker frame!
 *   - Hardware-Depth 20-Tap Vogel Optical Bokeh (`dofStrength` tuned per lens scale: `1.15` macro ECU, `0.95` CU, `0.65` MS/OTS, `0.30` WS)
 *   - Sweeping chronometer watch hands (`watchSpinSpeed`) + 4-act continuous cinema score + smooth era dissolves.
 *   - Full-bleed 16:9 (1280×720), ZERO black letterbox bars, ZERO corner debug badges.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import timings from "../audio/rebirth-v2-ep01-timings.json";
import { Cinema3DDirector, EraLighting3D, ShotFrameState3D } from "./Cinema3DDirector";

export const REBIRTH_3D_FPS = 24;
const dl = timings.dialogue;
const sx = timings.sfx;

export const REBIRTH_3D_SHOT_DURS = {
  s01: dl.v2_01_supplier.frames + dl.v2_01_akun.frames + 32,
  s02: dl.v2_02_finance.frames + dl.v2_02_akun.frames + 96,
  s03: dl.v2_03_akun.frames + 24,
  s04: dl.v2_04_akun.frames + 32,
  s05: dl.v2_05_akun.frames + 24,
  s06: dl.v2_06_sys.frames + dl.v2_06_akun.frames + 28,
  s07: dl.v2_07_akun.frames + 36,
  s08: 44,
  s09: dl.v2_09_akun.frames + 24,
  s10a: dl.v2_10_akun1.frames + dl.v2_10_auntie.frames + 36,
  s10b: dl.v2_10_akun2.frames + dl.v2_10_girl.frames + 42,
  s11: dl.v2_11_akun1.frames + dl.v2_11_barber1.frames + dl.v2_11_akun2.frames + dl.v2_11_barber2.frames + 36,
  s12: dl.v2_12_akun.frames + dl.v2_12_doc1.frames + 28,
  s13: dl.v2_13_doc2.frames + 36,
  s14: dl.v2_14_akun.frames + 32,
  s15: dl.v2_15_b1.frames + dl.v2_15_b2.frames + 34,
  s16: dl.v2_16_akun.frames + 42,
  s17: dl.v2_17_akun.frames + 56,
  s18: dl.v2_18_akun1.frames + dl.v2_18_father1.frames + dl.v2_18_akun2.frames + dl.v2_18_father2.frames + 36,
  s19: dl.v2_19_father1.frames + dl.v2_19_akun.frames + dl.v2_19_father2.frames + dl.v2_19_mother.frames + 36,
  s20: dl.v2_20_akun.frames + dl.v2_20_inv.frames + 30,
  s21: dl.v2_21_akun.frames + 28,
  s22: dl.v2_22_akun.frames + 28,
  s23: 72,
  s24: dl.v2_24_akun1.frames + dl.v2_24_sys.frames + dl.v2_24_akun2.frames + 56,
};

export const SHOT_KEYS = Object.keys(REBIRTH_3D_SHOT_DURS) as Array<keyof typeof REBIRTH_3D_SHOT_DURS>;
export const START: Record<string, number> = {};
let TOTAL = 0;
for (const k of SHOT_KEYS) {
  START[k] = TOTAL;
  TOTAL += REBIRTH_3D_SHOT_DURS[k];
}
export const REBIRTH_3D_EP01_FRAMES = TOTAL;

const clamp01 = (p: number) => Math.max(0, Math.min(1, p));
const easeInOutCubic = (p: number) => {
  const x = clamp01(p);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutCubic = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);

const lerp = (a: number, b: number, p: number) => a + (b - a) * clamp01(p);
const ease3 = (
  a: [number, number, number],
  b: [number, number, number],
  p: number,
  tGlobal = 0,
  handheldAmp = 0.006
): [number, number, number] => {
  const ep = easeInOutCubic(p);
  const swayX = Math.sin(tGlobal * 1.15) * handheldAmp;
  const swayY = Math.cos(tGlobal * 1.65) * handheldAmp * 0.65;
  return [lerp(a[0], b[0], ep) + swayX, lerp(a[1], b[1], ep) + swayY, lerp(a[2], b[2], ep)];
};

const LIGHT_2009: EraLighting3D = {
  skyHex: "#0b1524",
  fogHex: "#0d1a2c",
  fogNear: 6,
  fogFar: 22,
  keyHex: "#d6eeff",
  keyIntensity: 2.05,
  keyPos: [2.5, 4.5, 3.5],
  hemiSkyHex: "#b8d4e3",
  hemiGroundHex: "#152336",
  hemiIntensity: 0.45,
  rimHex: "#38bdf8",
  rimIntensity: 0.65,
  grade: "2009_cold",
  bloomStrength: 0.24,
};

const LIGHT_2026: EraLighting3D = {
  skyHex: "#07101f",
  fogHex: "#0a172b",
  fogNear: 7,
  fogFar: 24,
  keyHex: "#ffe6bd",
  keyIntensity: 2.0,
  keyPos: [-2.2, 3.8, 3.2],
  hemiSkyHex: "#7dd3fc",
  hemiGroundHex: "#0f1c30",
  hemiIntensity: 0.42,
  rimHex: "#38bdf8",
  rimIntensity: 0.85,
  grade: "2026_cyber",
  bloomStrength: 0.32,
};

const LIGHT_1987: EraLighting3D = {
  skyHex: "#c9b37c",
  fogHex: "#cbb682",
  fogNear: 10,
  fogFar: 28,
  keyHex: "#fff0c4",
  keyIntensity: 2.35,
  keyPos: [5.0, 6.2, 4.5],
  hemiSkyHex: "#f3e5bc",
  hemiGroundHex: "#59503d",
  hemiIntensity: 0.58,
  rimHex: "#ffd89b",
  rimIntensity: 0.55,
  grade: "1987_kodak",
  bloomStrength: 0.22,
};

const LIGHT_1987_HOSP: EraLighting3D = {
  ...LIGHT_1987,
  skyHex: "#9aa899",
  fogHex: "#8f9e8e",
  keyHex: "#f4f8f0",
  keyIntensity: 2.1,
  bloomStrength: 0.18,
};

const LIGHT_RENTAL_NIGHT: EraLighting3D = {
  skyHex: "#17120c",
  fogHex: "#17120c",
  fogNear: 4.5,
  fogFar: 14,
  keyHex: "#ffd08a",
  keyIntensity: 1.85,
  keyPos: [1.4, 3.0, 2.2],
  hemiSkyHex: "#e6b875",
  hemiGroundHex: "#241911",
  hemiIntensity: 0.40,
  rimHex: "#38bdf8",
  rimIntensity: 0.48,
  grade: "1994_amber",
  bloomStrength: 0.30,
};

const LIGHT_1994: EraLighting3D = {
  skyHex: "#634424",
  fogHex: "#54391e",
  fogNear: 7.5,
  fogFar: 23,
  keyHex: "#ffd694",
  keyIntensity: 2.2,
  keyPos: [3.2, 4.4, 3.8],
  hemiSkyHex: "#f0c888",
  hemiGroundHex: "#3b2816",
  hemiIntensity: 1.08,
  rimHex: "#f59e0b",
  rimIntensity: 0.92,
  grade: "1994_amber",
  bloomStrength: 0.26,
};

const LIGHT_WATCH: EraLighting3D = {
  skyHex: "#040a14",
  fogHex: "#040a14",
  fogNear: 4,
  fogFar: 16,
  keyHex: "#7dd3fc",
  keyIntensity: 2.4,
  keyPos: [1.5, 2.8, 2.2],
  hemiSkyHex: "#38bdf8",
  hemiGroundHex: "#1c1917",
  hemiIntensity: 0.95,
  rimHex: "#f59e0b",
  rimIntensity: 1.35,
  grade: "watch_vortex",
  bloomStrength: 0.48,
};

export function evaluateShotState(globalFrame: number): {
  key: keyof typeof REBIRTH_3D_SHOT_DURS;
  f: number;
  dur: number;
  state: ShotFrameState3D;
} {
  let activeKey: keyof typeof REBIRTH_3D_SHOT_DURS = "s01";
  for (const k of SHOT_KEYS) {
    if (globalFrame >= START[k]) activeKey = k;
  }
  const f = globalFrame - START[activeKey];
  const dur = REBIRTH_3D_SHOT_DURS[activeKey];
  const t = f / REBIRTH_3D_FPS;
  const tGlobal = globalFrame / REBIRTH_3D_FPS;
  const p = Math.min(1, f / Math.max(1, dur));

  switch (activeKey) {
    case "s01": {
      // Shot 01a (0..55f): Empty 2am bankrupt clinic desk; black landline vibrates & rings in shallow-DOF macro ECU
      if (f < 56) {
        return {
          key: activeKey,
          f,
          dur,
          state: {
            stageId: "stage_2009_clinic",
            lighting: LIGHT_2009,
            camPos: ease3([0.48, 1.06, 0.22], [0.24, 0.94, -0.06], f / 56, tGlobal, 0.003),
            camTarget: [0.15, 0.85, -0.55],
            fov: 27,
            dofStrength: 1.15,
            actors: [],
            props: [
              {
                id: "prop_landline_2009",
                pos: [0.15, 0.80, -0.55],
                rot: [0, 0.35 + Math.sin(t * 38) * 0.045, 0],
                scale: 1.42,
                offHook: false,
              },
            ],
            tGlobal,
          },
        };
      }
      // Shot 01b (56..end): A-Kun SEATED on clinic chair (`z=-1.34`, eye-line `y=1.12m`) holding world-locked handset + coiled cord!
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_2009_clinic",
          lighting: LIGHT_2009,
          camPos: ease3([-0.72, 1.18, 0.14], [-0.48, 1.16, -0.22], (f - 56) / Math.max(1, dur - 56), tGlobal, 0.005),
          camTarget: [-0.04, 1.12, -1.32],
          fov: 29,
          dofStrength: 1.05,
          actors: [
            {
              id: "akun_2009",
              pos: [0.0, 0, -1.34],
              rotY: -0.22,
              seated: true,
              clip: "idle",
              clipTime: t,
              speaking: f > dl.v2_01_supplier.frames + 12,
              phoneEarPose: true,
              lookTarget: [-0.45, 1.05, -0.25],
              blinkSeed: 1,
            },
          ],
          props: [{ id: "prop_landline_2009", pos: [0.26, 0.80, -0.55], scale: 1.25, offHook: true }],
          tGlobal,
        },
      };
    }
    case "s02": {
      const pFin = dl.v2_02_finance.frames + 12;
      const pWatch = pFin + dl.v2_02_akun.frames + 20;
      if (f < pFin) {
        // Finance bursts in standing (`y=1.54m`) while A-Kun sits slumped at desk (`y=1.12m`) — authentic high-to-low power dynamic!
        const finX = lerp(2.05, 1.14, easeOutCubic(f / 24));
        return {
          key: activeKey,
          f,
          dur,
          state: {
            stageId: "stage_2009_clinic",
            lighting: LIGHT_2009,
            camPos: ease3([-0.56, 1.32, 1.42], [-0.28, 1.28, 0.98], f / pFin, tGlobal, 0.007),
            camTarget: [0.46, 1.24, -1.04],
            fov: 36,
            dofStrength: 0.62,
            actors: [
              {
                id: "akun_2009",
                pos: [0.0, 0, -1.34],
                rotY: 0.62,
                seated: true,
                clip: "dramatic_turn",
                clipTime: Math.min(t, 1.6),
                phoneEarPose: f < 16,
                lookTarget: [finX, 1.52, -0.85],
                blinkSeed: 1,
              },
              {
                id: "finance_2009",
                pos: [finX, 0, -0.85],
                rotY: -1.05,
                clip: f < 24 ? "walk" : "talk",
                clipTime: t,
                speaking: f > 8,
                lookTarget: [0.0, 1.12, -1.34],
                blinkSeed: 2,
              },
            ],
            props: [{ id: "prop_landline_2009", pos: [0.25, 0.80, -0.55], scale: 1.15, offHook: f < 16 }],
            tGlobal,
          },
        };
      }
      if (f < pWatch) {
        // Tight emotional CU on seated A-Kun (`y=1.12m`) whispering "要是能重来一次..."
        return {
          key: activeKey,
          f,
          dur,
          state: {
            stageId: "stage_2009_clinic",
            lighting: LIGHT_2009,
            camPos: ease3([0.16, 1.20, -0.22], [0.04, 1.16, -0.52], (f - pFin) / Math.max(1, pWatch - pFin), tGlobal, 0.004),
            camTarget: [0.0, 1.12, -1.34],
            fov: 27,
            dofStrength: 1.12,
            actors: [
              {
                id: "akun_2009",
                pos: [0.0, 0, -1.34],
                rotY: 0.05,
                seated: true,
                clip: "idle",
                clipTime: t,
                speaking: f > pFin + 4,
                lookTarget: [0.04, 0.96, -0.5],
                blinkSeed: 1,
              },
            ],
            props: [{ id: "prop_landline_2009", pos: [0.25, 0.80, -0.55], scale: 1.15, offHook: false }],
            tGlobal,
          },
        };
      }
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_watch_vortex",
          lighting: LIGHT_WATCH,
          camPos: [Math.sin(t * 0.9) * 0.36, 0.36, lerp(0.90, 0.68, easeOutCubic((f - pWatch) / Math.max(1, dur - pWatch)))],
          camTarget: [0, 0.10, 0],
          fov: 27,
          dofStrength: 1.15,
          actors: [],
          props: [{ id: "prop_pocket_watch", pos: [0, 0.0, 0], rot: [0.48, t * 1.35, 0], scale: 1.55, watchSpinSpeed: 6.5 }],
          tGlobal,
        },
      };
    }
    case "s03":
      // 2026 Hangzhou High-Rise Office: A-Kun SEATED on executive leather chair (`z=-1.28`, eye-line `y=1.12m`), camera clears monitors on right
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_2026_office",
          lighting: LIGHT_2026,
          camPos: ease3([1.18, 1.28, 1.05], [0.86, 1.22, 0.55], p, tGlobal, 0.005),
          camTarget: [0.0, 1.12, -1.28],
          fov: 34,
          dofStrength: 0.72,
          actors: [
            {
              id: "akun_2026",
              pos: [0.0, 0, -1.28],
              rotY: 0.32,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: f > 8,
              smile: 0.42,
              lookTarget: [0.86, 1.18, 0.55],
              blinkSeed: 3,
            },
          ],
          props: [{ id: "prop_pocket_watch", pos: [0.56, 0.80, -0.18], scale: 0.68, watchSpinSpeed: 0.5 }],
          tGlobal,
        },
      };
    case "s04":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_2026_office",
          lighting: LIGHT_2026,
          camPos: ease3([-0.38, 1.24, 0.48], [-0.22, 1.20, 0.18], p, tGlobal, 0.005),
          camTarget: [-0.02, 1.12, -1.28],
          fov: 30,
          dofStrength: 0.92,
          actors: [
            {
              id: "akun_2026",
              pos: [0.0, 0, -1.28],
              rotY: -0.25,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: f > 10,
              smile: 0.58,
              lookTarget: [-0.72, 1.16, 0.2],
              blinkSeed: 3,
            },
          ],
          props: [{ id: "prop_pocket_watch", pos: [0.56, 0.80, -0.18], scale: 0.68, watchSpinSpeed: 0.5 }],
          tGlobal,
        },
      };
    case "s05":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_2026_office",
          lighting: LIGHT_2026,
          camPos: ease3([1.22, 1.32, 0.58], [0.96, 1.24, 0.24], p, tGlobal, 0.005),
          camTarget: [0.16, 1.04, -0.95],
          fov: 32,
          dofStrength: 0.85,
          actors: [
            {
              id: "akun_2026",
              pos: [0.0, 0, -1.28],
              rotY: 0.25,
              seated: true,
              clip: "idle",
              clipTime: t,
              speaking: false,
              lookTarget: [0.34, 0.82, -0.18],
              blinkSeed: 3,
            },
          ],
          props: [{ id: "prop_pocket_watch", pos: [0.34, 0.80, -0.18], rot: [0, t * 0.5, 0], scale: 0.82, watchSpinSpeed: 1.5 }],
          tGlobal,
        },
      };
    case "s06":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_watch_vortex",
          lighting: LIGHT_WATCH,
          camPos: [Math.sin(t * 0.6) * 0.34, 0.36, lerp(0.92, 0.64, easeInOutCubic(p))],
          camTarget: [0, 0.10, 0],
          fov: 26,
          dofStrength: 1.18,
          actors: [],
          props: [{ id: "prop_pocket_watch", pos: [0, 0.0, 0], rot: [0.50, t * 0.95, 0], scale: 1.65, watchSpinSpeed: 9.0 }],
          tGlobal,
        },
      };
    case "s07":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_2026_office",
          lighting: LIGHT_2026,
          camPos: ease3([0.92, 1.24, 0.52], [0.76, 1.18, 0.22], p, tGlobal, 0.005),
          camTarget: [0.05, 1.10, -1.28],
          fov: 30,
          dofStrength: 0.95,
          actors: [
            {
              id: "akun_2026",
              pos: [0.0, 0, -1.28],
              rotY: 0.24,
              seated: true,
              clip: "check_watch",
              clipTime: t,
              speaking: f > 6,
              smile: 0.75,
              lookTarget: [0.24, 0.85, -0.18],
              blinkSeed: 3,
            },
          ],
          props: [{ id: "prop_pocket_watch", pos: [0.24, 0.80, -0.18], rot: [0.3, t * 2.4, 0], scale: 0.95, watchSpinSpeed: 8.0 }],
          tGlobal,
        },
      };
    case "s08":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: f < 22 ? "stage_2026_office" : "stage_1987_street",
          lighting: f < 22 ? LIGHT_2026 : LIGHT_1987,
          camPos:
            f < 22
              ? ease3([0.85, 1.24, 1.25], [1.1, 2.05, 4.8], f / 22, tGlobal, 0.009)
              : ease3([0.4, 2.55, 5.8], [-0.45, 1.62, 3.45], (f - 22) / 22, tGlobal, 0.007),
          camTarget: f < 22 ? [0, 1.12, -1.28] : [0, 1.38, -0.5],
          fov: 39,
          dofStrength: 0.35,
          actors: [
            f < 22
              ? { id: "akun_2026", pos: [0, 0, -1.28], rotY: 0.2, seated: true, clip: "idle", clipTime: t }
              : { id: "akun_1987", pos: [0, 0, -0.5], rotY: 0, clip: "idle", clipTime: t, lookTarget: [-0.3, 1.55, 3.0] },
          ],
          tGlobal,
        },
      };
    case "s09": {
      const walkX = lerp(-1.55, 0.95, p);
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1987,
          camPos: ease3([-2.05, 2.08, 4.25], [0.65, 1.58, 3.25], p, tGlobal, 0.007),
          camTarget: [lerp(-1.25, 0.85, easeInOutCubic(p)), 1.32, -0.4],
          fov: 37,
          dofStrength: 0.32,
          actors: [
            {
              id: "akun_1987",
              pos: [walkX, 0, -0.35],
              rotY: 1.38,
              clip: "walk",
              clipTime: t * 0.92,
              speaking: false,
              smile: 0.38,
              holdNotebook: true,
              lookTarget: [walkX + 1.5, 1.52, -0.35],
              blinkSeed: 4,
            },
            {
              id: "barber_1987",
              pos: [2.25, 0, -1.65],
              rotY: -0.45,
              clip: "idle",
              clipTime: t,
              lookTarget: [walkX, 1.50, -0.35],
              blinkSeed: 5,
            },
          ],
          tGlobal,
        },
      };
    }
    case "s10a": {
      // Dynamic Two-Angle Cut: Two-shot pitch -> OTS reaction as 1987 Auntie waves off & walks away
      const turnF = dl.v2_10_akun1.frames + 12;
      const walking = f >= turnF;
      const auntX = lerp(0.62, 2.05, walking ? easeInOutCubic((f - turnF) / Math.max(1, dur - turnF)) : 0);
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1987,
          camPos: !walking
            ? ease3([0.10, 1.54, 2.65], [0.22, 1.52, 2.25], f / turnF, tGlobal, 0.006)
            : ease3([-1.15, 1.56, 0.95], [-0.98, 1.54, 0.78], (f - turnF) / Math.max(1, dur - turnF), tGlobal, 0.006),
          camTarget: !walking ? [0.05, 1.42, -0.28] : [auntX * 0.7, 1.46, -0.26],
          fov: !walking ? 34 : 31,
          dofStrength: !walking ? 0.58 : 0.85,
          actors: [
            {
              id: "akun_1987",
              pos: [-0.65, 0, -0.3],
              rotY: 1.45,
              clip: "talk",
              clipTime: t,
              speaking: !walking,
              holdNotebook: true,
              lookTarget: [auntX, 1.52, -0.25],
              blinkSeed: 4,
            },
            {
              id: "finance_2009",
              pos: [auntX, 0, -0.25],
              rotY: walking ? 1.55 : -1.45,
              clip: walking ? "walk" : "idle",
              clipTime: walking ? (f - turnF) / REBIRTH_3D_FPS : t,
              speaking: walking && f < turnF + dl.v2_10_auntie.frames,
              lookTarget: walking ? [3.2, 1.50, -0.25] : [-0.65, 1.54, -0.3],
              blinkSeed: 6,
              topColorOverride: "#9c875e",
            },
          ],
          tGlobal,
        },
      };
    }
    case "s10b": {
      const turnF = dl.v2_10_akun2.frames + 12;
      const walking = f >= turnF;
      const girlX = lerp(0.68, 2.05, walking ? easeInOutCubic((f - turnF) / Math.max(1, dur - turnF)) : 0);
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1987,
          // Cut 1: Reverse OTS favoring A-Kun while he pitches; Cut 2: OTS favoring young woman as she brushes past!
          camPos: !walking
            ? ease3([1.02, 1.56, 1.15], [0.85, 1.54, 0.95], f / turnF, tGlobal, 0.005)
            : ease3([-1.18, 1.54, 1.25], [-0.95, 1.52, 1.02], (f - turnF) / Math.max(1, dur - turnF), tGlobal, 0.005),
          camTarget: !walking ? [-0.48, 1.48, -0.35] : [girlX * 0.72, 1.46, -0.30],
          fov: 32,
          dofStrength: 0.85,
          actors: [
            {
              id: "akun_1987",
              pos: [-0.7, 0, -0.35],
              rotY: 1.45,
              clip: "talk",
              clipTime: t,
              speaking: !walking,
              holdNotebook: true,
              lookTarget: [girlX, 1.52, -0.3],
              blinkSeed: 4,
            },
            {
              id: "finance_2009",
              pos: [girlX, 0, -0.3],
              rotY: walking ? 1.5 : -1.45,
              clip: walking ? "walk" : "dramatic_turn",
              clipTime: walking ? (f - turnF) / REBIRTH_3D_FPS : t,
              speaking: walking,
              lookTarget: walking ? [3.4, 1.50, -0.3] : [-0.7, 1.54, -0.35],
              blinkSeed: 7,
              topColorOverride: "#e2d9c5",
            },
          ],
          tGlobal,
        },
      };
    }
    case "s11": {
      // 4-Beat Shot/Reverse-Shot OTS Dialogue outside 红星理发店
      const bStart = dl.v2_11_akun1.frames + 10;
      const a2Start = bStart + dl.v2_11_barber1.frames + 6;
      const b2Start = a2Start + dl.v2_11_akun2.frames + 6;
      const akunSpk = f < bStart || (f >= a2Start && f < b2Start);
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1987,
          camPos: akunSpk
            ? ease3([0.92, 1.56, 1.05], [0.78, 1.54, 0.88], p, tGlobal, 0.005)
            : ease3([-0.92, 1.56, 1.05], [-0.78, 1.54, 0.88], p, tGlobal, 0.005),
          camTarget: [akunSpk ? -0.45 : 0.45, 1.48, -0.6],
          fov: 30,
          dofStrength: 0.92,
          actors: [
            {
              id: "akun_1987",
              pos: [-0.62, 0, -0.6],
              rotY: 1.45,
              clip: akunSpk ? "talk" : "idle",
              clipTime: t,
              speaking: akunSpk,
              holdNotebook: true,
              lookTarget: [0.62, 1.54, -0.6],
              blinkSeed: 4,
            },
            {
              id: "barber_1987",
              pos: [0.62, 0, -0.6],
              rotY: -1.45,
              clip: !akunSpk ? "talk" : "idle",
              clipTime: t,
              speaking: !akunSpk,
              lookTarget: [-0.62, 1.54, -0.6],
              blinkSeed: 5,
            },
          ],
          tGlobal,
        },
      };
    }
    case "s12": {
      // 1987 Public Hospital Plastic & Reconstructive Surgery corridor (`stage_1987_hospital`): Two-shot -> OTS on Surgeon
      const dStart = dl.v2_12_akun.frames + 10;
      const docSpk = f >= dStart;
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_hospital",
          lighting: LIGHT_1987_HOSP,
          camPos: !docSpk
            ? ease3([-0.15, 1.54, 2.22], [0.16, 1.52, 1.88], f / dStart, tGlobal, 0.005)
            : ease3([-0.86, 1.56, 0.98], [-0.70, 1.54, 0.78], (f - dStart) / Math.max(1, dur - dStart), tGlobal, 0.005),
          camTarget: !docSpk ? [0.02, 1.46, -0.15] : [0.48, 1.50, -0.15],
          fov: !docSpk ? 34 : 30,
          dofStrength: !docSpk ? 0.62 : 0.92,
          actors: [
            {
              id: "akun_1987",
              pos: [-0.62, 0, -0.15],
              rotY: 1.45,
              clip: !docSpk ? "talk" : "idle",
              clipTime: t,
              speaking: !docSpk,
              holdNotebook: true,
              lookTarget: [0.62, 1.54, -0.15],
              blinkSeed: 4,
            },
            {
              id: "doctor_1987",
              pos: [0.62, 0, -0.15],
              rotY: -1.45,
              clip: docSpk ? "talk" : "idle",
              clipTime: t,
              speaking: docSpk,
              lookTarget: [-0.62, 1.54, -0.15],
              blinkSeed: 8,
            },
          ],
          tGlobal,
        },
      };
    }
    case "s13":
      // Tight shallow-DOF MCU on Surgeon (crystal-clear glasses showing eyes & blinks!)
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_hospital",
          lighting: LIGHT_1987_HOSP,
          camPos: ease3([-0.08, 1.58, 1.02], [0.08, 1.57, 0.78], p, tGlobal, 0.004),
          camTarget: [0.58, 1.54, -0.15],
          fov: 28,
          dofStrength: 1.08,
          actors: [
            {
              id: "doctor_1987",
              pos: [0.58, 0, -0.15],
              rotY: -0.62,
              clip: "talk",
              clipTime: t,
              speaking: f > 8,
              lookTarget: [-0.35, 1.52, 0.45],
              blinkSeed: 8,
            },
            {
              id: "akun_1987",
              pos: [-0.68, 0, -0.15],
              rotY: 1.45,
              clip: "idle",
              clipTime: t,
              holdNotebook: true,
              lookTarget: [0.58, 1.54, -0.15],
              blinkSeed: 4,
            },
          ],
          tGlobal,
        },
      };
    case "s14":
      // 1987 Single-bulb rental study: A-Kun SEATED on wooden study chair (`z=-0.46`, eye-line `y=1.12m`) behind desk (`z=0.08`)
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_rental",
          lighting: LIGHT_RENTAL_NIGHT,
          camPos: ease3([0.52, 1.24, 1.18], [0.22, 1.18, 0.82], p, tGlobal, 0.004),
          camTarget: [0.0, 1.08, -0.46],
          fov: 30,
          dofStrength: 0.96,
          actors: [
            {
              id: "akun_1987",
              pos: [0.0, 0, -0.46],
              rotY: 0.12,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: f > 8,
              lookTarget: [0.05, 0.82, 0.08],
              blinkSeed: 4,
            },
          ],
          tGlobal,
        },
      };
    case "s15": {
      const b2Start = dl.v2_15_b1.frames + 10;
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1987,
          // Cut 1: 3-shot as passerby A speaks; Cut 2: tighter two-shot on passerby B (investor_1994) with A-Kun reacting in foreground-left!
          camPos:
            f < b2Start
              ? ease3([-0.15, 1.54, 3.25], [0.18, 1.50, 2.75], f / b2Start, tGlobal, 0.006)
              : ease3([-0.45, 1.54, 2.25], [-0.22, 1.52, 1.85], (f - b2Start) / Math.max(1, dur - b2Start), tGlobal, 0.005),
          camTarget: f < b2Start ? [0.22, 1.44, -0.42] : [0.95, 1.48, -0.48],
          fov: f < b2Start ? 36 : 33,
          dofStrength: f < b2Start ? 0.52 : 0.78,
          actors: [
            {
              id: "akun_1987",
              pos: [-0.85, 0, -0.4],
              rotY: 1.15,
              clip: "dramatic_turn",
              clipTime: Math.min(t, 1.8),
              lookTarget: [0.65, 1.52, -0.4],
              blinkSeed: 4,
            },
            {
              id: "barber_1987",
              pos: [0.55, 0, -0.35],
              rotY: -1.1,
              clip: "talk",
              clipTime: t,
              speaking: f < b2Start,
              lookTarget: [1.35, 1.52, -0.55],
              blinkSeed: 5,
            },
            {
              id: "investor_1994",
              pos: [1.35, 0, -0.55],
              rotY: -1.35,
              clip: "talk",
              clipTime: t + 0.5,
              speaking: f >= b2Start,
              lookTarget: [0.55, 1.52, -0.35],
              blinkSeed: 9,
            },
          ],
          tGlobal,
        },
      };
    }
    case "s16":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_watch_vortex",
          lighting: LIGHT_WATCH,
          camPos: [Math.sin(t * 0.8) * 0.36, 0.35, lerp(0.92, 0.64, easeInOutCubic(p))],
          camTarget: [0, 0.08, 0],
          fov: 27,
          dofStrength: 1.16,
          actors: [],
          props: [{ id: "prop_pocket_watch", pos: [0, 0.02, 0], rot: [0.55, t * 1.5, 0], scale: 1.6, watchSpinSpeed: 10.0 }],
          tGlobal,
        },
      };
    case "s17":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1994,
          camPos: ease3([-1.20, 1.56, 3.25], [0.16, 1.50, 2.05], p, tGlobal, 0.006),
          camTarget: [0.0, 1.46, -0.4],
          fov: 34,
          dofStrength: 0.68,
          actors: [
            {
              id: "akun_1994",
              pos: [0.0, 0, -0.4],
              rotY: 0.16,
              clip: "talk",
              clipTime: t,
              speaking: f > 36,
              smile: 0.68,
              lookTarget: [0.16, 1.50, 2.0],
              blinkSeed: 4,
            },
          ],
          tGlobal,
        },
      };
    case "s18": {
      // 1994 Warm Parents' Home Dinner (`stage_1994_home`): ALL 3 family members SEATED on wooden dining chairs around round dinner table!
      const f1 = dl.v2_18_akun1.frames + 12;
      const a2 = f1 + dl.v2_18_father1.frames + 6;
      const f2 = a2 + dl.v2_18_akun2.frames + 6;
      const akunSpk = f < f1 || (f >= a2 && f < f2);
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1994_home",
          lighting: LIGHT_1994,
          // Multi-angle cut: Warm family 3-shot (wide enough to hold A-Kun, Mother & Father comfortably!) -> Reverse OTS!
          camPos:
            f < f1
              ? ease3([-0.08, 1.38, 2.75], [0.10, 1.32, 2.42], f / f1, tGlobal, 0.005)
              : akunSpk
              ? ease3([0.82, 1.24, 0.92], [0.68, 1.22, 0.75], p, tGlobal, 0.004)
              : ease3([-0.82, 1.24, 0.92], [-0.68, 1.22, 0.75], p, tGlobal, 0.004),
          camTarget: f < f1 ? [-0.05, 1.06, -0.45] : akunSpk ? [-0.82, 1.08, -0.30] : [0.82, 1.08, -0.42],
          fov: f < f1 ? 36 : 30,
          dofStrength: f < f1 ? 0.58 : 0.92,
          actors: [
            {
              id: "akun_1994",
              pos: [-1.05, 0, -0.30],
              rotY: 1.35,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: akunSpk,
              lookTarget: [1.05, 1.10, -0.42],
              blinkSeed: 4,
            },
            {
              id: "doctor_1987",
              pos: [1.05, 0, -0.42],
              rotY: -1.25,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: !akunSpk,
              lookTarget: [-1.05, 1.10, -0.30],
              blinkSeed: 8,
              topColorOverride: "#5b6d80",
            },
            {
              id: "finance_2009",
              pos: [0.18, 0, -1.28],
              rotY: -0.15,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              lookTarget: [akunSpk ? -1.05 : 1.05, 1.10, -0.35],
              blinkSeed: 6,
              topColorOverride: "#8e6f64",
            },
          ],
          tGlobal,
        },
      };
    }
    case "s19": {
      const aStart = dl.v2_19_father1.frames + 10;
      const f2Start = aStart + dl.v2_19_akun.frames + 6;
      const mStart = f2Start + dl.v2_19_father2.frames + 6;
      const fatherSpk = f < aStart || (f >= f2Start && f < mStart);
      const motherSpk = f >= mStart;
      const akunSpk = !fatherSpk && !motherSpk;
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1994_home",
          lighting: LIGHT_1994,
          camPos: motherSpk
            ? ease3([-0.36, 1.22, 0.58], [-0.18, 1.18, 0.35], (f - mStart) / Math.max(1, dur - mStart), tGlobal, 0.004)
            : akunSpk
            ? ease3([0.78, 1.22, 0.78], [0.64, 1.20, 0.62], p, tGlobal, 0.004)
            : ease3([-0.68, 1.24, 0.92], [-0.48, 1.20, 0.72], p, tGlobal, 0.004),
          camTarget: motherSpk ? [0.18, 1.08, -1.28] : akunSpk ? [-0.88, 1.08, -0.30] : [0.85, 1.08, -0.42],
          fov: 30,
          dofStrength: 0.96,
          actors: [
            {
              id: "akun_1994",
              pos: [-1.05, 0, -0.30],
              rotY: 1.35,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: akunSpk,
              lookTarget: [motherSpk ? 0.18 : 1.05, 1.10, motherSpk ? -1.28 : -0.42],
              blinkSeed: 4,
            },
            {
              id: "doctor_1987",
              pos: [1.05, 0, -0.42],
              rotY: -1.25,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: fatherSpk,
              lookTarget: [-1.05, 1.10, -0.30],
              blinkSeed: 8,
              topColorOverride: "#5b6d80",
            },
            {
              id: "finance_2009",
              pos: [0.18, 0, -1.28],
              rotY: -0.15,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: motherSpk,
              lookTarget: [-1.05, 1.10, -0.30],
              blinkSeed: 6,
              topColorOverride: "#8e6f64",
            },
          ],
          tGlobal,
        },
      };
    }
    case "s20": {
      // 1994 Jiangnan Teahouse pitch: A-Kun & Investor SEATED on real wooden stools (`stool_top_3.5` at `(-1.06, 0.15)` & `stool_top_0.4` at `(1.06, -0.75)`)!
      const invStart = dl.v2_20_akun.frames + 10;
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1994_teahouse",
          lighting: LIGHT_1994,
          camPos:
            f < invStart
              ? ease3([0.48, 1.34, 2.55], [0.32, 1.28, 2.22], f / invStart, tGlobal, 0.005)
              : ease3([-0.82, 1.24, 0.85], [-0.64, 1.20, 0.62], (f - invStart) / Math.max(1, dur - invStart), tGlobal, 0.004),
          camTarget: f < invStart ? [-0.22, 1.06, -0.25] : [0.88, 1.08, -0.75],
          fov: f < invStart ? 35 : 29,
          dofStrength: f < invStart ? 0.62 : 0.98,
          actors: [
            {
              id: "akun_1994",
              pos: [-1.06, 0, 0.15],
              rotY: 1.98,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: f < invStart,
              holdNotebook: true,
              lookTarget: [1.06, 1.10, -0.75],
              blinkSeed: 4,
            },
            {
              id: "investor_1994",
              pos: [1.06, 0, -0.75],
              rotY: -1.16,
              seated: true,
              clip: "sit_talk",
              clipTime: t,
              speaking: f >= invStart,
              lookTarget: [-1.06, 1.10, 0.15],
              blinkSeed: 9,
            },
          ],
          tGlobal,
        },
      };
    }
    case "s21":
      // 1994 Late-night cost & policy audit SEATED at study desk (`stage_1987_rental`)
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_rental",
          lighting: LIGHT_RENTAL_NIGHT,
          camPos: ease3([-0.46, 1.24, 1.12], [0.16, 1.18, 0.78], p, tGlobal, 0.004),
          camTarget: [0.0, 1.08, -0.46],
          fov: 30,
          dofStrength: 0.96,
          actors: [
            {
              id: "akun_1994",
              pos: [0.0, 0, -0.46],
              rotY: 0.1,
              seated: true,
              clip: "check_watch",
              clipTime: t,
              speaking: f > 8,
              holdNotebook: true,
              lookTarget: [0.0, 0.82, 0.08],
              blinkSeed: 4,
            },
          ],
          tGlobal,
        },
      };
    case "s22":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1987_street",
          lighting: LIGHT_1994,
          camPos: ease3([-0.18, 1.50, 2.55], [0.36, 1.48, 1.95], p, tGlobal, 0.005),
          camTarget: [0.0, 1.44, -0.35],
          fov: 33,
          dofStrength: 0.76,
          actors: [
            {
              id: "akun_1994",
              pos: [0.0, 0, -0.35],
              rotY: 0.18,
              clip: "talk",
              clipTime: t,
              speaking: f > 8,
              holdNotebook: true,
              lookTarget: [0.35, 1.48, 1.9],
              blinkSeed: 4,
            },
          ],
          tGlobal,
        },
      };
    case "s23":
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_1994_home",
          lighting: { ...LIGHT_1994, keyIntensity: 1.55 },
          camPos: ease3([0.42, 1.24, 0.84], [0.18, 1.10, 0.54], p, tGlobal, 0.003),
          camTarget: [0.08, 0.78, -0.15],
          fov: 29,
          dofStrength: 1.12,
          actors: [],
          tGlobal,
        },
      };
    case "s24":
    default:
      return {
        key: activeKey,
        f,
        dur,
        state: {
          stageId: "stage_watch_vortex",
          lighting: LIGHT_WATCH,
          camPos: [Math.sin(t * 0.7) * 0.40, 0.36, lerp(0.94, 0.60, easeInOutCubic(p))],
          camTarget: [0, 0.08, 0],
          fov: 27,
          dofStrength: 1.18,
          actors: [],
          props: [{ id: "prop_pocket_watch", pos: [0, 0.02, 0], rot: [0.58, t * 1.4, 0], scale: 1.65, watchSpinSpeed: 11.0 }],
          tGlobal,
        },
      };
  }
}

function computeTransitionVeil(
  key: keyof typeof REBIRTH_3D_SHOT_DURS,
  f: number,
  dur: number,
  globalFrame: number
): { color: string; opacity: number } {
  if (globalFrame < 16) return { color: "#03060c", opacity: 1 - globalFrame / 16 };
  const remGlobal = REBIRTH_3D_EP01_FRAMES - globalFrame;
  if (remGlobal < 22) return { color: "#03060c", opacity: 1 - Math.max(0, remGlobal) / 22 };

  if ((key === "s03" || key === "s17") && f < 12) {
    return { color: "#bae6fd", opacity: (1 - f / 12) * 0.55 };
  }
  if (key === "s08" && Math.abs(f - 22) < 8) {
    return { color: "#fef3c7", opacity: (1 - Math.abs(f - 22) / 8) * 0.72 };
  }
  if ((key === "s14" || key === "s18" || key === "s23") && f < 10) {
    return { color: "#090705", opacity: (1 - f / 10) * 0.65 };
  }
  void dur;
  return { color: "#000000", opacity: 0 };
}

const FactCard: React.FC<{ fact: string }> = ({ fact }) => (
  <div
    style={{
      position: "absolute",
      top: 18,
      right: 28,
      zIndex: 25,
      background: "rgba(5,8,15,0.72)",
      border: "1px solid rgba(255,255,255,0.12)",
      backdropFilter: "blur(6px)",
      padding: "5px 14px",
      borderRadius: 4,
      color: "#E2E8F0",
      fontSize: 12.5,
      letterSpacing: 0.4,
      fontFamily: "Microsoft YaHei",
    }}
  >
    {fact}
  </div>
);

const SubBar: React.FC<{ speaker: string; text: string }> = ({ speaker, text }) => (
  <div
    style={{
      position: "absolute",
      bottom: 24,
      left: 72,
      right: 72,
      zIndex: 30,
      textAlign: "center",
      fontFamily: "Microsoft YaHei",
      pointerEvents: "none",
    }}
  >
    <span
      style={{
        display: "inline-block",
        padding: "4px 16px",
        color: "#F8FAFC",
        fontSize: 23,
        fontWeight: 700,
        letterSpacing: 0.7,
        textShadow: "0 2px 12px rgba(0,0,0,0.98), 0 0 4px rgba(0,0,0,0.96)",
      }}
    >
      <span style={{ color: "#7DD3FC", marginRight: 10, fontSize: 18 }}>{speaker}</span>
      {text}
    </span>
  </div>
);

export const Rebirth3DEp01Film: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const { key, f, dur, state } = evaluateShotState(globalFrame);
  const veil = computeTransitionVeil(key, f, dur, globalFrame);

  const dialogueTracks = [
    { from: START.s01 + 10, cue: dl.v2_01_supplier },
    { from: START.s01 + 16 + dl.v2_01_supplier.frames, cue: dl.v2_01_akun },
    { from: START.s02 + 8, cue: dl.v2_02_finance },
    { from: START.s02 + 16 + dl.v2_02_finance.frames, cue: dl.v2_02_akun },
    { from: START.s03 + 8, cue: dl.v2_03_akun },
    { from: START.s04 + 10, cue: dl.v2_04_akun },
    { from: START.s05 + 8, cue: dl.v2_05_akun },
    { from: START.s06 + 6, cue: dl.v2_06_sys },
    { from: START.s06 + 12 + dl.v2_06_sys.frames, cue: dl.v2_06_akun },
    { from: START.s07 + 6, cue: dl.v2_07_akun },
    { from: START.s09 + 8, cue: dl.v2_09_akun },
    { from: START.s10a + 6, cue: dl.v2_10_akun1 },
    { from: START.s10a + 12 + dl.v2_10_akun1.frames, cue: dl.v2_10_auntie },
    { from: START.s10b + 6, cue: dl.v2_10_akun2 },
    { from: START.s10b + 12 + dl.v2_10_akun2.frames, cue: dl.v2_10_girl },
    { from: START.s11 + 6, cue: dl.v2_11_akun1 },
    { from: START.s11 + 12 + dl.v2_11_akun1.frames, cue: dl.v2_11_barber1 },
    { from: START.s11 + 18 + dl.v2_11_akun1.frames + dl.v2_11_barber1.frames, cue: dl.v2_11_akun2 },
    { from: START.s11 + 24 + dl.v2_11_akun1.frames + dl.v2_11_barber1.frames + dl.v2_11_akun2.frames, cue: dl.v2_11_barber2 },
    { from: START.s12 + 6, cue: dl.v2_12_akun },
    { from: START.s12 + 12 + dl.v2_12_akun.frames, cue: dl.v2_12_doc1 },
    { from: START.s13 + 8, cue: dl.v2_13_doc2 },
    { from: START.s14 + 8, cue: dl.v2_14_akun },
    { from: START.s15 + 6, cue: dl.v2_15_b1 },
    { from: START.s15 + 12 + dl.v2_15_b1.frames, cue: dl.v2_15_b2 },
    { from: START.s16 + 8, cue: dl.v2_16_akun },
    { from: START.s17 + 36, cue: dl.v2_17_akun },
    { from: START.s18 + 6, cue: dl.v2_18_akun1 },
    { from: START.s18 + 12 + dl.v2_18_akun1.frames, cue: dl.v2_18_father1 },
    { from: START.s18 + 18 + dl.v2_18_akun1.frames + dl.v2_18_father1.frames, cue: dl.v2_18_akun2 },
    { from: START.s18 + 24 + dl.v2_18_akun1.frames + dl.v2_18_father1.frames + dl.v2_18_akun2.frames, cue: dl.v2_18_father2 },
    { from: START.s19 + 6, cue: dl.v2_19_father1 },
    { from: START.s19 + 12 + dl.v2_19_father1.frames, cue: dl.v2_19_akun },
    { from: START.s19 + 18 + dl.v2_19_father1.frames + dl.v2_19_akun.frames, cue: dl.v2_19_father2 },
    { from: START.s19 + 24 + dl.v2_19_father1.frames + dl.v2_19_akun.frames + dl.v2_19_father2.frames, cue: dl.v2_19_mother },
    { from: START.s20 + 6, cue: dl.v2_20_akun },
    { from: START.s20 + 12 + dl.v2_20_akun.frames, cue: dl.v2_20_inv },
    { from: START.s21 + 8, cue: dl.v2_21_akun },
    { from: START.s22 + 8, cue: dl.v2_22_akun },
    { from: START.s24 + 6, cue: dl.v2_24_akun1 },
    { from: START.s24 + 12 + dl.v2_24_akun1.frames, cue: dl.v2_24_sys },
    { from: START.s24 + 18 + dl.v2_24_akun1.frames + dl.v2_24_sys.frames, cue: dl.v2_24_akun2 },
  ];

  const sfxTracks = [
    { from: START.s01 + 2, cue: sx.sfx_landline_ring, vol: 0.72 },
    { from: START.s02 + dl.v2_02_finance.frames + dl.v2_02_akun.frames + 26, cue: sx.sfx_watch_three_ticks, vol: 0.9 },
    { from: START.s06 + 4, cue: sx.sfx_watch_three_ticks, vol: 0.55 },
    { from: START.s08 + 18, cue: sx.sfx_bicycle_bell, vol: 0.75 },
    { from: START.s16 + dl.v2_16_akun.frames + 4, cue: sx.sfx_watch_three_ticks, vol: 0.8 },
    { from: START.s24 + dl.v2_24_akun1.frames + dl.v2_24_sys.frames + 6, cue: sx.sfx_watch_three_ticks, vol: 0.85 },
  ];

  const bgmTracks = [
    { id: "bgm_act1_2009", file: "audio/rebirth_v2/bgm_2009_nocturne.mp3", from: START.s01, dur: START.s03 - START.s01, vol: 0.16 },
    { id: "bgm_act2_2026", file: "audio/rebirth_v2/bgm_2026_cyber_pulse.mp3", from: START.s03, dur: START.s08 + 22 - START.s03, vol: 0.15 },
    { id: "bgm_act3_1987", file: "audio/rebirth_v2/bgm_1987_morning.mp3", from: START.s08 + 22, dur: START.s16 - (START.s08 + 22), vol: 0.14 },
    { id: "bgm_act4_1994", file: "audio/rebirth_v2/bgm_1994_amber_home.mp3", from: START.s16, dur: REBIRTH_3D_EP01_FRAMES - START.s16, vol: 0.15 },
  ];

  return (
    <AbsoluteFill style={{ background: "#05080F" }}>
      <Cinema3DDirector state={state} />

      {veil.opacity > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: veil.color,
            opacity: veil.opacity,
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}

      {key === "s02" && f >= dl.v2_02_finance.frames + dl.v2_02_akun.frames + 32 && (
        <div
          style={{
            position: "absolute",
            top: 92,
            left: 0,
            right: 0,
            zIndex: 26,
            textAlign: "center",
            color: "#F8FAFC",
            fontSize: 42,
            fontWeight: 900,
            letterSpacing: 6,
            fontFamily: "Microsoft YaHei",
            textShadow: "0 4px 24px rgba(0,0,0,0.92), 0 0 22px rgba(56,189,248,0.45)",
          }}
        >
          重生之回到40年前做医美
        </div>
      )}
      {key === "s04" && (
        <div
          style={{
            position: "absolute",
            right: 82,
            top: 116,
            zIndex: 25,
            width: 364,
            background: "rgba(10,18,34,0.84)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(125,211,252,0.38)",
            borderRadius: 16,
            padding: "16px 18px",
            color: "#F1F5F9",
            fontFamily: "Microsoft YaHei",
            boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: "#7DD3FC" }}>医美行业交流群 (386)</div>
          {f > 6 && (
            <div style={{ background: "rgba(255,255,255,0.08)", padding: "8px 12px", borderRadius: 10, fontSize: 15 }}>
              群友甲：今年医美真的太难做了。
            </div>
          )}
          {f > 22 && (
            <div style={{ background: "rgba(255,255,255,0.08)", padding: "8px 12px", borderRadius: 10, fontSize: 15 }}>
              群友乙：以前随便开个店都赚钱。
            </div>
          )}
          {f > 38 && (
            <div style={{ background: "rgba(255,255,255,0.08)", padding: "8px 12px", borderRadius: 10, fontSize: 15 }}>
              群友丙：早十几年入行早财富自由了。
            </div>
          )}
        </div>
      )}
      {key === "s06" && (
        <div
          style={{
            position: "absolute",
            top: 104,
            left: 0,
            right: 0,
            zIndex: 25,
            textAlign: "center",
            color: "#7DD3FC",
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 8,
            fontFamily: "Microsoft YaHei",
            textShadow: "0 0 18px rgba(56,189,248,0.85)",
          }}
        >
          1987   1994   1997   2002   2009
        </div>
      )}
      {key === "s09" && <FactCard fact="史实字幕：1987年，中国修复重建外科相关学术组织举行筹备活动" />}
      {key === "s16" && (
        <div
          style={{
            position: "absolute",
            top: 110,
            left: 0,
            right: 0,
            zIndex: 25,
            textAlign: "center",
            color: "#7DD3FC",
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: 6,
            fontFamily: "Microsoft YaHei",
            textShadow: "0 0 18px rgba(56,189,248,0.85)",
          }}
        >
          1987  →  1994
        </div>
      )}
      {key === "s17" && <FactCard fact="史实字幕：1994年《医疗机构基本标准（试行）》发布" />}
      {key === "s23" && (
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 204,
            zIndex: 25,
            padding: "24px 32px",
            background: "rgba(246,238,223,0.95)",
            color: "#1c1917",
            border: "1px solid rgba(180,140,90,0.45)",
            borderRadius: 6,
            fontSize: 26,
            fontWeight: 800,
            lineHeight: 1.7,
            fontFamily: "Microsoft YaHei",
            boxShadow: "0 18px 48px rgba(0,0,0,0.68)",
            transform: "rotate(-2.5deg)",
          }}
        >
          工作辞了也别怕，
          <br />
          先回来吃饭。
        </div>
      )}
      {key === "s24" && (
        <>
          <div
            style={{
              position: "absolute",
              top: 108,
              left: 0,
              right: 0,
              zIndex: 25,
              textAlign: "center",
              color: "#7DD3FC",
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 4,
              fontFamily: "Microsoft YaHei",
              textShadow: "0 0 16px rgba(56,189,248,0.75)",
            }}
          >
            1994  →  1997 · 已追加启动资金
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 108,
              left: 0,
              right: 0,
              zIndex: 25,
              textAlign: "center",
              color: "#E2E8F0",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 2,
              fontFamily: "Microsoft YaHei",
              textShadow: "0 2px 12px rgba(0,0,0,0.9)",
            }}
          >
            3D 第一集 完 · 下集：《1997年，有钱也未必开得成》
          </div>
        </>
      )}

      {bgmTracks.map((b) => (
        <Sequence key={b.id} from={b.from} durationInFrames={b.dur}>
          <Audio src={staticFile(b.file)} volume={b.vol} />
        </Sequence>
      ))}

      {dialogueTracks.map((tr) => (
        <Sequence key={tr.cue.id} from={tr.from} durationInFrames={tr.cue.frames + 6}>
          <Audio src={staticFile(tr.cue.file)} volume={1.0} />
          <SubBar speaker={tr.cue.speaker} text={tr.cue.text} />
        </Sequence>
      ))}

      {sfxTracks.map((tr, i) => (
        <Sequence key={`sfx_${i}`} from={tr.from} durationInFrames={tr.cue.frames}>
          <Audio src={staticFile(tr.cue.file)} volume={tr.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
