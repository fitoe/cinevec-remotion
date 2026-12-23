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
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  BrollShot,
  CinemaOpticsLayer,
  ExpositionMontage,
} from "@cinevec/engine";
import {
  EbonyWindowStageV3,
  RoyalCourtyardStageV3,
  MirrorHallRackFocusV3,
  DeepForestStageV3,
  SevenMountainsHorizonV3,
  BloodDropsSnowECUV3,
  DaggerDrawECUV3,
  VelvetCasketECUV3,
} from "./SnowWhiteStagesV3";
import { SnowWhiteHD2DHall } from "./SnowWhiteHD2DHall";

const FPS = 24;

// ===== Clean Borderless Bottom-Safe-Zone Subtitles (ZERO black boxes, ZERO corner labels!) =====
const CleanSubtitle: React.FC<{ speaker?: string; text: string }> = ({ speaker, text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const op = interpolate(frame, [0, 6, durationInFrames - 6, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        bottom: 28,
        left: "50%",
        transform: "translateX(-50%)",
        width: "88%",
        opacity: op,
        textAlign: "center",
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: 24,
        fontWeight: 600,
        lineHeight: 1.38,
        color: "#fdf9ee",
        letterSpacing: 0.9,
        textShadow: "0 2px 10px rgba(0,0,0,0.98), 0 0 4px rgba(0,0,0,0.95)",
        pointerEvents: "none",
      }}
    >
      {speaker && <span style={{ color: "#ffd470", fontWeight: 700, marginRight: 8 }}>{speaker}：</span>}
      {text}
    </div>
  );
};

// ===== AUDIO-FIRST VOICE TIMING MAP (Reuses crisp real Chinese Neural TTS) =====
const VO_CUES = [
  { id: "v2_p1", speaker: "生母王后", text: "但愿我能有一个孩子，肌肤如雪一般洁白，双唇如血一般鲜红，乌发如这乌木窗框一般漆黑。", file: "audio/v2/v2_p1.mp3", start: 68, dur: 240 },
  { id: "v2_p2", speaker: "", text: "白雪如愿降生，生母却随冬雪消逝。一年后，虚荣的新皇后踏入了王宫。", file: "audio/v2/v2_p2.mp3", start: 332, dur: 207 },
  { id: "v2_c1_q1", speaker: "继母皇后", text: "魔镜啊魔镜，告诉我，这片国度里最美的女人是谁？", file: "audio/v2/v2_c1_q1.mp3", start: 632, dur: 128 },
  { id: "v2_c1_m1", speaker: "魔镜", text: "王后啊，您固然美艳动人，可七岁的白雪公主，比您美上一千倍。", file: "audio/v2/v2_c1_m1.mp3", start: 778, dur: 143 },
  { id: "v2_c1_q2", speaker: "继母皇后", text: "猎人，把她带进幽暗密林处决，把她的肺与心装进木匣带回来！", file: "audio/v2/v2_c1_q2.mp3", start: 952, dur: 148 },
  { id: "v2_c1_sw1", speaker: "白雪公主", text: "求求你，好心的猎人，饶了我吧！我会跑进荒野，永远不再回王宫！", file: "audio/v2/v2_c1_sw1.mp3", start: 1184, dur: 166 },
  { id: "v2_c1_h1", speaker: "皇家猎人", text: "快往七座山那边跑吧，可怜的孩子！我猎一头野猪取心去向皇后交差。", file: "audio/v2/v2_c1_h1.mp3", start: 1368, dur: 176 },
  { id: "v2_c1_q3", speaker: "继母皇后", text: "很好。把这副心肝交给御厨加盐煮熟，世间最美的宝座永远属于我。", file: "audio/v2/v2_c1_q3.mp3", start: 1626, dur: 185 },
];

// ===== INDIVIDUAL FULL-BLEED CINEMA SHOTS =====

const Shot01_EbonyWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / FPS;
  const p = frame / Math.max(1, durationInFrames - 1);
  const zoom = interpolate(p, [0, 1], [1.0, 1.08], { easing: Easing.inOut(Easing.sin) });
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="nolan_steel"
      grain={0.08}
      godRays={0.52}
      lightX={640}
      lightY={80}
      rayColor="#a4d4ff"
      halationColor="#ffbe6b"
      halation={0.38}
      anamorphicFlare={0.2}
      vignette={0.54}
      bokehCount={14}
    >
      <div style={{ width: "100%", height: "100%", transform: `scale(${zoom.toFixed(4)})` }}>
        <EbonyWindowStageV3 frame={frame} t={t} speaking={frame >= 68 ? 0.85 : 0} />
      </div>
    </CinemaOpticsLayer>
  );
};

const Shot02_BloodDropsECU: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames - 1);
  return (
    <CinemaOpticsLayer frame={frame} lut="kodak2383" grain={0.09} godRays={0.25} halation={0.28} anamorphicFlare={0} vignette={0.44} bokehCount={8}>
      <BloodDropsSnowECUV3 progress={p} />
    </CinemaOpticsLayer>
  );
};

const Shot03_EbonyWishReturn: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer frame={frame} lut="nolan_steel" grain={0.08} godRays={0.48} lightX={640} lightY={80} rayColor="#b0dcff" halationColor="#ffc470" halation={0.4} anamorphicFlare={0.18} vignette={0.52} bokehCount={16}>
      <EbonyWindowStageV3 frame={frame + 160} t={t + 5} speaking={0.8} />
    </CinemaOpticsLayer>
  );
};

const Shot04_RoyalCourtyardEpic: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer frame={frame} lut="noir_gothic" grain={0.085} godRays={0.52} lightX={960} lightY={140} rayColor="#c8dcff" halationColor="#ffcf70" halation={0.4} anamorphicFlare={0.32} vignette={0.54} bokehCount={14}>
      <RoyalCourtyardStageV3 frame={frame} t={t} />
    </CinemaOpticsLayer>
  );
};

const Shot05_MirrorRackFocus: React.FC<{
  focusStart: number;
  focusEnd: number;
  queenAction?: "talk" | "point" | "shock" | "idle";
  queenSpeaking?: number;
  showHuntsman?: boolean;
}> = ({ focusStart, focusEnd, queenAction = "talk", queenSpeaking = 0, showHuntsman = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / FPS;
  const focusDepth = interpolate(frame, [0, durationInFrames * 0.45, durationInFrames], [focusStart, focusEnd, focusEnd], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <CinemaOpticsLayer frame={frame} lut="noir_gothic" grain={0.085} godRays={0.62} lightX={640} lightY={85} rayColor="#84d6ff" halationColor="#ffbe6b" halation={0.46} anamorphicFlare={0.44} flareColor="#60d6ff" vignette={0.56} bokehCount={16}>
      <MirrorHallRackFocusV3
        t={t}
        focusDepth={focusDepth}
        queenAction={queenAction}
        queenSpeaking={queenSpeaking}
        showHuntsman={showHuntsman}
        mirrorGlow={0.88 + 0.12 * Math.sin(t * 3.2)}
      />
    </CinemaOpticsLayer>
  );
};

const Shot06_DaggerECU: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <CinemaOpticsLayer frame={frame} lut="nolan_steel" grain={0.1} godRays={0.3} lightX={820} lightY={220} rayColor="#b8e4ff" halation={0.32} anamorphicFlare={0.52} flareColor="#a0e0ff" vignette={0.6} bokehCount={10}>
      <DaggerDrawECUV3 progress={frame / Math.max(1, durationInFrames - 1)} />
    </CinemaOpticsLayer>
  );
};

const Shot07_DeepForest: React.FC<{
  huntsmanAction?: "point" | "talk" | "idle" | "shock";
  snowWhiteAction?: "kneel" | "shock" | "run" | "idle";
  snowSpeaking?: number;
  huntsmanSpeaking?: number;
}> = (props) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer frame={frame} lut="nolan_steel" grain={0.09} godRays={0.65} lightX={640} lightY={140} rayColor="#9ae8ff" halationColor="#d8ff9a" halation={0.35} anamorphicFlare={0.28} flareColor="#7cd8ff" vignette={0.58} bokehCount={16}>
      <DeepForestStageV3 t={t} {...props} />
    </CinemaOpticsLayer>
  );
};

const Shot08_VelvetCasketECU: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <CinemaOpticsLayer frame={frame} lut="noir_gothic" grain={0.095} godRays={0.38} lightX={640} lightY={280} rayColor="#ffd488" halationColor="#ff687c" halation={0.44} anamorphicFlare={0.2} vignette={0.62} bokehCount={10}>
      <VelvetCasketECUV3 progress={frame / Math.max(1, durationInFrames - 1)} />
    </CinemaOpticsLayer>
  );
};

const Shot09_SevenMountains: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer frame={frame} lut="kodak2383" grain={0.08} godRays={0.68} lightX={640} lightY={430} rayColor="#ffcf88" halationColor="#ff9e60" halation={0.52} anamorphicFlare={0.42} flareColor="#ffd488" vignette={0.46} bokehCount={14}>
      <SevenMountainsHorizonV3 t={t} />
    </CinemaOpticsLayer>
  );
};

// Exact duration: sum(seq) - sum(transitions)
// 15 shots = 1974 - 118 = 1856 frames (~77.3s @ 24fps)
export const SNOW_WHITE_V3_FRAMES = 1856;

export const SnowWhiteV3Film: React.FC = () => {
  const bgmVolume = (f: number) => {
    const speaking = VO_CUES.some((c) => f >= c.start - 6 && f <= c.start + c.dur + 6);
    const edge = interpolate(f, [0, 28, SNOW_WHITE_V3_FRAMES - 48, SNOW_WHITE_V3_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (speaking ? 0.14 : 0.38) * edge;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c" }}>
      {/* TRACK 1: Full-Bleed 16:9 Hybrid Cinema Montage (ZERO black bars, ZERO corner labels!) */}
      <TransitionSeries>
        {/* S01: Ebony Window Prologue */}
        <TransitionSeries.Sequence durationInFrames={160} name="S01_乌木窗冬雪">
          <Shot01_EbonyWindow />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* S02: Macro ECU — Three Crimson Blood Drops */}
        <TransitionSeries.Sequence durationInFrames={82} name="S02_ECU_三滴血落雪">
          <Shot02_BloodDropsECU />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* S03: Birth Queen Wish */}
        <TransitionSeries.Sequence durationInFrames={120} name="S03_生母祈愿">
          <Shot03_EbonyWishReturn />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 18 })} />

        {/* S04: Exposition Montage — 1857 Fairy Tale Year Flip */}
        <TransitionSeries.Sequence durationInFrames={72} name="S04_一年后翻页">
          <ExpositionMontage
            mode="calendar_flip"
            headline="王宫迎来了新的女主人"
            years={[1856, 1857]}
            lut="noir_gothic"
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* S05: Epic Royal Courtyard with Procedural Royal Guard Crowd */}
        <TransitionSeries.Sequence durationInFrames={166} name="S05_大场面王宫仪仗">
          <Shot04_RoyalCourtyardEpic />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* S06: HERO 3D SHOT — Three.js HD-2D Mirror Hall (orbit_push + Optics!) */}
        <TransitionSeries.Sequence durationInFrames={148} name="S06_3D魔镜大殿">
          <SnowWhiteHD2DHall />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        {/* S07: Rack Focus (Queen -> Magic Mirror) */}
        <TransitionSeries.Sequence durationInFrames={166} name="S07_拉焦魔镜预言">
          <Shot05_MirrorRackFocus focusStart={1.0} focusEnd={0.25} queenAction="shock" />
        </TransitionSeries.Sequence>

        {/* S08: Silent Atmospheric Breather — Rain Window B-Roll */}
        <TransitionSeries.Sequence durationInFrames={54} name="S08_空镜雨窗杀意">
          <BrollShot preset="rain_window" accentColor="#5ec8ff" secondaryColor="#d93654" lut="nolan_steel" />
        </TransitionSeries.Sequence>

        {/* S09: Queen Orders the Huntsman (FullBodyRig!) */}
        <TransitionSeries.Sequence durationInFrames={162} name="S09_密令猎人">
          <Shot05_MirrorRackFocus focusStart={1.0} focusEnd={1.0} queenAction="point" queenSpeaking={0.85} showHuntsman />
        </TransitionSeries.Sequence>

        {/* S10: Macro ECU — Huntsman Draws Steel Dagger */}
        <TransitionSeries.Sequence durationInFrames={68} name="S10_ECU_利刃出鞘">
          <Shot06_DaggerECU />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        {/* S11: Deep Forest — Snow White Pleads */}
        <TransitionSeries.Sequence durationInFrames={196} name="S11_密林哀求">
          <Shot07_DeepForest huntsmanAction="shock" snowWhiteAction="kneel" snowSpeaking={0.85} />
        </TransitionSeries.Sequence>

        {/* S12: Deep Forest — Huntsman Spares Snow White */}
        <TransitionSeries.Sequence durationInFrames={198} name="S12_猎人放生">
          <Shot07_DeepForest huntsmanAction="point" snowWhiteAction="idle" huntsmanSpeaking={0.85} />
        </TransitionSeries.Sequence>

        {/* S13: Macro ECU — Crimson Velvet Casket */}
        <TransitionSeries.Sequence durationInFrames={72} name="S13_ECU_红绒木匣">
          <Shot08_VelvetCasketECU />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* S14: Queen Triumphs */}
        <TransitionSeries.Sequence durationInFrames={188} name="S14_皇后验匣">
          <Shot05_MirrorRackFocus focusStart={0.25} focusEnd={1.0} queenAction="talk" queenSpeaking={0.85} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 20 })} />

        {/* S15: Epilogue Horizon — Seven Mountains Dawn */}
        <TransitionSeries.Sequence durationInFrames={122} name="S15_七山破晓远方">
          <Shot09_SevenMountains />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* TRACK 2: Auto-Ducking Cello Noir BGM */}
      <Audio src={staticFile("audio/bgm/fairytale_cello_noir.mp3")} volume={bgmVolume} loop />

      {/* TRACK 3: Foley SFX */}
      <Sequence from={0} durationInFrames={96}><Audio src={staticFile("audio/sfx/winter_wind.mp3")} volume={0.5} /></Sequence>
      <Sequence from={152} durationInFrames={72}><Audio src={staticFile("audio/sfx/blood_drops.mp3")} volume={0.78} /></Sequence>
      <Sequence from={620} durationInFrames={80}><Audio src={staticFile("audio/sfx/mirror_shimmer.mp3")} volume={0.58} /></Sequence>
      <Sequence from={774} durationInFrames={78}><Audio src={staticFile("audio/sfx/mirror_shimmer.mp3")} volume={0.62} /></Sequence>
      <Sequence from={1110} durationInFrames={64}><Audio src={staticFile("audio/sfx/dagger_draw.mp3")} volume={0.8} /></Sequence>
      <Sequence from={1544} durationInFrames={62}><Audio src={staticFile("audio/sfx/box_latch.mp3")} volume={0.76} /></Sequence>

      {/* TRACK 4: Decoupled Audio-First Voice & Borderless Subtitles */}
      {VO_CUES.map((c) => (
        <Sequence key={c.id} from={c.start} durationInFrames={c.dur} name={`VO_${c.id}`}>
          <Audio src={staticFile(c.file)} volume={0.96} />
          <CleanSubtitle speaker={c.speaker || undefined} text={c.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
