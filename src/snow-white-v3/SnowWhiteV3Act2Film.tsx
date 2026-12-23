import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { BrollShot, CinemaOpticsLayer, ExpositionMontage } from "@cinevec/engine";
import {
  WoodlandCottageStageV3,
  CottageDoorAppleStageV3,
  PoisonAppleECUV3,
  GlassCoffinSummitV3,
  WeddingBanquetFinaleV3,
} from "./SnowWhiteAct2Stages";
import { MirrorHallRackFocusV3 } from "./SnowWhiteStagesV3";
import { MirrorOracleInsert, QueenCrownEyeInsert } from "../svg/MontageInserts";

const FPS = 24;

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

// ===== AUDIO-FIRST VOICE TIMING MAP (Chapters 2–4 real Chinese Neural TTS!) =====
const VO_ACT2 = [
  { id: "v2_c2_n1", speaker: "", text: "白雪公主翻越七座高山，在林间发现一座亮着暖灯的小木屋，精疲力竭地睡在了第七张小床上。", file: "audio/v2/v2_c2_n1.mp3", start: 64, dur: 236 },
  { id: "v2_c2_d1", speaker: "小矮人", text: "天哪，谁坐了我的小椅子，谁吃了我的小面包？快看，床上睡着一位美丽的姑娘！", file: "audio/v2/v2_c2_d1.mp3", start: 320, dur: 194 },
  { id: "v2_c2_d2", speaker: "小矮人", text: "你安心住下吧！但切记——我们去山里挖矿时，千万不要给任何陌生人开门！", file: "audio/v2/v2_c2_d2.mp3", start: 530, dur: 174 },
  { id: "v2_c3_m1", speaker: "魔镜", text: "王后啊，七座山那头的小矮人家中，白雪公主依然比您美上一千倍。", file: "audio/v2/v2_c3_m1.mp3", start: 780, dur: 150 },
  { id: "v2_c5_p1", speaker: "乔装老货郎", text: "怕有毒？你看，我把苹果切开，自己吃掉白色这半——红色这半送给你，多诱人啊！", file: "audio/v2/v2_c5_p1.mp3", start: 1004, dur: 212 },
  { id: "v2_c5_n1", speaker: "", text: "白雪刚咬下那半红苹果，便悄然倒下。小矮人们搜遍全身再无丝带与毒梳，痛哭三日无力回天。", file: "audio/v2/v2_c5_n1.mp3", start: 1236, dur: 263 },
  { id: "v2_c6_n1", speaker: "", text: "因她容颜宛若安睡，小矮人们打造了一座全透明鎏金刻字水晶棺，安放在山巅日夜守候。", file: "audio/v2/v2_c6_n1.mp3", start: 1554, dur: 217 },
  { id: "v2_c7_pr1", speaker: "骑士王子", text: "小矮人们，请把这水晶棺交给我吧，我发誓会像爱护生命一样珍重她。", file: "audio/v2/v2_c7_pr1.mp3", start: 1796, dur: 156 },
  { id: "v2_c7_n1", speaker: "", text: "侍从抬棺行进时被树根猛然绊倒！剧烈一震，卡在公主喉间的毒苹果块骤然吐出，白雪睁眼苏醒！", file: "audio/v2/v2_c7_n1.mp3", start: 1974, dur: 271 },
  { id: "v2_c7_sw1", speaker: "白雪公主", text: "我这是在哪里？谢谢你，善良的王子，还有一直守护我的小矮人们！", file: "audio/v2/v2_c7_sw1.mp3", start: 2266, dur: 162 },
  { id: "v2_c7_n2", speaker: "", text: "盛大的阳光婚宴上，恶毒的继母被识破，踏上炽热的红铁鞋不停狂舞，终至力竭消散。从此，白雪与王子幸福相伴。", file: "audio/v2/v2_c7_n2.mp3", start: 2454, dur: 318 },
];

const WrapOptics: React.FC<{
  lut?: "noir_gothic" | "nolan_steel" | "kodak2383" | "retro_1987";
  godRays?: number;
  rayColor?: string;
  halationColor?: string;
  anamorphicFlare?: number;
  children: React.ReactNode;
}> = ({
  lut = "kodak2383",
  godRays = 0.45,
  rayColor = "#ffe2a4",
  halationColor = "#ffb86c",
  anamorphicFlare = 0.25,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut={lut}
      grain={0.08}
      godRays={godRays}
      rayColor={rayColor}
      halationColor={halationColor}
      halation={0.38}
      anamorphicFlare={anamorphicFlare}
      vignette={0.5}
      bokehCount={12}
    >
      {children}
    </CinemaOpticsLayer>
  );
};

// Exact duration: sum(seq) - sum(trans) = 2948 - 116 = 2832 frames (~118.0s @ 24fps)
export const SNOW_WHITE_V3_ACT2_FRAMES = 2832;

const ShotCottage: React.FC<{
  showDwarfs?: boolean;
  snowView?: "front" | "three_quarter" | "side" | "back";
  snowSpeaking?: number;
  cameraPreset?: "pan_reveal" | "mcu_speaker" | "dialogue_ots";
}> = (props) => {
  const frame = useCurrentFrame();
  return (
    <WrapOptics lut="retro_1987" godRays={0.42} rayColor="#ffd894">
      <WoodlandCottageStageV3 t={frame / FPS} {...props} />
    </WrapOptics>
  );
};

const ShotDoorApple: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <WrapOptics lut="noir_gothic" godRays={0.36} rayColor="#ffc088" halationColor="#ff5468">
      <CottageDoorAppleStageV3 t={frame / FPS} peddlerSpeaking={0.85} />
    </WrapOptics>
  );
};

const ShotAppleECU: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <WrapOptics lut="noir_gothic" godRays={0.28} halationColor="#ff3048" anamorphicFlare={0.45}>
      <PoisonAppleECUV3 progress={frame / Math.max(1, durationInFrames - 1)} />
    </WrapOptics>
  );
};

const ShotOracle: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <WrapOptics lut="noir_gothic" rayColor="#56d8ff" anamorphicFlare={0.5}>
      <MirrorOracleInsert progress={frame / Math.max(1, durationInFrames - 1)} t={frame / FPS} />
    </WrapOptics>
  );
};

const ShotQueenEye: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <WrapOptics lut="noir_gothic" halationColor="#ff4c6a" anamorphicFlare={0.4}>
      <QueenCrownEyeInsert progress={frame / Math.max(1, durationInFrames - 1)} t={frame / FPS} />
    </WrapOptics>
  );
};

const ShotQueenHall: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <WrapOptics lut="noir_gothic" rayColor="#84d6ff" anamorphicFlare={0.42}>
      <MirrorHallRackFocusV3 t={frame / FPS} focusDepth={1.0} queenAction="shock" />
    </WrapOptics>
  );
};

const ShotCoffin: React.FC<{ showPrince?: boolean; snowAwake?: boolean }> = (props) => {
  const frame = useCurrentFrame();
  return (
    <WrapOptics lut="nolan_steel" godRays={0.56} rayColor="#a8e4ff" halationColor="#fff0b8" anamorphicFlare={0.34}>
      <GlassCoffinSummitV3 t={frame / FPS} {...props} />
    </WrapOptics>
  );
};

const ShotWedding: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <WrapOptics lut="kodak2383" godRays={0.72} rayColor="#ffe8a8" halationColor="#ffcf78" anamorphicFlare={0.46}>
      <WeddingBanquetFinaleV3 t={frame / FPS} />
    </WrapOptics>
  );
};

export const SnowWhiteV3Act2Film: React.FC = () => {
  const bgmVolume = (f: number) => {
    const speaking = VO_ACT2.some((c) => f >= c.start - 6 && f <= c.start + c.dur + 6);
    const edge = interpolate(f, [0, 32, SNOW_WHITE_V3_ACT2_FRAMES - 60, SNOW_WHITE_V3_ACT2_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (speaking ? 0.14 : 0.36) * edge;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c" }}>
      <TransitionSeries>
        {/* 1. Warm B-Roll: Steaming Tea / Hearth Welcome */}
        <TransitionSeries.Sequence durationInFrames={64} name="B01_空镜暖茶小筑">
          <BrollShot preset="steaming_tea" lut="retro_1987" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* 2. Cottage Establishing — Snow White discovers cottage */}
        <TransitionSeries.Sequence durationInFrames={252} name="C2_01_发现木屋">
          <ShotCottage showDwarfs={false} snowView="back" />
        </TransitionSeries.Sequence>

        {/* 3. Dwarfs return & greet Snow White (facing speaking dwarf in 3/4 view!) */}
        <TransitionSeries.Sequence durationInFrames={214} name="C2_02_矮人归家">
          <ShotCottage showDwarfs snowView="three_quarter" />
        </TransitionSeries.Sequence>

        {/* 4. Dwarfs warn Snow White — True Cinema MCU Cutaway! */}
        <TransitionSeries.Sequence durationInFrames={196} name="C2_03_矮人叮嘱">
          <ShotCottage showDwarfs snowView="three_quarter" cameraPreset="mcu_speaker" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* 5. Magic Mirror Oracle reveals Snow White lives */}
        <TransitionSeries.Sequence durationInFrames={164} name="C3_01_魔镜再现">
          <ShotOracle />
        </TransitionSeries.Sequence>

        {/* 6. Queen's Envious Eye ECU */}
        <TransitionSeries.Sequence durationInFrames={56} name="C3_02_ECU_妒火之眼">
          <ShotQueenEye />
        </TransitionSeries.Sequence>

        {/* 7. Rain Window B-Roll before assassination */}
        <TransitionSeries.Sequence durationInFrames={56} name="B02_空镜雨窗危机">
          <BrollShot preset="rain_window" accentColor="#ff5a72" secondaryColor="#68c8ff" lut="nolan_steel" />
        </TransitionSeries.Sequence>

        {/* 8. Disguised Peddler offers poisoned apple at cottage door */}
        <TransitionSeries.Sequence durationInFrames={234} name="C3_03_毒苹果诱惑">
          <ShotDoorApple />
        </TransitionSeries.Sequence>

        {/* 9. Bespoke Macro ECU: Half-Red / Half-White Poisoned Apple */}
        <TransitionSeries.Sequence durationInFrames={124} name="C3_04_ECU_红白毒果">
          <ShotAppleECU />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* 10. Silent sorrowful clock B-Roll (3 days of mourning) */}
        <TransitionSeries.Sequence durationInFrames={172} name="B03_空镜三日哀歌">
          <BrollShot preset="clock_passage" lut="noir_gothic" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* 11. Exposition Montage: Seasons turn while she sleeps */}
        <TransitionSeries.Sequence durationInFrames={68} name="E01_时光轮转">
          <ExpositionMontage mode="calendar_flip" headline="山巅守候 · 宛若安睡" years={[1857, 1858]} lut="nolan_steel" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />

        {/* 12. Glass Coffin on Mountain Summit */}
        <TransitionSeries.Sequence durationInFrames={232} name="C4_01_水晶棺山巅">
          <ShotCoffin showPrince={false} snowAwake={false} />
        </TransitionSeries.Sequence>

        {/* 13. Noble Prince requests the Glass Coffin */}
        <TransitionSeries.Sequence durationInFrames={184} name="C4_02_王子祈请">
          <ShotCoffin showPrince snowAwake={false} />
        </TransitionSeries.Sequence>

        {/* 14. Snow White Awakens in the sunlit summit */}
        <TransitionSeries.Sequence durationInFrames={282} name="C4_03_苏醒破晓">
          <ShotCoffin showPrince snowAwake />
        </TransitionSeries.Sequence>

        {/* 15. Snow White thanks Prince & Dwarfs — Intimate MCU Cutaway! */}
        <TransitionSeries.Sequence durationInFrames={184} name="C4_04_感恩重逢">
          <ShotCottage showDwarfs snowView="three_quarter" snowSpeaking={0.85} cameraPreset="mcu_speaker" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 16 })} />

        {/* 16. Evil Queen shock flash before justice */}
        <TransitionSeries.Sequence durationInFrames={104} name="C4_05_继母败露">
          <ShotQueenHall />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 26 })} />

        {/* 17. EPIC GRAND FINALE: Sunlit Royal Wedding with 32 Procedural Guests + Front Royal Couple! */}
        <TransitionSeries.Sequence durationInFrames={362} name="C4_06_阳光婚宴终章">
          <ShotWedding />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* TRACK 2: Auto-Ducking Cello Noir BGM */}
      <Audio src={staticFile("audio/bgm/fairytale_cello_noir.mp3")} volume={bgmVolume} loop />

      {/* TRACK 3: Foley SFX */}
      <Sequence from={774} durationInFrames={80}><Audio src={staticFile("audio/sfx/mirror_shimmer.mp3")} volume={0.6} /></Sequence>
      <Sequence from={1224} durationInFrames={70}><Audio src={staticFile("audio/sfx/dramatic_impact.mp3")} volume={0.78} /></Sequence>

      {/* TRACK 4: Decoupled Audio-First Voice & Borderless Subtitles */}
      {VO_ACT2.map((c) => (
        <Sequence key={c.id} from={c.start} durationInFrames={c.dur} name={`VO_${c.id}`}>
          <Audio src={staticFile(c.file)} volume={0.96} />
          <CleanSubtitle speaker={c.speaker || undefined} text={c.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
