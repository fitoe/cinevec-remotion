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
} from "./SnowWhiteStagesV3";
import { SnowWhiteHD2DHall } from "./SnowWhiteHD2DHall";
import {
  EmbroideryNeedleInsert,
  BloodDropsInsert,
  WhiteSnowMontage,
  CrimsonBloomMontage,
  EbonyFrameMontage,
  MirrorOracleInsert,
  QueenCrownEyeInsert,
  QueenHandClenchInsert,
  DaggerDrawInsert,
  ForestCanopyMoonInsert,
  VelvetBoxInsert,
  SaltCauldronInsert,
} from "../svg/MontageInserts";
import { WinterPalaceExterior } from "../svg/Stages";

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

// ===== AUDIO-FIRST VOICE TIMING MAP (Decoupled from visual montage cuts for true J/L-Cut!) =====
const VO_CUES = [
  { id: "v2_p1", speaker: "生母王后", text: "但愿我能有一个孩子，肌肤如雪一般洁白，双唇如血一般鲜红，乌发如这乌木窗框一般漆黑。", file: "audio/v2/v2_p1.mp3", start: 132, dur: 240 },
  { id: "v2_p2", speaker: "", text: "白雪如愿降生，生母却随冬雪消逝。一年后，虚荣的新皇后踏入了王宫。", file: "audio/v2/v2_p2.mp3", start: 400, dur: 207 },
  { id: "v2_c1_q1", speaker: "继母皇后", text: "魔镜啊魔镜，告诉我，这片国度里最美的女人是谁？", file: "audio/v2/v2_c1_q1.mp3", start: 676, dur: 128 },
  { id: "v2_c1_m1", speaker: "魔镜", text: "王后啊，您固然美艳动人，可七岁的白雪公主，比您美上一千倍。", file: "audio/v2/v2_c1_m1.mp3", start: 824, dur: 143 },
  { id: "v2_c1_q2", speaker: "继母皇后", text: "猎人，把她带进幽暗密林处决，把她的肺与心装进木匣带回来！", file: "audio/v2/v2_c1_q2.mp3", start: 1036, dur: 148 },
  { id: "v2_c1_sw1", speaker: "白雪公主", text: "求求你，好心的猎人，饶了我吧！我会跑进荒野，永远不再回王宫！", file: "audio/v2/v2_c1_sw1.mp3", start: 1324, dur: 166 },
  { id: "v2_c1_h1", speaker: "皇家猎人", text: "快往七座山那边跑吧，可怜的孩子！我猎一头野猪取心去向皇后交差。", file: "audio/v2/v2_c1_h1.mp3", start: 1506, dur: 176 },
  { id: "v2_c1_q3", speaker: "继母皇后", text: "很好。把这副心肝交给御厨加盐煮熟，世间最美的宝座永远属于我。", file: "audio/v2/v2_c1_q3.mp3", start: 1762, dur: 185 },
];

// Wrapper applying CinemaOpticsLayer to any MontageInsert for seamless 35mm cinema grading
const PoeticInsert: React.FC<{
  lut?: "noir_gothic" | "nolan_steel" | "kodak2383";
  lightX?: number;
  lightY?: number;
  rayColor?: string;
  halationColor?: string;
  anamorphicFlare?: number;
  render: (frame: number, progress: number, t: number) => React.ReactNode;
}> = ({
  lut = "noir_gothic",
  lightX = 640,
  lightY = 140,
  rayColor = "#9ad4ff",
  halationColor = "#ffbe6b",
  anamorphicFlare = 0.28,
  render,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames - 1);
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut={lut}
      grain={0.09}
      godRays={0.42}
      lightX={lightX}
      lightY={lightY}
      rayColor={rayColor}
      halationColor={halationColor}
      halation={0.36}
      anamorphicFlare={anamorphicFlare}
      vignette={0.54}
      bokehCount={12}
    >
      {render(frame, p, t)}
    </CinemaOpticsLayer>
  );
};

const ShotEbonyWindow: React.FC<{ offset?: number; speaking?: number }> = ({ offset = 0, speaking = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = (frame + offset) / FPS;
  const p = frame / Math.max(1, durationInFrames - 1);
  const zoom = interpolate(p, [0, 1], [1.0, 1.07], { easing: Easing.inOut(Easing.sin) });
  return (
    <CinemaOpticsLayer frame={frame} lut="nolan_steel" grain={0.08} godRays={0.52} lightX={640} lightY={80} rayColor="#a4d4ff" halationColor="#ffbe6b" halation={0.38} anamorphicFlare={0.2} vignette={0.54} bokehCount={14}>
      <div style={{ width: "100%", height: "100%", transform: `scale(${zoom.toFixed(4)})` }}>
        <EbonyWindowStageV3 frame={frame + offset} t={t} speaking={speaking} />
      </div>
    </CinemaOpticsLayer>
  );
};

const ShotCourtyardEpic: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer frame={frame} lut="noir_gothic" grain={0.085} godRays={0.52} lightX={960} lightY={140} rayColor="#c8dcff" halationColor="#ffcf70" halation={0.4} anamorphicFlare={0.32} vignette={0.54} bokehCount={14}>
      <RoyalCourtyardStageV3 frame={frame} t={t} />
    </CinemaOpticsLayer>
  );
};

const ShotMirrorRackFocus: React.FC<{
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

const ShotDeepForest: React.FC<{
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

const ShotSevenMountains: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <CinemaOpticsLayer frame={frame} lut="kodak2383" grain={0.08} godRays={0.68} lightX={640} lightY={430} rayColor="#ffcf88" halationColor="#ff9e60" halation={0.52} anamorphicFlare={0.42} flareColor="#ffd488" vignette={0.46} bokehCount={14}>
      <SevenMountainsHorizonV3 t={t} />
    </CinemaOpticsLayer>
  );
};

// 25-Shot Poetic Montage + B-Roll + Hybrid 3D HD-2D Cut
// Exact duration: sum(seq) - sum(transitions) = 2196 - 124 = 2072 frames (~86.33s @ 24fps)
export const SNOW_WHITE_V3_FRAMES = 2072;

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
      <TransitionSeries>
        {/* 1. Establishing B-Roll: Snow-Covered Fairy-Tale Winter Palace */}
        <TransitionSeries.Sequence durationInFrames={62} name="B01_空镜冬日王宫">
          <PoeticInsert
            lut="nolan_steel"
            lightX={640}
            lightY={120}
            rayColor="#9ad8ff"
            halationColor="#ffd28a"
            render={(_f, p) => (
              <WinterPalaceExterior
                zoom={interpolate(p, [0, 1], [1.0, 1.12], { easing: Easing.inOut(Easing.cubic) })}
                panY={interpolate(p, [0, 1], [-16, 10])}
              />
            )}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* 2. Ebony Window Wide (Long-haired Birth Queen!) */}
        <TransitionSeries.Sequence durationInFrames={86} name="S01_乌木窗前">
          <ShotEbonyWindow />
        </TransitionSeries.Sequence>

        {/* 3. Poetic Montage Insert: Silver Embroidery Needle ECU */}
        <TransitionSeries.Sequence durationInFrames={46} name="M01_ECU_绣花银针">
          <PoeticInsert lut="nolan_steel" render={(_f, p) => <EmbroideryNeedleInsert progress={p} />} />
        </TransitionSeries.Sequence>

        {/* 4. Poetic Montage Insert: Three Crimson Blood Drops */}
        <TransitionSeries.Sequence durationInFrames={68} name="M02_ECU_三滴血落雪">
          <PoeticInsert lut="kodak2383" render={(_f, p) => <BloodDropsInsert progress={p} />} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        {/* 5. Rapid Poetic Triptych: "肌肤如雪" */}
        <TransitionSeries.Sequence durationInFrames={54} name="M03_意象_雪白">
          <PoeticInsert lut="nolan_steel" render={(f, p) => <WhiteSnowMontage frame={f} progress={p} />} />
        </TransitionSeries.Sequence>

        {/* 6. Rapid Poetic Triptych: "双唇如血" */}
        <TransitionSeries.Sequence durationInFrames={54} name="M04_意象_血红">
          <PoeticInsert lut="kodak2383" render={(_f, p) => <CrimsonBloomMontage progress={p} />} />
        </TransitionSeries.Sequence>

        {/* 7. Rapid Poetic Triptych: "乌发如乌木" */}
        <TransitionSeries.Sequence durationInFrames={66} name="M05_意象_乌木">
          <PoeticInsert lut="noir_gothic" render={(_f, p) => <EbonyFrameMontage progress={p} />} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* 8. Exposition Montage: 1856 -> 1857 Calendar Flip */}
        <TransitionSeries.Sequence durationInFrames={66} name="E01_翻页一年后">
          <ExpositionMontage mode="calendar_flip" headline="王宫迎来了新的女主人" years={[1856, 1857]} lut="noir_gothic" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* 9. Epic Scale: Royal Courtyard with 26 Procedural Guards & Long-Haired Evil Queen */}
        <TransitionSeries.Sequence durationInFrames={148} name="S02_大场面仪仗">
          <ShotCourtyardEpic />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* 10. HERO 3D SHOT: Three.js HD-2D Gothic Mirror Hall */}
        <TransitionSeries.Sequence durationInFrames={124} name="S03_3D魔镜大殿">
          <SnowWhiteHD2DHall />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        {/* 11. Mirror Hall Rack Focus: Queen asks the Mirror */}
        <TransitionSeries.Sequence durationInFrames={118} name="S04_拉焦问镜">
          <ShotMirrorRackFocus focusStart={1.0} focusEnd={0.25} queenAction="talk" queenSpeaking={0.85} />
        </TransitionSeries.Sequence>

        {/* 12. Poetic Insert: Magic Mirror Oracle Face */}
        <TransitionSeries.Sequence durationInFrames={92} name="M06_ECU_魔镜神谕">
          <PoeticInsert lut="noir_gothic" lightX={640} lightY={320} rayColor="#56d8ff" anamorphicFlare={0.52} render={(_f, p, t) => <MirrorOracleInsert progress={p} t={t} />} />
        </TransitionSeries.Sequence>

        {/* 13. Poetic Insert: Queen's Crown & Envious Eye ECU */}
        <TransitionSeries.Sequence durationInFrames={54} name="M07_ECU_妒火之眼">
          <PoeticInsert lut="noir_gothic" halationColor="#ff4c6a" anamorphicFlare={0.4} render={(_f, p, t) => <QueenCrownEyeInsert progress={p} t={t} />} />
        </TransitionSeries.Sequence>

        {/* 14. Silent Atmospheric Breather: Rain Window B-Roll */}
        <TransitionSeries.Sequence durationInFrames={52} name="B02_空镜雨窗杀意">
          <BrollShot preset="rain_window" accentColor="#5ec8ff" secondaryColor="#d93654" lut="nolan_steel" />
        </TransitionSeries.Sequence>

        {/* 15. Mirror Hall: Queen Orders Huntsman + Hand Clench Cutaway */}
        <TransitionSeries.Sequence durationInFrames={116} name="S05_密令猎人">
          <ShotMirrorRackFocus focusStart={1.0} focusEnd={1.0} queenAction="point" queenSpeaking={0.85} showHuntsman />
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={44} name="M08_ECU_紧攥拳心">
          <PoeticInsert lut="noir_gothic" halationColor="#ff687c" render={(_f, p, t) => <QueenHandClenchInsert progress={p} t={t} />} />
        </TransitionSeries.Sequence>

        {/* 16. Establishing Forest B-Roll: Moonlight Canopy */}
        <TransitionSeries.Sequence durationInFrames={68} name="M09_空镜月光树冠">
          <PoeticInsert lut="nolan_steel" rayColor="#8ce8ff" render={(_f, p, t) => <ForestCanopyMoonInsert progress={p} t={t} />} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        {/* 17. Macro ECU: Huntsman Draws Steel Dagger */}
        <TransitionSeries.Sequence durationInFrames={58} name="M10_ECU_利刃出鞘">
          <PoeticInsert lut="nolan_steel" anamorphicFlare={0.56} render={(_f, p) => <DaggerDrawInsert progress={p} />} />
        </TransitionSeries.Sequence>

        {/* 18. Deep Forest: Snow White Pleads (Upright Huntsman, Grounded Kneeling Princess) */}
        <TransitionSeries.Sequence durationInFrames={184} name="S06_密林哀求">
          <ShotDeepForest huntsmanAction="idle" snowWhiteAction="kneel" snowSpeaking={0.85} />
        </TransitionSeries.Sequence>

        {/* 19. Deep Forest: Huntsman Spares Her */}
        <TransitionSeries.Sequence durationInFrames={182} name="S07_猎人放生">
          <ShotDeepForest huntsmanAction="point" snowWhiteAction="idle" huntsmanSpeaking={0.85} />
        </TransitionSeries.Sequence>

        {/* 20. Time Passage B-Roll: Clock Passage */}
        <TransitionSeries.Sequence durationInFrames={48} name="B03_空镜时光流转">
          <BrollShot preset="clock_passage" lut="noir_gothic" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 12 })} />

        {/* 21. Macro ECU: Crimson Velvet Casket */}
        <TransitionSeries.Sequence durationInFrames={60} name="M11_ECU_红绒木匣">
          <PoeticInsert lut="noir_gothic" halationColor="#ff5470" render={(_f, p) => <VelvetBoxInsert progress={p} />} />
        </TransitionSeries.Sequence>

        {/* 22. Queen Triumphs + Salt Cauldron Flash */}
        <TransitionSeries.Sequence durationInFrames={136} name="S08_皇后验匣">
          <ShotMirrorRackFocus focusStart={0.25} focusEnd={1.0} queenAction="talk" queenSpeaking={0.85} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Sequence durationInFrames={64} name="M12_ECU_沸水盐釜">
          <PoeticInsert lut="kodak2383" halationColor="#ff9a42" render={(_f, p, t) => <SaltCauldronInsert progress={p} t={t} />} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 18 })} />

        {/* 23. Epilogue Horizon: Seven Mountains Dawn */}
        <TransitionSeries.Sequence durationInFrames={146} name="S09_七山破晓远方">
          <ShotSevenMountains />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* TRACK 2: Auto-Ducking Cello Noir BGM */}
      <Audio src={staticFile("audio/bgm/fairytale_cello_noir.mp3")} volume={bgmVolume} loop />

      {/* TRACK 3: Foley SFX */}
      <Sequence from={0} durationInFrames={96}><Audio src={staticFile("audio/sfx/winter_wind.mp3")} volume={0.48} /></Sequence>
      <Sequence from={186} durationInFrames={68}><Audio src={staticFile("audio/sfx/blood_drops.mp3")} volume={0.76} /></Sequence>
      <Sequence from={670} durationInFrames={80}><Audio src={staticFile("audio/sfx/mirror_shimmer.mp3")} volume={0.58} /></Sequence>
      <Sequence from={820} durationInFrames={78}><Audio src={staticFile("audio/sfx/mirror_shimmer.mp3")} volume={0.62} /></Sequence>
      <Sequence from={1268} durationInFrames={62}><Audio src={staticFile("audio/sfx/dagger_draw.mp3")} volume={0.8} /></Sequence>
      <Sequence from={1690} durationInFrames={60}><Audio src={staticFile("audio/sfx/box_latch.mp3")} volume={0.76} /></Sequence>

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
