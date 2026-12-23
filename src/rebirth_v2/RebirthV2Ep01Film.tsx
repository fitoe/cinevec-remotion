/**
 * 《重生之回到40年前做医美》V2 · 第一集完整版（镜 01–24 忠实原剧本，零删减）
 * Built strictly from scratch on Route 3 Dual Master Rigs:
 *   - WS/FS  -> `@cinevec/engine` `FullBodyRig` (hScale-invariant IK, grounded contact, matched stride)
 *   - MS/MCU -> `ParameterizedHalfBodyRig` (pure JSON skins, locked Z-order, guaranteed arms)
 *   - ECU    -> Dedicated macro pure-vector inserts
 * ZERO legacy `rebirth/` imports, ZERO black letterbox bars, ZERO corner debug badges.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  CinemaOpticsLayer,
  FullBodyRig,
  BrollShot,
  ExpositionMontage,
  ShotCamera,
  CharacterLOD,
  ShotFraming,
  RigAction,
  FilmLutPreset,
} from "@cinevec/engine";
import { ParameterizedHalfBodyRig, HalfBodyPose } from "../engine/rig/ParameterizedHalfBodyRig";
import type { MouthMood } from "../engine/rig/LipSync";
import timings from "../audio/rebirth-v2-ep01-timings.json";
import { V2_FULL_SKINS, V2_HALF_SKINS } from "./Ep01V2Skins";
import {
  V2Stage2009ClinicNight,
  V2Stage2026OfficeNight,
  V2Stage1987StreetMorning,
  V2Bicycles1987Layer,
  V2Stage1987Barbershop,
  V2Stage1987Hospital,
  V2Stage1994Street,
  V2Stage1994Dinner,
  V2Stage1994Teahouse,
  V2Stage1994Park,
} from "./Ep01V2Stages";
import {
  V2EcuLandlineRefunds,
  V2EcuMirrorGraying,
  V2EcuPocketWatch,
  V2EcuWechat2026,
  V2EcuBrokenPencilChart,
  V2EcuPolicyDocs1994,
  V2EcuFatherNoteColdRice,
} from "./Ep01V2ECUs";

export const V2_EP01_FPS = 24;
const FADE_T = 12;
const dl = timings.dialogue;
const sx = timings.sfx;

const PlanProp: React.FC = () => (
  <g transform="rotate(-14)">
    <rect x={0} y={-22} width={32} height={40} rx={2} fill="#f8f4e8" stroke="#1c2432" strokeWidth={2} />
    <line x1={6} y1={-12} x2={24} y2={-12} stroke="#1c2432" strokeWidth={2} />
    <line x1={6} y1={-4} x2={22} y2={-4} stroke="#1c2432" strokeWidth={2} />
  </g>
);

const BasketProp: React.FC = () => (
  <g transform="translate(0, 6)">
    <path d="M -14 0 L 14 0 L 10 22 L -10 22 Z" fill="#c8b078" stroke="#0e1a33" strokeWidth={1.8} />
    <line x1={-6} y1={0} x2={-9} y2={-14} stroke="#4d6b4a" strokeWidth={2.5} />
    <line x1={2} y1={0} x2={5} y2={-13} stroke="#4d6b4a" strokeWidth={2.5} />
  </g>
);

const SignboardProp: React.FC = () => (
  <g transform="translate(-8, -32)">
    <rect x={-16} y={-24} width={44} height={34} rx={2} fill="#F5EFE0" stroke="#0E1A33" strokeWidth={2.2} />
    <path d="M -8 -6 Q 6 -18 18 -6" fill="none" stroke="#0E1A33" strokeWidth={2.2} />
    <circle cx={6} cy={-2} r={2.5} fill="#0E1A33" />
  </g>
);

const V2ActorLOD: React.FC<{
  framing: ShotFraming;
  skinId: string;
  x: number;
  y: number;
  t: number;
  facing?: 1 | -1;
  fullAction?: RigAction;
  halfPose?: HalfBodyPose;
  speaking?: boolean;
  mood?: MouthMood;
  scale?: number;
  handProp?: React.ReactNode;
}> = ({ framing, skinId, x, y, t, facing = 1, fullAction = "idle", halfPose = "idle", speaking = false, mood, scale = 1, handProp }) => (
  <CharacterLOD
    framing={framing}
    renderFull={() => (
      <FullBodyRig
        x={x}
        groundY={y}
        facing={facing}
        t={t}
        action={fullAction}
        scale={1.08 * scale}
        speaking={speaking ? 0.82 : 0}
        handProp={handProp}
        skin={V2_FULL_SKINS[skinId]}
      />
    )}
    renderMedium={() => (
      <ParameterizedHalfBodyRig
        skin={V2_HALF_SKINS[skinId]}
        pose={halfPose}
        mood={mood}
        t={t}
        x={x}
        y={y}
        scale={1.3 * scale}
        flipX={facing === -1}
        speaking={speaking}
        seed={skinId.length + 3}
      />
    )}
    renderCloseup={() => (
      <ParameterizedHalfBodyRig
        skin={V2_HALF_SKINS[skinId]}
        pose={halfPose}
        mood={mood}
        t={t}
        x={x}
        y={y + 82}
        scale={1.68 * scale}
        flipX={facing === -1}
        speaking={speaking}
        seed={skinId.length + 3}
      />
    )}
  />
);

export const V2_EP01_SHOT_DURS = {
  s01: dl.v2_01_supplier.frames + dl.v2_01_akun.frames + 32,
  s02: dl.v2_02_finance.frames + dl.v2_02_akun.frames + 96,
  s03: dl.v2_03_akun.frames + 24,
  s04: dl.v2_04_akun.frames + 32,
  s05: dl.v2_05_akun.frames + 24,
  s06: dl.v2_06_sys.frames + dl.v2_06_akun.frames + 28,
  s07: dl.v2_07_akun.frames + 36,
  s08: 48,
  s09: dl.v2_09_akun.frames + 24,
  s10a: dl.v2_10_akun1.frames + dl.v2_10_auntie.frames + 36,
  s10b: dl.v2_10_akun2.frames + dl.v2_10_girl.frames + 42,
  s11: dl.v2_11_akun1.frames + dl.v2_11_barber1.frames + dl.v2_11_akun2.frames + dl.v2_11_barber2.frames + 36,
  s12: dl.v2_12_akun.frames + dl.v2_12_doc1.frames + 28,
  s13: dl.v2_13_doc2.frames + 36,
  s14: dl.v2_14_akun.frames + 32,
  s15: dl.v2_15_b1.frames + dl.v2_15_b2.frames + 34,
  s16: dl.v2_16_akun.frames + 42,
  s17: dl.v2_17_akun.frames + 64,
  s18: dl.v2_18_akun1.frames + dl.v2_18_father1.frames + dl.v2_18_akun2.frames + dl.v2_18_father2.frames + 36,
  s19: dl.v2_19_father1.frames + dl.v2_19_akun.frames + dl.v2_19_father2.frames + dl.v2_19_mother.frames + 36,
  s20: dl.v2_20_akun.frames + dl.v2_20_inv.frames + 30,
  s21: dl.v2_21_akun.frames + 28,
  s22: dl.v2_22_akun.frames + 28,
  s23: 76,
  s24: dl.v2_24_akun1.frames + dl.v2_24_sys.frames + dl.v2_24_akun2.frames + 56,
};

const ORDER: [keyof typeof V2_EP01_SHOT_DURS, boolean][] = [
  ["s01", false], ["s02", false],
  ["s03", true], ["s04", false], ["s05", false], ["s06", false], ["s07", false], ["s08", false],
  ["s09", true], ["s10a", false], ["s10b", false], ["s11", false], ["s12", false], ["s13", false], ["s14", false], ["s15", false], ["s16", false],
  ["s17", true], ["s18", false], ["s19", false], ["s20", false], ["s21", false], ["s22", false], ["s23", false], ["s24", false],
];

export const REBIRTH_V2_EP01_FRAMES = ORDER.reduce((acc, [k, hasFade]) => acc + V2_EP01_SHOT_DURS[k] - (hasFade ? FADE_T : 0), 0);

const START: Record<string, number> = {};
{
  let cur = 0;
  for (const [k, hasFade] of ORDER) {
    if (hasFade) cur -= FADE_T;
    START[k] = cur;
    cur += V2_EP01_SHOT_DURS[k];
  }
}

const FactCard: React.FC<{ fact: string }> = ({ fact }) => (
  <div style={{ position: "absolute", top: 18, right: 28, zIndex: 25, background: "rgba(5,8,15,0.68)", padding: "4px 12px", borderRadius: 4, color: "#CBD5E1", fontSize: 12, fontFamily: "Microsoft YaHei" }}>
    {fact}
  </div>
);

const SubBar: React.FC<{ speaker: string; text: string }> = ({ speaker, text }) => (
  <div style={{ position: "absolute", bottom: 22, left: 72, right: 72, zIndex: 30, textAlign: "center", fontFamily: "Microsoft YaHei", pointerEvents: "none" }}>
    <span style={{ display: "inline-block", padding: "4px 14px", color: "#F8FAFC", fontSize: 23, fontWeight: 700, letterSpacing: 0.6, textShadow: "0 2px 8px rgba(0,0,0,0.96), 0 0 3px rgba(0,0,0,0.95)" }}>
      <span style={{ color: "#7DD3FC", marginRight: 10, fontSize: 18 }}>{speaker}</span>
      {text}
    </span>
  </div>
);

export const RebirthV2Ep01Film: React.FC = () => {
  const globalFrame = useCurrentFrame();

  let eraLut: FilmLutPreset = "nolan_steel";
  let rayColor = "#8ed4ff";
  let halationColor = "#ffb86c";
  if (globalFrame >= START.s17) {
    eraLut = "kodak2383";
    rayColor = "#ffd89b";
    halationColor = "#ffaa5c";
  } else if (globalFrame >= START.s09) {
    eraLut = "retro_1987";
    rayColor = "#ffe8b8";
    halationColor = "#ffd280";
  }

  const mkShot = (key: keyof typeof V2_EP01_SHOT_DURS, node: (f: number, t: number, p: number) => React.ReactNode) => {
    const dur = V2_EP01_SHOT_DURS[key];
    const Comp: React.FC = () => {
      const f = useCurrentFrame();
      return <AbsoluteFill>{node(f, f / V2_EP01_FPS, Math.min(1, f / Math.max(1, dur)))}</AbsoluteFill>;
    };
    return <TransitionSeries.Sequence key={key} durationInFrames={dur}><Comp /></TransitionSeries.Sequence>;
  };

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
    { from: START.s17 + 44, cue: dl.v2_17_akun },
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
    { from: START.s08 + 6, cue: sx.sfx_bicycle_bell, vol: 0.75 },
    { from: START.s16 + dl.v2_16_akun.frames + 4, cue: sx.sfx_watch_three_ticks, vol: 0.8 },
    { from: START.s24 + dl.v2_24_akun1.frames + dl.v2_24_sys.frames + 6, cue: sx.sfx_watch_three_ticks, vol: 0.85 },
  ];

  return (
    <AbsoluteFill style={{ background: "#05080F" }}>
      <CinemaOpticsLayer
        frame={globalFrame}
        lut={eraLut}
        grain={0.06}
        godRays={0.34}
        lightX={360}
        lightY={80}
        rayColor={rayColor}
        halationColor={halationColor}
        halation={0.25}
        anamorphicFlare={0.16}
        flareColor={rayColor}
        vignette={0.42}
        bokehCount={10}
      >
        <TransitionSeries>
          {/* ACT 00 · 2009 PROLOGUE */}
          {mkShot("s01", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              {f < 42 ? (
                <V2EcuLandlineRefunds t={t} />
              ) : (
                <ShotCamera framing="MCU" focusX={540} focusY={360} progress={p}>
                  <V2Stage2009ClinicNight t={t} />
                  <V2ActorLOD framing="MCU" skinId="akun_2009" x={540} y={505} t={t} halfPose="phone_hold" speaking={f > dl.v2_01_supplier.frames + 14} />
                  <rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} />
                </ShotCamera>
              )}
            </svg>
          ))}
          {mkShot("s02", (f, t, p) => {
            const pFin = dl.v2_02_finance.frames + 12;
            const pAkun = pFin + dl.v2_02_akun.frames + 16;
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                {f < pFin ? (
                  <ShotCamera framing="MS" focusX={600} focusY={380} progress={p}>
                    <V2Stage2009ClinicNight t={t} doorOpen={interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" })} />
                    <V2ActorLOD framing="MS" skinId="akun_2009" x={390} y={505} t={t} halfPose="phone_hold" scale={0.95} />
                    <rect x={120} y={505} width={520} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} />
                    <V2ActorLOD framing="MS" skinId="finance_2009" x={interpolate(f, [0, 20], [1030, 820], { extrapolateRight: "clamp" })} y={565} t={t} speaking={f > 8} mood="shock" />
                  </ShotCamera>
                ) : f < pAkun ? (
                  <V2EcuMirrorGraying grayProgress={interpolate(f, [pFin, pAkun], [0.2, 0.9], { extrapolateRight: "clamp" })} />
                ) : (
                  <>
                    <V2EcuPocketWatch t={t} />
                    <text x={640} y={142} textAnchor="middle" fill="#E2E8F0" fontSize={36} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={3}>重生之回到40年前做医美</text>
                  </>
                )}
              </svg>
            );
          })}

          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

          {/* ACT 01 · 2026 HANGZHOU OFFICE */}
          {mkShot("s03", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <ShotCamera framing="MCU" focusX={520} focusY={360} progress={p}>
                <V2Stage2026OfficeNight t={t} />
                <V2ActorLOD framing="MCU" skinId="akun_2026" x={480} y={505} t={t} halfPose="talk" speaking={f > 8} />
                <rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} />
              </ShotCamera>
            </svg>
          ))}
          {mkShot("s04", (f, t) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <V2EcuWechat2026 />
              <text x={640} y={158} textAnchor="middle" fill="#0E1A33" fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">医美行业交流群 (386)</text>
              {f > 6 && <text x={504} y={248} fill="#0E1A33" fontSize={17} fontFamily="Microsoft YaHei">今年医美真的太难做了。</text>}
              {f > 22 && <text x={504} y={348} fill="#0E1A33" fontSize={17} fontFamily="Microsoft YaHei">以前随便开个店都赚钱。</text>}
              {f > 38 && <text x={504} y={448} fill="#0E1A33" fontSize={17} fontFamily="Microsoft YaHei">早十几年入行早财富自由了。</text>}
            </svg>
          ))}
          {mkShot("s05", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <ShotCamera framing="MS" focusX={540} focusY={360} progress={p}>
                <V2Stage2026OfficeNight t={t + 2} />
                <V2ActorLOD framing="MS" skinId="akun_2026" x={500} y={505} t={t} halfPose="idle" speaking={f > 8} />
                <rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} />
              </ShotCamera>
            </svg>
          ))}
          {mkShot("s06", (_, t) => <svg viewBox="0 0 1280 720" width="100%" height="100%"><V2EcuPocketWatch t={t} years /></svg>)}
          {mkShot("s07", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <ShotCamera framing="MCU" focusX={520} focusY={340} progress={p}>
                <V2Stage2026OfficeNight t={t + 4} />
                <V2ActorLOD framing="MCU" skinId="akun_2026" x={520} y={505} t={t} halfPose="talk" speaking={f > 4} mood="smile" />
                <rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} />
                <circle cx={640} cy={470} r={26} fill="#38BDF8" opacity={0.35 + Math.sin(t * 10) * 0.15} />
              </ShotCamera>
            </svg>
          ))}
          {mkShot("s08", (f) => (
            <>
              {f < 24 ? (
                <BrollShot kind="clock_passage" palette="night" />
              ) : (
                <svg viewBox="0 0 1280 720" width="100%" height="100%">
                  <rect x={0} y={0} width={1280} height={720} fill="#C8B078" />
                  <circle cx={640} cy={360} r={interpolate(f, [24, 48], [620, 0])} fill="#38BDF8" opacity={0.72} />
                </svg>
              )}
            </>
          ))}

          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

          {/* ACT 02 · 1987 */}
          {mkShot("s09", (f, t, p) => (
            <>
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="FS" progress={p}>
                  <V2Stage1987StreetMorning t={t} />
                  <V2Bicycles1987Layer t={t} count={8} />
                  <V2ActorLOD
                    framing="FS"
                    skinId="akun_1987"
                    x={interpolate(f, [0, V2_EP01_SHOT_DURS.s09], [280, 660], { extrapolateRight: "clamp" })}
                    y={648}
                    t={t * 0.85}
                    fullAction="walk"
                    speaking={false}
                    handProp={<PlanProp />}
                  />
                </ShotCamera>
              </svg>
              <FactCard fact="史实字幕：1987年，中国修复重建外科相关学术组织举行筹备活动" />
            </>
          ))}
          {mkShot("s10a", (f, t, p) => {
            const turnF = dl.v2_10_akun1.frames + 14;
            const walking = f >= turnF;
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="FS" progress={p}>
                  <V2Stage1987StreetMorning t={t} />
                  <V2Bicycles1987Layer t={t} count={7} />
                  <V2ActorLOD framing="FS" skinId="akun_1987" x={420} y={650} t={t} fullAction="offer" speaking={!walking} handProp={<PlanProp />} />
                  <FullBodyRig
                    x={770 + interpolate(f, [turnF, V2_EP01_SHOT_DURS.s10a], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                    groundY={650}
                    facing={walking ? 1 : -1}
                    t={walking ? (f - turnF) / V2_EP01_FPS : t}
                    action={walking ? "walk" : "idle"}
                    scale={1.08}
                    speaking={walking && f < turnF + dl.v2_10_auntie.frames ? 0.8 : 0}
                    handProp={<BasketProp />}
                    skin={V2_FULL_SKINS.auntie_1987}
                  />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s10b", (f, t, p) => {
            const turnF = dl.v2_10_akun2.frames + 12;
            const walking = f >= turnF;
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="FS" progress={p}>
                  <V2Stage1987StreetMorning t={t + 5} />
                  <V2Bicycles1987Layer t={t + 5} count={7} />
                  <V2ActorLOD framing="FS" skinId="akun_1987" x={410} y={650} t={t} fullAction="talk" speaking={!walking} handProp={<PlanProp />} />
                  <FullBodyRig
                    x={790 + interpolate(f, [turnF, V2_EP01_SHOT_DURS.s10b], [0, 105], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                    groundY={650}
                    facing={walking ? 1 : -1}
                    t={walking ? (f - turnF) / V2_EP01_FPS : t}
                    action={walking ? "walk" : "idle"}
                    scale={1.06}
                    speaking={walking ? 0.8 : 0}
                    skin={V2_FULL_SKINS.girl_1987}
                  />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s11", (f, t, p) => {
            const bStart = dl.v2_11_akun1.frames + 10;
            const a2Start = bStart + dl.v2_11_barber1.frames + 6;
            const b2Start = a2Start + dl.v2_11_akun2.frames + 6;
            const akunSpk = f < bStart || (f >= a2Start && f < b2Start);
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="MS" focusX={620} focusY={380} progress={p}>
                  <V2Stage1987Barbershop t={t} />
                  <V2ActorLOD framing="MS" skinId="akun_1987" x={430} y={540} t={t} halfPose={akunSpk ? "talk" : "awkward_freeze"} speaking={akunSpk} />
                  <V2ActorLOD framing="MS" skinId="barber_1987" x={810} y={540} t={t} halfPose={!akunSpk ? "talk" : "idle"} speaking={!akunSpk} mood="worried" />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s12", (f, t, p) => {
            const dStart = dl.v2_12_akun.frames + 10;
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="MS" focusX={620} focusY={380} progress={p}>
                  <V2Stage1987Hospital t={t} />
                  <V2ActorLOD framing="MS" skinId="akun_1987" x={430} y={565} t={t} halfPose={f < dStart ? "talk" : "awkward_freeze"} speaking={f < dStart} />
                  <V2ActorLOD framing="MS" skinId="doctor_1987" x={810} y={565} t={t} halfPose={f >= dStart ? "talk" : "idle"} speaking={f >= dStart} />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s13", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <ShotCamera framing="MCU" focusX={640} focusY={360} progress={p}>
                <V2Stage1987Hospital t={t + 4} />
                <V2ActorLOD framing="MCU" skinId="doctor_1987" x={640} y={555} t={t} halfPose="talk" speaking={f > 8} mood="neutral" />
              </ShotCamera>
            </svg>
          ))}
          {mkShot("s14", (_, t) => <svg viewBox="0 0 1280 720" width="100%" height="100%"><V2EcuBrokenPencilChart t={t} /></svg>)}
          {mkShot("s15", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <ShotCamera framing="FS" progress={p}>
                <V2Stage1987StreetMorning t={t + 12} />
                <V2Bicycles1987Layer t={t + 12} count={7} />
                <V2ActorLOD framing="FS" skinId="akun_1987" x={410} y={650} t={t} fullAction="bow" handProp={<SignboardProp />} />
                <V2ActorLOD framing="FS" skinId="bystander_1987" x={760} y={650} t={t} facing={-1} fullAction="point" speaking={f < dl.v2_15_b1.frames + 10} />
                <V2ActorLOD framing="FS" skinId="bystander2_1987" x={910} y={650} t={t} facing={-1} fullAction="talk" speaking={f >= dl.v2_15_b1.frames + 10} />
              </ShotCamera>
            </svg>
          ))}
          {mkShot("s16", (_, t) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <V2EcuPocketWatch t={t} />
              <text x={640} y={148} textAnchor="middle" fill="#7DD3FC" fontSize={32} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={4}>1987  →  1994</text>
            </svg>
          ))}

          <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

          {/* ACT 03 · 1994 */}
          {mkShot("s17", (f, t, p) => (
            <>
              {f < 40 ? (
                <ExpositionMontage
                  mode="newspaper_flash"
                  masthead="1994年 · 南方都市画报"
                  headline="美容整形专刊走红街头"
                  subhead="寻呼机响起、烫发美容招牌林立，大众开始听说“医疗美容”"
                />
              ) : (
                <svg viewBox="0 0 1280 720" width="100%" height="100%">
                  <ShotCamera framing="FS" progress={p}>
                    <V2Stage1994Street t={t} />
                    <V2ActorLOD framing="FS" skinId="akun_1994" x={520} y={648} t={t} fullAction="talk" speaking={f > 44} />
                  </ShotCamera>
                </svg>
              )}
              <FactCard fact="史实字幕：1994年《医疗机构基本标准（试行）》发布" />
            </>
          ))}
          {mkShot("s18", (f, t, p) => {
            const f1 = dl.v2_18_akun1.frames + 12;
            const a2 = f1 + dl.v2_18_father1.frames + 6;
            const f2 = a2 + dl.v2_18_akun2.frames + 6;
            const akunSpk = f < f1 || (f >= a2 && f < f2);
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="MS" focusX={640} focusY={380} progress={p}>
                  <V2Stage1994Dinner t={t} />
                  <V2ActorLOD framing="MS" skinId="akun_1994" x={410} y={525} t={t} halfPose={akunSpk ? "talk" : "idle"} speaking={akunSpk} scale={0.94} />
                  <V2ActorLOD framing="MS" skinId="father_1994" x={720} y={525} t={t} halfPose={!akunSpk ? "talk" : "idle"} speaking={!akunSpk} scale={0.96} mood={f >= f2 ? "shock" : "worried"} />
                  <V2ActorLOD framing="MS" skinId="mother_1994" x={920} y={525} t={t} halfPose="idle" scale={0.94} mood="worried" />
                  <rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke="#0E1A33" strokeWidth={3} />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s19", (f, t, p) => {
            const aStart = dl.v2_19_father1.frames + 10;
            const f2Start = aStart + dl.v2_19_akun.frames + 6;
            const mStart = f2Start + dl.v2_19_father2.frames + 6;
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="MCU" focusX={660} focusY={360} progress={p}>
                  <V2Stage1994Dinner t={t + 3} />
                  <V2ActorLOD framing="MCU" skinId="father_1994" x={500} y={530} t={t} scale={1.04} speaking={f < aStart || (f >= f2Start && f < mStart)} mood="shock" />
                  <V2ActorLOD framing="MCU" skinId="mother_1994" x={820} y={530} t={t} scale={0.98} speaking={f >= mStart} mood="worried" />
                  <rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke="#0E1A33" strokeWidth={3} />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s20", (f, t, p) => {
            const invStart = dl.v2_20_akun.frames + 10;
            return (
              <svg viewBox="0 0 1280 720" width="100%" height="100%">
                <ShotCamera framing="MS" focusX={640} focusY={370} progress={p}>
                  <V2Stage1994Teahouse />
                  <V2ActorLOD framing="MS" skinId="akun_1994" x={430} y={520} t={t} halfPose={f < invStart ? "talk" : "awkward_freeze"} speaking={f < invStart} scale={0.96} />
                  <V2ActorLOD framing="MS" skinId="investor_1994" x={820} y={520} t={t} halfPose={f >= invStart ? "three_fingers" : "idle"} speaking={f >= invStart} scale={1.02} />
                  <rect x={200} y={505} width={880} height={155} fill="#4F3820" stroke="#0E1A33" strokeWidth={3} />
                </ShotCamera>
              </svg>
            );
          })}
          {mkShot("s21", () => <svg viewBox="0 0 1280 720" width="100%" height="100%"><V2EcuPolicyDocs1994 /></svg>)}
          {mkShot("s22", (f, t, p) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <ShotCamera framing="FS" progress={p}>
                <V2Stage1994Park t={t} />
                <V2ActorLOD framing="FS" skinId="akun_1994" x={640} y={635} t={t} fullAction="bow" speaking={f > 8} handProp={<PlanProp />} />
              </ShotCamera>
            </svg>
          ))}
          {mkShot("s23", () => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <V2EcuFatherNoteColdRice />
              <text x={445} y={310} textAnchor="middle" fill="#0E1A33" fontSize={26} fontWeight={800} fontFamily="Microsoft YaHei">工作辞了也别怕，</text>
              <text x={445} y={360} textAnchor="middle" fill="#0E1A33" fontSize={26} fontWeight={800} fontFamily="Microsoft YaHei">先回来吃饭。</text>
            </svg>
          ))}
          {mkShot("s24", (_, t) => (
            <svg viewBox="0 0 1280 720" width="100%" height="100%">
              <V2EcuPocketWatch t={t} />
              <text x={640} y={145} textAnchor="middle" fill="#7DD3FC" fontSize={30} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={4}>1994  →  1997 · 已追加启动资金</text>
              <text x={640} y={592} textAnchor="middle" fill="#E2E8F0" fontSize={22} fontWeight={700} fontFamily="Microsoft YaHei" letterSpacing={2}>V2 第一集 完 · 下集：《1997年，有钱也未必开得成》</text>
            </svg>
          ))}
        </TransitionSeries>
      </CinemaOpticsLayer>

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
