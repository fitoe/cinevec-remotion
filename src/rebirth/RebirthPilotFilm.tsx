import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { CinemaOpticsLayer } from "@cinevec/engine";
import timings from "../audio/rebirth-pilot-timings.json";
import {
  AkunPuppet,
  Finance2009Puppet,
  Auntie1987Puppet,
  YoungWomen1987Puppet,
} from "./ComicPuppets";
import {
  Stage2009ClinicNight,
  Stage1987StreetMorning,
  Stage2002OfficeCrtNight,
} from "./ComicStages";
import {
  EcuPocketWatch,
  EcuLandlineRefunds2009,
  EcuMirrorGraying,
  EcuCrtAdCopy2002,
} from "./ComicECUs";

export const REBIRTH_FPS = 24;

// Audio-First Shot Durations (frames @ 24fps), padded around real probed TTS + breathing beats
const D = {
  // Act 00 Prologue (2009)
  p01: 86,  // 3.6s — Landline ringing ECU + hand reaches in (silent visual beat)
  p02: 248, // 10.3s — Supplier phone urgent (155f) + A-Kun reply (81f)
  p03: 118, // 4.9s — Finance bursts in with ledgers (105f)
  p04: 108, // 4.5s — Mirror graying temples ECU + A-Kun line (71f)
  p05: 138, // 5.75s — Pocket watch 3 metallic ticks + cyan pulse + Title Card (silent visual beat)
  // Test A (1987 Shot 10)
  tA01: 116, // 4.8s — 1987 Street + A-Kun offers plan to Auntie (98f)
  tA02: 66,  // 2.75s — Auntie reaction "我家有镜子" (44f)
  tA03: 214, // 8.9s — A-Kun pitches Young Women (169f) + Girl "医疗什么？" (34f)
  tA04: 72,  // 3.0s — Slow push on A-Kun awkward freeze + bicycle bell (silent beat)
  // Test B (2002 Shot 38)
  tB01: 78,  // 3.25s — 2002 midnight CRT office dolly (silent beat)
  tB02: 122, // 5.1s — Native CRT screen typing/deleting ECU + A-Kun line (105f)
  tB03: 88,  // 3.65s — Quote sheet hesitation + rubs forehead (silent beat)
  // Test C (2009 Shot 54)
  tC01: 78,  // 3.25s — Return to 2009 desk & phone ring (silent beat)
  tC02: 96,  // 4.0s — Mirror graying temples ECU + "我带着四十年后的经验回来……" (73f)
  tC03: 126, // 5.25s — Slumps into chair + "市场是做起来了，账却没看明白。" (97f) + silence tail
};

const FADE_T = 12; // 0.5s cross-dissolve between the 4 scenes (3 fades total)
const SHOT_LIST = Object.values(D);
export const REBIRTH_PILOT_FRAMES = SHOT_LIST.reduce((a, b) => a + b, 0) - 3 * FADE_T;

// Exact global start frames of each shot (accounting for the 3 cross-dissolves)
const START = (() => {
  const s: Record<string, number> = {};
  let cur = 0;
  const order: [keyof typeof D, boolean][] = [
    ["p01", false],
    ["p02", false],
    ["p03", false],
    ["p04", false],
    ["p05", false],
    ["tA01", true],
    ["tA02", false],
    ["tA03", false],
    ["tA04", false],
    ["tB01", true],
    ["tB02", false],
    ["tB03", false],
    ["tC01", true],
    ["tC02", false],
    ["tC03", false],
  ];
  for (const [k, hasFade] of order) {
    if (hasFade) cur -= FADE_T;
    s[k] = cur;
    cur += D[k];
  }
  return s;
})();

// Production-grade full-bleed 16:9: NO black letterbox bars and NO top-left scene/shot debug badges.
const LetterboxOverlay: React.FC<{ badge?: string; eraColor?: string }> = () => null;

const CinemaSubtitle: React.FC<{ speaker: string; text: string }> = ({ speaker, text }) => (
  <div
    style={{
      position: "absolute",
      bottom: 22,
      left: 80,
      right: 80,
      zIndex: 30,
      textAlign: "center",
      fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      pointerEvents: "none",
    }}
  >
    <span
      style={{
        display: "inline-block",
        padding: "4px 14px",
        color: "#F8FAFC",
        fontSize: 23,
        fontWeight: 700,
        letterSpacing: 0.8,
        textShadow: "0 2px 8px rgba(0,0,0,0.96), 0 0 3px rgba(0,0,0,0.95)",
      }}
    >
      <span style={{ color: "#7DD3FC", marginRight: 10, fontSize: 18 }}>{speaker}</span>
      {text}
    </span>
  </div>
);

/* ==================== INDIVIDUAL CINEMA SHOTS ==================== */

const ShotP01: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const zoom = interpolate(f, [0, D.p01], [1.0, 1.14]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
          <EcuLandlineRefunds2009 t={t} />
        </g>
      </svg>
      <LetterboxOverlay badge="序幕 · 2009年 凌晨两点 · 某医美机构" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

const ShotP02: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const akunSpeaking = f >= 162 && f < 162 + timings.dialogue.rb_p02_akun.frames;
  const supplierSpeaking = f >= 4 && f < 4 + timings.dialogue.rb_p02_supplier.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage2009ClinicNight t={t} doorOpen={0} />
        <AkunPuppet era="2009_night" pose="phone_hold" t={t} x={540} y={505} scale={1.36} grayTemple={0.3} speaking={akunSpeaking} />
        {/* Foreground Desk Lip so A-Kun sits naturally behind desk */}
        <rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} />
        <rect x={120} y={505} width={760} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} />
        {/* Incoming phone voice ink shockwaves when supplier shouts */}
        {supplierSpeaking && (
          <g transform="translate(650, 290)" fill="none" stroke="#B83B3B" strokeWidth={3.5} opacity={0.75 + Math.sin(t * 28) * 0.2}>
            <path d="M 0 0 L 22 -12 L 18 4 L 38 -6" />
            <path d="M 4 22 L 28 24 L 22 36 L 44 38" />
          </g>
        )}
      </svg>
      <LetterboxOverlay badge="序幕 · 2009年 凌晨两点" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

const ShotP03: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const doorOpen = interpolate(f, [0, 16], [0, 1], { extrapolateRight: "clamp" });
  const finX = interpolate(f, [0, 22], [1040, 820], { extrapolateRight: "clamp" });
  const finSpeaking = f >= 10 && f < 10 + timings.dialogue.rb_p03_finance.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage2009ClinicNight t={t} doorOpen={doorOpen} />
        <AkunPuppet era="2009_night" pose="phone_hold" t={t} x={390} y={505} scale={1.25} grayTemple={0.45} />
        <rect x={120} y={505} width={520} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} />
        <rect x={120} y={505} width={520} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} />
        <Finance2009Puppet t={t} x={finX} y={575} scale={1.28} speaking={finSpeaking} />
      </svg>
      <LetterboxOverlay badge="序幕 · 2009年 凌晨两点" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

const ShotP04: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const zoom = interpolate(f, [0, D.p04], [1.0, 1.18]);
  const akunSpeaking = f >= 18 && f < 18 + timings.dialogue.rb_p04_akun.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
          <EcuMirrorGraying t={t} grayStart={0.2} speaking={akunSpeaking} />
        </g>
      </svg>
      <LetterboxOverlay badge="序幕 · 2009年 凌晨两点" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

const ShotP05: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <EcuPocketWatch t={t} showTitle />
      </svg>
      <LetterboxOverlay />
    </AbsoluteFill>
  );
};

const ShotTA01: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const panX = interpolate(f, [0, D.tA01], [-22, 14]);
  const akunSpeaking = f >= 12 && f < 12 + timings.dialogue.rb_tA01_akun.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(${panX}, 0)`}>
          <Stage1987StreetMorning t={t} />
          <AkunPuppet era="1987" pose="confident_offer" t={t} x={430} y={585} scale={1.26} speaking={akunSpeaking} />
          <Auntie1987Puppet t={t} x={790} y={585} scale={1.22} waving={false} />
        </g>
      </svg>
      <LetterboxOverlay badge="测试镜 A · 1987年 清晨 · 省会老街（镜10）" eraColor="#C8B078" />
    </AbsoluteFill>
  );
};

const ShotTA02: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const walkAway = interpolate(f, [28, D.tA02], [0, 140], { extrapolateLeft: "clamp" });
  const auntieSpeaking = f >= 8 && f < 8 + timings.dialogue.rb_tA02_auntie.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage1987StreetMorning t={t + 4.8} />
        <AkunPuppet era="1987" pose="awkward_freeze" t={t} x={360} y={595} scale={1.32} />
        <Auntie1987Puppet t={t} x={740 + walkAway} y={590} scale={1.32} waving speaking={auntieSpeaking} />
      </svg>
      <LetterboxOverlay badge="测试镜 A · 1987年 清晨（镜10）" eraColor="#C8B078" />
    </AbsoluteFill>
  );
};

const ShotTA03: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const retreat = interpolate(f, [155, D.tA03], [0, 180], { extrapolateLeft: "clamp" });
  const akunSpeaking = f >= 6 && f < 6 + timings.dialogue.rb_tA03_akun.frames;
  const girlSpeaking = f >= 176 && f < 176 + timings.dialogue.rb_tA03_girl.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage1987StreetMorning t={t + 7.5} />
        <AkunPuppet era="1987" pose="talk_urgent" t={t} x={410} y={588} scale={1.26} speaking={akunSpeaking} />
        <YoungWomen1987Puppet t={t} x={800 + retreat} y={588} scale={1.24} speaking={girlSpeaking} />
      </svg>
      <LetterboxOverlay badge="测试镜 A · 1987年 清晨（镜10）" eraColor="#C8B078" />
    </AbsoluteFill>
  );
};

const ShotTA04: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const zoom = interpolate(f, [0, D.tA04], [1.0, 1.32]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(640,380) scale(${zoom}) translate(-640,-380)`}>
          <Stage1987StreetMorning t={t + 16.5} />
          <AkunPuppet era="1987" pose="awkward_freeze" t={t} x={640} y={595} scale={1.42} />
        </g>
      </svg>
      <LetterboxOverlay badge="测试镜 A · 1987年 清晨（镜10）" eraColor="#C8B078" />
    </AbsoluteFill>
  );
};

const ShotTB01: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const dollyX = interpolate(f, [0, D.tB01], [24, -18]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(${dollyX}, 0)`}>
          <Stage2002OfficeCrtNight t={t} />
          <AkunPuppet era="2002_night" pose="calm" t={t} x={560} y={565} scale={1.32} />
        </g>
      </svg>
      <LetterboxOverlay badge="测试镜 B · 2002年 深夜 · 老板办公室（镜38）" eraColor="#2C7BE5" />
    </AbsoluteFill>
  );
};

const ShotTB02: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <EcuCrtAdCopy2002 t={t} />
      </svg>
      <LetterboxOverlay badge="测试镜 B · 2002年 深夜（镜38）" eraColor="#2C7BE5" />
    </AbsoluteFill>
  );
};

const ShotTB03: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const zoom = interpolate(f, [0, D.tB03], [1.0, 1.15]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
          <Stage2002OfficeCrtNight t={t + 8.4} />
          <AkunPuppet era="2002_night" pose="rub_forehead" t={t} x={565} y={575} scale={1.38} />
        </g>
      </svg>
      <LetterboxOverlay badge="测试镜 B · 2002年 深夜（镜38）" eraColor="#2C7BE5" />
    </AbsoluteFill>
  );
};

const ShotTC01: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const doorOpen = interpolate(f, [32, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const finX = interpolate(f, [34, 58], [1050, 845], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage2009ClinicNight t={t} doorOpen={doorOpen} />
        <AkunPuppet era="2009_night" pose="phone_hold" t={t} x={430} y={565} scale={1.32} grayTemple={0.75} />
        {f >= 32 && <Finance2009Puppet t={t} x={finX} y={575} scale={1.25} />}
      </svg>
      <LetterboxOverlay badge="测试镜 C · 2009年 凌晨两点 · 回到序幕（镜54）" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

const ShotTC02: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const zoom = interpolate(f, [0, D.tC02], [1.0, 1.22]);
  const akunSpeaking = f >= 12 && f < 12 + timings.dialogue.rb_tC02_akun.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
          <EcuMirrorGraying t={t} grayStart={0.6} speaking={akunSpeaking} />
        </g>
      </svg>
      <LetterboxOverlay badge="测试镜 C · 2009年 回到序幕（镜54）" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

const ShotTC03: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / REBIRTH_FPS;
  const zoom = interpolate(f, [0, D.tC03], [1.14, 1.0]);
  const akunSpeaking = f >= 8 && f < 8 + timings.dialogue.rb_tC03_akun.frames;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
          <Stage2009ClinicNight t={t + 7.2} doorOpen={0.2} />
          <AkunPuppet era="2009_night" pose="slump_chair" t={t} x={560} y={518} scale={1.32} grayTemple={1.0} speaking={akunSpeaking} />
          <rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} />
          <rect x={120} y={505} width={760} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} />
        </g>
      </svg>
      <LetterboxOverlay badge="测试镜 C · 2009年 回到序幕（镜54）" eraColor="#B8D4E3" />
    </AbsoluteFill>
  );
};

/* ==================== MAIN MULTI-TRACK FILM ==================== */

export const RebirthPilotFilm: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const dl = timings.dialogue;
  const sx = timings.sfx;

  const dialogueTracks = [
    { from: START.p02 + 4, cue: dl.rb_p02_supplier },
    { from: START.p02 + 162, cue: dl.rb_p02_akun },
    { from: START.p03 + 10, cue: dl.rb_p03_finance },
    { from: START.p04 + 18, cue: dl.rb_p04_akun },
    { from: START.tA01 + 12, cue: dl.rb_tA01_akun },
    { from: START.tA02 + 8, cue: dl.rb_tA02_auntie },
    { from: START.tA03 + 6, cue: dl.rb_tA03_akun },
    { from: START.tA03 + 176, cue: dl.rb_tA03_girl },
    { from: START.tB02 + 10, cue: dl.rb_tB02_akun },
    { from: START.tC02 + 12, cue: dl.rb_tC02_akun },
    { from: START.tC03 + 8, cue: dl.rb_tC03_akun },
  ];

  const sfxTracks = [
    { from: START.p01 + 4, cue: sx.sfx_landline_ring, vol: 0.72 },
    { from: START.p05 + 6, cue: sx.sfx_watch_three_ticks, vol: 0.92 },
    { from: START.tA01 + 2, cue: sx.sfx_bicycle_bell, vol: 0.55 },
    { from: START.tA04 + 14, cue: sx.sfx_bicycle_bell, vol: 0.62 },
    { from: START.tB02 + 2, cue: sx.sfx_crt_keys_clock, vol: 0.65 },
    { from: START.tC01 + 4, cue: sx.sfx_landline_ring, vol: 0.62 },
  ];

  return (
    <AbsoluteFill style={{ background: "#05080F" }}>
      <CinemaOpticsLayer
        frame={globalFrame}
        lut="noir_gothic"
        grain={0.055}
        godRays={0.32}
        lightX={640}
        lightY={90}
        rayColor="#8ed4ff"
        halationColor="#ffb86c"
        halation={0.26}
        anamorphicFlare={0.18}
        flareColor="#62d2ff"
        vignette={0.44}
        bokehCount={10}
      >
        {/* Visual Multi-Shot Track with Cinema Cross-Dissolves between Eras */}
        <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={D.p01}><ShotP01 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.p02}><ShotP02 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.p03}><ShotP03 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.p04}><ShotP04 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.p05}><ShotP05 /></TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

        <TransitionSeries.Sequence durationInFrames={D.tA01}><ShotTA01 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tA02}><ShotTA02 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tA03}><ShotTA03 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tA04}><ShotTA04 /></TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

        <TransitionSeries.Sequence durationInFrames={D.tB01}><ShotTB01 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tB02}><ShotTB02 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tB03}><ShotTB03 /></TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

        <TransitionSeries.Sequence durationInFrames={D.tC01}><ShotTC01 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tC02}><ShotTC02 /></TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={D.tC03}><ShotTC03 /></TransitionSeries.Sequence>
        </TransitionSeries>
      </CinemaOpticsLayer>

      {/* Decoupled Audio-First Dialogue & Subtitle Tracks */}
      {dialogueTracks.map((tr) => (
        <Sequence key={tr.cue.id} from={tr.from} durationInFrames={tr.cue.frames + 6}>
          <Audio src={staticFile(tr.cue.file)} volume={1.0} />
          <CinemaSubtitle speaker={tr.cue.speaker} text={tr.cue.text} />
        </Sequence>
      ))}

      {/* Decoupled Foley SFX Tracks */}
      {sfxTracks.map((tr, i) => (
        <Sequence key={`sfx_${i}`} from={tr.from} durationInFrames={tr.cue.frames}>
          <Audio src={staticFile(tr.cue.file)} volume={tr.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
