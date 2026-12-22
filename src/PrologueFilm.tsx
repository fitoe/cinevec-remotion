import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import prologueTimings from "./audio/prologue-timings.json";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  WinterPalaceExterior,
  EbonyWindowStage,
  MirrorHallEntrance,
} from "./svg/Stages";
import {
  SnowParticles,
  EmbroideryNeedleInsert,
  BloodDropsInsert,
  WhiteSnowMontage,
  CrimsonBloomMontage,
  EbonyFrameMontage,
} from "./svg/MontageInserts";

const FPS = 24;

// Helper for 12fps On-Twos hand-animated feel
const useTwosTime = () => {
  const frame = useCurrentFrame();
  return Math.floor(frame / 2) / (FPS / 2);
};

// =========================================================================
// TRACK 1: PURE VISUAL MONTAGE SHOTS (12 shots — ZERO coupled dialogue!)
// =========================================================================

const ShotM01_WinterPalace: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames - 1);
  const zoom = interpolate(p, [0, 1], [1.0, 1.12], { easing: Easing.inOut(Easing.cubic) });
  const panY = interpolate(p, [0, 1], [-18, 12]);
  return (
    <AbsoluteFill>
      <WinterPalaceExterior zoom={zoom} panY={panY} />
    </AbsoluteFill>
  );
};

const ShotM02_EbonyWindowWide: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = useTwosTime();
  const p = frame / Math.max(1, durationInFrames - 1);
  const zoom = interpolate(p, [0, 1], [0.96, 1.14], { easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <EbonyWindowStage t={t} zoom={zoom} focusX={590} focusY={425} action="sew" />
    </AbsoluteFill>
  );
};

const ShotM03_EmbroideryNeedle: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <EmbroideryNeedleInsert progress={frame / Math.max(1, durationInFrames - 1)} />
    </AbsoluteFill>
  );
};

const ShotM04_FingerPrickRecoil: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = useTwosTime();
  const p = frame / Math.max(1, durationInFrames - 1);
  return (
    <AbsoluteFill>
      <EbonyWindowStage
        t={t}
        zoom={1.58}
        focusX={540}
        focusY={435}
        action={p < 0.35 ? "sew" : "prick"}
      />
    </AbsoluteFill>
  );
};

const ShotM05_ThreeBloodDrops: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <BloodDropsInsert progress={frame / Math.max(1, durationInFrames - 1)} />
    </AbsoluteFill>
  );
};

const ShotM06_MotherGazeWish: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = useTwosTime();
  const p = frame / Math.max(1, durationInFrames - 1);
  const zoom = interpolate(p, [0, 1], [1.48, 1.66], { easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <EbonyWindowStage t={t} zoom={zoom} focusX={545} focusY={430} action="talk" warmGlow={0.44} />
    </AbsoluteFill>
  );
};

const ShotM07_SnowMontage: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <WhiteSnowMontage frame={frame} progress={frame / Math.max(1, durationInFrames - 1)} />
    </AbsoluteFill>
  );
};

const ShotM08_CrimsonMontage: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <CrimsonBloomMontage progress={frame / Math.max(1, durationInFrames - 1)} />
    </AbsoluteFill>
  );
};

const ShotM09_EbonyMontage: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <EbonyFrameMontage progress={frame / Math.max(1, durationInFrames - 1)} />
    </AbsoluteFill>
  );
};

const ShotM10_CradleBirth: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = useTwosTime();
  const p = frame / Math.max(1, durationInFrames - 1);
  const zoom = interpolate(p, [0, 1], [1.18, 1.02], { easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <EbonyWindowStage t={t} zoom={zoom} focusX={565} focusY={440} action="cradle" warmGlow={0.62} />
    </AbsoluteFill>
  );
};

const ShotM11_MotherFadesIntoSnow: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = useTwosTime();
  const p = frame / Math.max(1, durationInFrames - 1);
  const puppetOp = interpolate(p, [0.1, 0.85], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <EbonyWindowStage
        t={t}
        zoom={0.98}
        focusX={590}
        focusY={430}
        action="cradle"
        warmGlow={0.45 * puppetOp}
        puppetOpacity={puppetOp}
        nightShift={p}
      />
    </AbsoluteFill>
  );
};

const ShotM12_WickedQueenEnters: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = useTwosTime();
  return (
    <AbsoluteFill>
      <MirrorHallEntrance t={t} progress={frame / Math.max(1, durationInFrames - 1)} />
    </AbsoluteFill>
  );
};

// =========================================================================
// TRACK 2: DECOUPLED DIALOGUE & L-CUT SUBTITLE TRACK (Independent of Cuts!)
// =========================================================================
const SubtitleOverlay: React.FC<{ speaker?: string; text: string }> = ({ speaker, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const op = interpolate(frame, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        bottom: 76,
        left: "50%",
        transform: "translateX(-50%)",
        opacity: op,
        background: "rgba(7, 8, 14, 0.78)",
        border: "1px solid rgba(244, 201, 107, 0.34)",
        borderRadius: 10,
        padding: "10px 26px",
        color: "#fff8e8",
        fontSize: 26,
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        letterSpacing: 1.2,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 28px rgba(0,0,0,0.65)",
      }}
    >
      {speaker && (
        <span style={{ color: "#f4c96b", fontWeight: 700, marginRight: 10 }}>{speaker}：</span>
      )}
      {text}
    </div>
  );
};

// =========================================================================
// MAIN MULTI-TRACK NLE COMPOSITION: 1857 GRIMM PROLOGUE (AUDIO-FIRST, 12 SHOTS)
// Exact TransitionSeries frames: 978 - 130 (8 cross-dissolves) = 848 frames (35.33s)
// =========================================================================
export const PROLOGUE_DURATION_FRAMES = 848; // 35.33s @ 24fps

export const PrologueFilm: React.FC = () => {
  const globalFrame = useCurrentFrame();
  // Continuous snow fades gracefully as M11 cross-dissolves into indoor Mirror Hall (M12 starts ~frame 738)
  const snowOp = interpolate(globalFrame, [720, 760], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060b" }}>
      {/* TRACK 1: Official @remotion/transitions Multi-Shot Visual & Montage Track */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={64} name="M01_冬日王宫大雪">
          <ShotM01_WinterPalace />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 16 })}
        />

        <TransitionSeries.Sequence durationInFrames={68} name="M02_乌木窗畔绣衣">
          <ShotM02_EbonyWindowWide />
        </TransitionSeries.Sequence>

        <TransitionSeries.Sequence durationInFrames={40} name="M03_ECU_绣花银针">
          <ShotM03_EmbroideryNeedle />
        </TransitionSeries.Sequence>

        <TransitionSeries.Sequence durationInFrames={36} name="M04_刺指一颤">
          <ShotM04_FingerPrickRecoil />
        </TransitionSeries.Sequence>

        <TransitionSeries.Sequence durationInFrames={82} name="M05_ECU_三滴血落雪">
          <ShotM05_ThreeBloodDrops />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 14 })}
        />

        {/* L-Cut Poetic Wish Montage (M06 -> M07 -> M08 -> M09 cross-dissolving under continuous voice!) */}
        <TransitionSeries.Sequence durationInFrames={76} name="M06_凝望雪红许愿">
          <ShotM06_MotherGazeWish />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 14 })}
        />

        <TransitionSeries.Sequence durationInFrames={84} name="M07_蒙太奇_肌肤如雪">
          <ShotM07_SnowMontage />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 14 })}
        />

        <TransitionSeries.Sequence durationInFrames={88} name="M08_蒙太奇_双唇如血">
          <ShotM08_CrimsonMontage />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 14 })}
        />

        <TransitionSeries.Sequence durationInFrames={110} name="M09_蒙太奇_乌发如木">
          <ShotM09_EbonyMontage />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 18 })}
        />

        <TransitionSeries.Sequence durationInFrames={114} name="M10_暖光怀抱襁褓">
          <ShotM10_CradleBirth />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 20 })}
        />

        <TransitionSeries.Sequence durationInFrames={106} name="M11_生母随雪消逝">
          <ShotM11_MotherFadesIntoSnow />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 20 })}
        />

        <TransitionSeries.Sequence durationInFrames={110} name="M12_继母入宫魔镜殿">
          <ShotM12_WickedQueenEnters />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* TRACK 2: Continuous Atmospheric Snow Layer across cuts */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <SnowParticles frame={globalFrame} opacity={snowOp} />
          {/* 2.39:1 Cinemascope Letterbox */}
          <rect x={0} y={0} width={1280} height={58} fill="#040408" />
          <rect x={0} y={662} width={1280} height={58} fill="#040408" />
        </svg>
      </AbsoluteFill>

      {/* TRACK 3: Auto-Ducking Atmospheric Cello Noir BGM + Winter Foley SFX */}
      <Audio
        src={staticFile("audio/bgm/fairytale_cello_noir.mp3")}
        volume={(f) => {
          const speaking = prologueTimings.cues.some(
            (c) => f >= c.startFrame - 6 && f <= c.startFrame + c.durationInFrames + 6
          );
          const edge = interpolate(f, [0, 24, PROLOGUE_DURATION_FRAMES - 30, PROLOGUE_DURATION_FRAMES], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (speaking ? 0.14 : 0.4) * edge;
        }}
        loop
      />
      <Sequence from={0} durationInFrames={84} name="SFX_冬日风雪">
        <Audio src={staticFile("audio/sfx/winter_wind.mp3")} volume={0.55} />
      </Sequence>
      <Sequence from={192} durationInFrames={68} name="SFX_三滴血落雪">
        <Audio src={staticFile("audio/sfx/blood_drops.mp3")} volume={0.78} />
      </Sequence>

      {/* TRACK 4 & 5: Audio-First Real Chinese Neural Voice + Decoupled L-Cut Subtitles! */}
      {prologueTimings.cues.map((cue) => (
        <Sequence
          key={cue.id}
          from={cue.startFrame}
          durationInFrames={cue.durationInFrames}
          name={`VO_${cue.id}_${cue.text.slice(0, 6)}`}
        >
          <Audio src={staticFile(cue.audioFile)} volume={0.95} />
          <SubtitleOverlay speaker={cue.speaker || undefined} text={cue.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
