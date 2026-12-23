import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import {
  AtmosphereFX,
  AtmosphericLightPool,
  AtmosphericMountains,
  BrollShot,
  CinemaFilmComposer,
  CinemaOpticsLayer,
  CinemaStageCamera,
  CinemaTitleCard,
  CrowdLayer,
  DepthLayer,
  DirectionalCastShadow,
  EnchantedForestLayer,
  EndCreditsRoll,
  ExpositionMontage,
  FullBodyRig,
  GlowingLantern,
  MagicAuraRing,
  OverTheShoulderShot,
  StarrySkyBackdrop,
  StoneMasonryPattern,
  TwoShotDialogue,
  WoodPlankPattern,
  computeFilmDuration,
  getColorScript,
  evaluateRealSpeechEnvelope,
  evaluateSpeakerTrackCamera,
  evaluateWalkPath,
  type AudioEnvelopeMap,
  type ColorScriptMood,
  type ComposerShotSpec,
  type ComposerVoiceCue,
  type ComposerSfxCue,
} from "@cinevec/engine";
import {
  MirrorHallRackFocusV3,
  SevenMountainsHorizonV3,
  SKIN_BIRTH_QUEEN,
  SKIN_EVIL_QUEEN,
  SKIN_SNOW_WHITE,
  SKIN_HUNTSMAN,
} from "../snow-white-v3/SnowWhiteStagesV3";
import {
  CottageDoorAppleStageV3,
  GlassCoffinSummitV3,
  PoisonAppleECUV3,
  SKIN_DWARF_A,
  SKIN_DWARF_B,
  SKIN_PRINCE,
} from "../snow-white-v3/SnowWhiteAct2Stages";
import { SnowWhiteHD2DHall } from "../snow-white-v3/SnowWhiteHD2DHall";
import {
  EmbroideryNeedleInsert,
  BloodDropsInsert,
  WhiteSnowMontage,
  CrimsonBloomMontage,
  EbonyFrameMontage,
  MirrorOracleInsert,
  QueenCrownEyeInsert,
  DaggerDrawInsert,
  ForestCanopyMoonInsert,
  VelvetBoxInsert,
  SaltCauldronInsert,
} from "../svg/MontageInserts";
import { WinterPalaceExterior } from "../svg/Stages";
import LIPSYNC_ENVELOPES_RAW from "./lipsync-envelopes.json";

const LIPSYNC_ENVELOPES: AudioEnvelopeMap = LIPSYNC_ENVELOPES_RAW;
const speechOf = (globalFrame: number, speaker: string) =>
  evaluateRealSpeechEnvelope(globalFrame, V4_VOICE_CUES, speaker, LIPSYNC_ENVELOPES);

const FPS = 24;

// ===== UNIFIED COLOR-SCRIPT OPTICS WRAPPER =====
const MoodOptics: React.FC<{
  mood: ColorScriptMood;
  lightX?: number;
  lightY?: number;
  children: React.ReactNode;
}> = ({ mood, lightX = 640, lightY = 95, children }) => {
  const frame = useCurrentFrame();
  const cs = getColorScript(mood);
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut={cs.lut}
      grain={cs.grain}
      godRays={cs.godRays}
      lightX={lightX}
      lightY={lightY}
      rayColor={cs.rayColor}
      halationColor={cs.halationColor}
      halation={cs.halation}
      anamorphicFlare={cs.anamorphicFlare}
      flareColor={cs.flareColor}
      storybookPaper={cs.storybookPaper}
      vignette={0.54}
      bokehCount={14}
    >
      {children}
    </CinemaOpticsLayer>
  );
};

// ===== EXACT SHOT-START MAP (Eliminates manual global frame offset drift forever!) =====
interface ShotTiming {
  id: string;
  dur: number;
  tr?: "cut" | "fade";
  trF?: number;
}

const TIMING_PLAN: ShotTiming[] = [
  { id: "T01", dur: 96 }, // 0..96
  { id: "B01", dur: 76, tr: "fade", trF: 14 }, // 82..158
  { id: "P01", dur: 112 }, // 158..270  (v4_p1 starts 158)
  { id: "M01", dur: 48 }, // 270..318
  { id: "M02", dur: 68 }, // 318..386
  { id: "M03", dur: 46 }, // 386..432
  { id: "M04", dur: 46 }, // 432..478
  { id: "M05", dur: 52 }, // 478..530
  { id: "E01", dur: 68, tr: "fade", trF: 14 }, // 516..584  (v4_p2 plays across E01 + S01)
  { id: "S01", dur: 170, tr: "fade", trF: 14 }, // 570..740
  { id: "S02", dur: 148, tr: "fade", trF: 14 }, // 726..874  (v4_q1 plays 740..868)
  { id: "M06", dur: 158 }, // 874..1032 (v4_m1 plays 880..1023)
  { id: "M07", dur: 64 }, // 1032..1096
  { id: "B02", dur: 56 }, // 1096..1152
  { id: "S02b", dur: 168 }, // 1152..1320 (Queen orders Huntsman — v4_q2 plays 1160..1308)
  { id: "M08", dur: 76, tr: "fade", trF: 12 }, // 1308..1384
  { id: "M09", dur: 60 }, // 1384..1444
  { id: "S03", dur: 186 }, // 1444..1630 (v4_sw1 plays 1452..1618)
  { id: "S04", dur: 196 }, // 1630..1826 (v4_h1 plays 1638..1814)
  { id: "M10", dur: 68, tr: "fade", trF: 12 }, // 1814..1882
  { id: "S05", dur: 142, tr: "fade", trF: 14 }, // 1868..2010 (Queen triumphs — v4_q3 starts 1874..2059)
  { id: "M10b", dur: 72 }, // 2010..2082 (Salt cauldron boiling)
  { id: "S05b", dur: 128, tr: "fade", trF: 16 }, // 2066..2194 (Snow White runs across Seven Mountains!)
  { id: "B03", dur: 64, tr: "fade", trF: 14 }, // 2180..2244 (Warm steaming tea hearth welcome)
  { id: "S06", dur: 256, tr: "fade", trF: 14 }, // 2230..2486 (v4_c2n1 plays 2238..2474)
  { id: "S07", dur: 214 }, // 2486..2700 (v4_c2d1 plays 2494..2688)
  { id: "S08", dur: 196 }, // 2700..2896 (v4_c2d2 plays 2708..2882)
  { id: "M11", dur: 170, tr: "fade", trF: 14 }, // 2882..3052 (v4_c3m1 plays 2894..3044)
  { id: "S09", dur: 232 }, // 3052..3284 (Peddler offers apple — v4_c5p1 plays 3060..3272)
  { id: "M11b", dur: 132 }, // 3284..3416 (Half-red poisoned apple ECU)
  { id: "B04", dur: 164, tr: "fade", trF: 16 }, // 3400..3564 (3 days of mourning — v4_c5n1 plays 3292..3555)
  { id: "E02", dur: 128, tr: "fade", trF: 14 }, // 3550..3678 (1857 -> 1858 calendar flip)
  { id: "S10", dur: 236, tr: "fade", trF: 14 }, // 3664..3900 (Glass coffin summit — v4_c6n1 plays 3672..3889)
  { id: "S10b", dur: 176 }, // 3900..4076 (Prince requests coffin — v4_pr1 plays 3908..4064)
  { id: "S10c", dur: 290 }, // 4076..4366 (Snow White awakens — v4_c7n1 plays 4084..4355)
  { id: "S10d", dur: 184, tr: "fade", trF: 14 }, // 4352..4536 (Snow White thanks Prince & Dwarfs — v4_c7sw1 plays 4362..4524)
  { id: "S11", dur: 356, tr: "fade", trF: 20 }, // 4516..4872 (Golden wedding finale — v4_c7n2 plays 4532..4850)
  { id: "CR01", dur: 176, tr: "fade", trF: 22 }, // 4850..5026 (End credits AFTER all narration ends!)
];

const START: Record<string, number> = {};
{
  let cur = 0;
  for (let i = 0; i < TIMING_PLAN.length; i++) {
    const s = TIMING_PLAN[i];
    if (i > 0 && s.tr === "fade") cur -= s.trF ?? 14;
    START[s.id] = cur;
    cur += s.dur;
  }
}

const durOf = (id: string) => TIMING_PLAN.find((x) => x.id === id)!.dur;
const trOf = (id: string) => TIMING_PLAN.find((x) => x.id === id)!;

// ===== AUDIO-FIRST VOICE TRACK (100% LOCKED TO SHOT STARTS — ZERO DRIFT!) =====
export const V4_VOICE_CUES: ComposerVoiceCue[] = [
  { id: "v4_p1", speaker: "生母王后", text: "但愿我能有一个孩子，肌肤如雪一般洁白，双唇如血一般鲜红，乌发如这乌木窗框一般漆黑。", audioFile: "audio/v2/v2_p1.mp3", startFrame: START.P01 + 6, durationInFrames: 240 },
  { id: "v4_p2", speaker: "", text: "白雪如愿降生，生母却随冬雪消逝。一年后，虚荣的新皇后踏入了王宫。", audioFile: "audio/v2/v2_p2.mp3", startFrame: START.E01 + 6, durationInFrames: 207 },
  { id: "v4_q1", speaker: "继母皇后", text: "魔镜啊魔镜，告诉我，这片国度里最美的女人是谁？", audioFile: "audio/v2/v2_c1_q1.mp3", startFrame: START.S02 + 12, durationInFrames: 128 },
  { id: "v4_m1", speaker: "魔镜", text: "王后啊，您固然美艳动人，可七岁的白雪公主，比您美上一千倍。", audioFile: "audio/v2/v2_c1_m1.mp3", startFrame: START.M06 + 8, durationInFrames: 143 },
  { id: "v4_q2", speaker: "继母皇后", text: "猎人，把她带进幽暗密林处决，把她的肺与心装进木匣带回来！", audioFile: "audio/v2/v2_c1_q2.mp3", startFrame: START.S02b + 8, durationInFrames: 148 },
  { id: "v4_sw1", speaker: "白雪公主", text: "求求你，好心的猎人，饶了我吧！我会跑进荒野，永远不再回王宫！", audioFile: "audio/v2/v2_c1_sw1.mp3", startFrame: START.S03 + 8, durationInFrames: 166 },
  { id: "v4_h1", speaker: "皇家猎人", text: "快往七座山那边跑吧，可怜的孩子！我猎一头野猪取心去向皇后交差。", audioFile: "audio/v2/v2_c1_h1.mp3", startFrame: START.S04 + 8, durationInFrames: 176 },
  { id: "v4_q3", speaker: "继母皇后", text: "很好。把这副心肝交给御厨加盐煮熟，世间最美的宝座永远属于我。", audioFile: "audio/v2/v2_c1_q3.mp3", startFrame: START.S05 + 8, durationInFrames: 185 },
  { id: "v4_c2n1", speaker: "", text: "白雪公主翻越七座高山，在林间发现一座亮着暖灯的小木屋，精疲力竭地睡在了第七张小床上。", audioFile: "audio/v2/v2_c2_n1.mp3", startFrame: START.S06 + 8, durationInFrames: 236 },
  { id: "v4_c2d1", speaker: "小矮人", text: "天哪，谁坐了我的小椅子，谁吃了我的小面包？快看，床上睡着一位美丽的姑娘！", audioFile: "audio/v2/v2_c2_d1.mp3", startFrame: START.S07 + 8, durationInFrames: 194 },
  { id: "v4_c2d2", speaker: "小矮人", text: "你安心住下吧！但切记——我们去山里挖矿时，千万不要给任何陌生人开门！", audioFile: "audio/v2/v2_c2_d2.mp3", startFrame: START.S08 + 8, durationInFrames: 174 },
  { id: "v4_c3m1", speaker: "魔镜", text: "王后啊，七座山那头的小矮人家中，白雪公主依然比您美上一千倍。", audioFile: "audio/v2/v2_c3_m1.mp3", startFrame: START.M11 + 10, durationInFrames: 150 },
  { id: "v4_c5p1", speaker: "乔装老货郎", text: "怕有毒？你看，我把苹果切开，自己吃掉白色这半——红色这半送给你，多诱人啊！", audioFile: "audio/v2/v2_c5_p1.mp3", startFrame: START.S09 + 8, durationInFrames: 212 },
  { id: "v4_c5n1", speaker: "", text: "白雪刚咬下那半红苹果，便悄然倒下。小矮人们搜遍全身再无丝带与毒梳，痛哭三日无力回天。", audioFile: "audio/v2/v2_c5_n1.mp3", startFrame: START.M11b + 10, durationInFrames: 263 },
  { id: "v4_c6n1", speaker: "", text: "因她容颜宛若安睡，小矮人们打造了一座全透明鎏金刻字水晶棺，安放在山巅日夜守候。", audioFile: "audio/v2/v2_c6_n1.mp3", startFrame: START.S10 + 8, durationInFrames: 217 },
  { id: "v4_pr1", speaker: "骑士王子", text: "小矮人们，请把这水晶棺交给我吧，我发誓会像爱护生命一样珍重她。", audioFile: "audio/v2/v2_c7_pr1.mp3", startFrame: START.S10b + 8, durationInFrames: 156 },
  { id: "v4_c7n1", speaker: "", text: "侍从抬棺行进时被树根猛然绊倒！剧烈一震，卡在公主喉间的毒苹果块骤然吐出，白雪睁眼苏醒！", audioFile: "audio/v2/v2_c7_n1.mp3", startFrame: START.S10c + 8, durationInFrames: 271 },
  { id: "v4_c7sw1", speaker: "白雪公主", text: "我这是在哪里？谢谢你，善良的王子，还有一直守护我的小矮人们！", audioFile: "audio/v2/v2_c7_sw1.mp3", startFrame: START.S10d + 10, durationInFrames: 162 },
  { id: "v4_c7n2", speaker: "", text: "盛大的阳光婚宴上，恶毒的继母被识破，踏上炽热的红铁鞋不停狂舞，终至力竭消散。从此，白雪与王子幸福相伴。", audioFile: "audio/v2/v2_c7_n2.mp3", startFrame: START.S11 + 14, durationInFrames: 318 },
];

const V4_SFX_CUES: ComposerSfxCue[] = [
  { id: "wind", audioFile: "audio/sfx/winter_wind.mp3", startFrame: START.B01, durationInFrames: 88, volume: 0.48 },
  { id: "blood", audioFile: "audio/sfx/blood_drops.mp3", startFrame: START.M02, durationInFrames: 64, volume: 0.78 },
  { id: "mirror1", audioFile: "audio/sfx/mirror_shimmer.mp3", startFrame: START.S02, durationInFrames: 82, volume: 0.6 },
  { id: "mirror2", audioFile: "audio/sfx/mirror_shimmer.mp3", startFrame: START.M06, durationInFrames: 78, volume: 0.62 },
  { id: "dagger", audioFile: "audio/sfx/dagger_draw.mp3", startFrame: START.M09, durationInFrames: 60, volume: 0.8 },
  { id: "casket", audioFile: "audio/sfx/box_latch.mp3", startFrame: START.M10, durationInFrames: 60, volume: 0.74 },
  { id: "mirror3", audioFile: "audio/sfx/mirror_shimmer.mp3", startFrame: START.M11, durationInFrames: 80, volume: 0.6 },
  { id: "impact", audioFile: "audio/sfx/dramatic_impact.mp3", startFrame: START.M11b, durationInFrames: 72, volume: 0.78 },
];

// ===== SCENES =====
const V4WindowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const speaking = evaluateSpeechEnvelope(START.P01 + frame, V4_VOICE_CUES, "生母王后");
  const cs = getColorScript("winter_melancholy");
  return (
    <MoodOptics mood="winter_melancholy">
      <CinemaStageCamera preset="slow_push_in" focusX={600} focusY={410} aperture={3.8} seed="v4_win">
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <defs>
            <linearGradient id="v4_winSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cs.skyTop} />
              <stop offset="60%" stopColor={cs.skyMid} />
              <stop offset="100%" stopColor={cs.skyBot} />
            </linearGradient>
            <clipPath id="v4_winClip">
              <path d="M 468,492 L 468,175 Q 640,42 812,175 L 812,492 Z" />
            </clipPath>
          </defs>
          <DepthLayer depth="far" blurScale={0.45}>
            <rect x={-140} y={-100} width={1560} height={920} fill="#140f20" />
            <g clipPath="url(#v4_winClip)">
              <rect x={440} y={40} width={400} height={470} fill="url(#v4_winSky)" />
              <path d="M 440,492 Q 530,380 620,435 T 840,395 L 840,510 L 440,510 Z" fill="#182c48" />
              <AtmosphereFX preset="snow" t={t} count={38} opacity={0.9} />
            </g>
          </DepthLayer>
          <DepthLayer depth="mid" blurScale={0.3}>
            <path d="M 468,492 L 468,175 Q 640,42 812,175 L 812,492 Z" fill="none" stroke="#0b0810" strokeWidth={22} />
            <line x1={640} y1={108} x2={640} y2={492} stroke="#0b0810" strokeWidth={13} />
            <line x1={468} y1={288} x2={812} y2={288} stroke="#0b0810" strokeWidth={12} />
            <path d="M 358,36 L 472,36 Q 436,240 462,592 L 348,592 Z" fill="#42142e" stroke="#180814" strokeWidth={3} />
            <path d="M 808,36 L 922,36 L 932,592 L 818,592 Q 844,240 808,36 Z" fill="#42142e" stroke="#180814" strokeWidth={3} />
            <rect x={-140} y={588} width={1560} height={220} fill="#140e1e" />
          </DepthLayer>
          <DepthLayer depth="hero">
            <FullBodyRig x={560} groundY={606} lookAtX={740} t={t} action={speaking > 0.05 ? "talk" : "idle"} speaking={speaking} emotion="wonder" scale={1.06} skin={SKIN_BIRTH_QUEEN} />
          </DepthLayer>
          <DepthLayer depth="fore" blurScale={0.8}>
            <AtmosphereFX preset="dust_motes" t={t} count={16} opacity={0.4} />
          </DepthLayer>
        </svg>
      </CinemaStageCamera>
    </MoodOptics>
  );
};

const V4CourtyardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cs = getColorScript("gothic_tension");
  const walk = evaluateWalkPath(t, { fromX: 250, toX: 540, startTime: 0, duration: 7.0, gait: "walk", arriveAction: "idle" });
  return (
    <MoodOptics mood="gothic_tension" lightX={960} lightY={140}>
      <CinemaStageCamera preset="establishing_crane" focusX={640} focusY={420} aperture={4.0} seed="v4_court">
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <defs>
            <linearGradient id="v4_cSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cs.skyTop} />
              <stop offset="55%" stopColor={cs.skyMid} />
              <stop offset="100%" stopColor={cs.skyBot} />
            </linearGradient>
          </defs>
          <DepthLayer depth="far" blurScale={0.5}>
            <rect x={-160} y={-100} width={1600} height={920} fill="url(#v4_cSky)" />
            <circle cx={960} cy={148} r={145} fill="#c8dcff" opacity={0.22} style={{ filter: "blur(28px)" }} />
            <circle cx={960} cy={148} r={58} fill="#f6f2e0" opacity={0.94} />
          </DepthLayer>
          <DepthLayer depth="mid" blurScale={0.3}>
            <g fill="#121126" stroke="#302d54" strokeWidth={2}>
              <rect x={220} y={365} width={840} height={180} />
              <rect x={290} y={230} width={96} height={315} />
              <path d="M 278,230 L 338,85 L 398,230 Z" />
              <rect x={894} y={230} width={96} height={315} />
              <path d="M 882,230 L 942,85 L 1002,230 Z" />
              <rect x={470} y={195} width={340} height={350} />
              <path d="M 455,195 L 640,26 L 825,195 Z" />
              <circle cx={640} cy={272} r={42} fill="#1d1838" stroke="#f2c868" strokeWidth={3} />
              <path d="M 580,545 L 580,430 Q 640,372 700,430 L 700,545 Z" fill="#070610" stroke="#524676" strokeWidth={3} />
            </g>
            <rect x={-160} y={530} width={1600} height={240} fill="#161428" />
            <CrowdLayer count={26} t={t} mode="royal_guard" groundRange={[545, 598]} direction={1} speed={32} palette={["#242442", "#2e1a36", "#1d2238", "#3a2244"]} fogColor={cs.fogColor} seed={101} />
          </DepthLayer>
          <DepthLayer depth="hero">
            <FullBodyRig x={walk.x} groundY={648} facing={walk.facing} view="side" t={t} action={walk.action} scale={1.08} skin={SKIN_EVIL_QUEEN} />
            <AtmosphereFX preset="snow" t={t} count={30} opacity={0.55} />
          </DepthLayer>
          <DepthLayer depth="fore" blurScale={0.85}>
            <rect x={-45} y={-40} width={105} height={780} fill="#080712" opacity={0.86} />
            <rect x={1220} y={-40} width={105} height={780} fill="#080712" opacity={0.86} />
          </DepthLayer>
        </svg>
      </CinemaStageCamera>
    </MoodOptics>
  );
};

const V4ForestDialogueScene: React.FC<{ globalStart: number; mode: "plead" | "spare" }> = ({ globalStart, mode }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const huntsmanSpeaking = speechOf(globalStart + frame, "皇家猎人");
  return (
    <MoodOptics mood="winter_melancholy" lightX={640} lightY={140}>
      <CinemaStageCamera preset={mode === "plead" ? "tension_handheld" : "dialogue_ots"} focusX={600} focusY={450} aperture={4.2} seed={`v4_f_${mode}`}>
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <DepthLayer depth="far" blurScale={0.45}>
            <StarrySkyBackdrop frame={frame} skyTop="#050d18" skyMid="#0e2436" skyBot="#1e4452" moonX={640} moonY={142} moonRadius={62} moonColor="#edf8ff" starCount={36} />
          </DepthLayer>
          <DepthLayer depth="mid" blurScale={0.25}>
            <EnchantedForestLayer frame={frame} farTreeColor="#0d202e" midTreeColor="#08151f" foreBranchColor="#040b10" canopyTint="#163244" groundY={602} />
            <AtmosphericLightPool cx={640} cy={622} rx={250} ry={28} color="#7ce2ff" opacity={0.22} />
          </DepthLayer>
          <DepthLayer depth="hero">
            {mode === "spare" ? (
              <OverTheShoulderShot
                foregroundSide="right"
                foreground={{ skin: SKIN_SNOW_WHITE, action: "idle", emotion: "wonder" }}
                subject={{
                  skin: SKIN_HUNTSMAN,
                  action: huntsmanSpeaking > 0.05 ? "talk" : "point",
                  emotion: "sad",
                  speaking: huntsmanSpeaking,
                }}
                t={t}
                lightX={640}
                lightY={140}
                subjectGroundY={628}
                subjectScale={1.22}
              />
            ) : (
              <TwoShotDialogue
                left={{
                  speakerName: "皇家猎人",
                  x: 455,
                  skin: SKIN_HUNTSMAN,
                  scale: 1.08,
                  emotion: "sad",
                  idleAction: "idle",
                }}
                right={{
                  speakerName: "白雪公主",
                  x: 745,
                  skin: SKIN_SNOW_WHITE,
                  scale: 1.04,
                  emotion: "fear",
                  idleAction: "kneel",
                }}
                groundY={635}
                globalFrame={globalStart + frame}
                t={t}
                voiceCues={V4_VOICE_CUES}
              />
            )}
            <AtmosphereFX preset="fireflies" t={t} count={18} />
          </DepthLayer>
        </svg>
      </CinemaStageCamera>
    </MoodOptics>
  );
};

const V4CottageScene: React.FC<{ globalStart: number; preset?: "pan_reveal" | "mcu_speaker" }> = ({ globalStart, preset = "pan_reveal" }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fire = Math.sin(t * 9.5);
  const track = evaluateSpeakerTrackCamera({
    globalFrame: globalStart + frame,
    voiceCues: V4_VOICE_CUES,
    speakers: [
      { speaker: "小矮人", x: 435 },
      { speaker: "白雪公主", x: 640 },
    ],
    maxPanX: 38,
    speakZoomBoost: 0.03,
  });
  return (
    <MoodOptics mood="warm_hearth" lightX={640} lightY={85}>
      <CinemaStageCamera preset={preset} focusX={590 - track.panX} focusY={450} aperture={3.8} seed={`v4_cot_${preset}`}>
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <defs>
            <WoodPlankPattern id="v4_cotWall" baseColor="#4a2b19" plankDark="#392012" plankLight="#5c3822" grainColor="#231209" orientation="horizontal" />
            <WoodPlankPattern id="v4_cotFloor" baseColor="#2e1a0f" plankDark="#22130a" plankLight="#3c2315" grainColor="#140a05" orientation="vertical" />
            <StoneMasonryPattern id="v4_hearthStone" baseColor="#40322c" stoneLight="#52423a" stoneDark="#2e231e" mortarColor="#1c1410" />
          </defs>
          <DepthLayer depth="far" blurScale={0.5}>
            <rect x={-140} y={-100} width={1560} height={920} fill="url(#v4_cotWall)" />
            <rect x={545} y={138} width={190} height={182} rx={10} fill="#16283e" />
            <circle cx={675} cy={185} r={22} fill="#eef6ff" opacity={0.85} />
          </DepthLayer>
          <DepthLayer depth="mid" blurScale={0.3}>
            <rect x={545} y={138} width={190} height={182} rx={10} fill="none" stroke="#24140a" strokeWidth={12} />
            <path d="M 178,605 L 178,425 Q 275,355 372,425 L 372,605 Z" fill="url(#v4_hearthStone)" stroke="#1e1410" strokeWidth={6} />
            <path d="M 206,605 L 206,458 Q 275,408 344,458 L 344,605 Z" fill="#180e0a" />
            <path d={`M 244,580 Q 260,${515 + fire * 10} 275,535 Q 290,${505 - fire * 10} 306,580 Z`} fill="#ff7a24" />
            <GlowingLantern x={450} y={56} frame={frame} scale={1.08} />
            <GlowingLantern x={845} y={64} frame={frame + 18} scale={0.96} />
            <rect x={850} y={248} width={220} height={14} rx={3} fill="#2a180e" />
            <rect x={875} y={208} width={28} height={40} rx={6} fill="#c47a44" />
            <rect x={958} y={198} width={16} height={50} fill="#8c2e38" />
            <rect x={-140} y={602} width={1560} height={200} fill="url(#v4_cotFloor)" />
            <AtmosphericLightPool cx={275} cy={622} rx={210} ry={34} color="#ff9d42" opacity={0.3} flicker={0.6} frame={frame} />
            <ellipse cx={640} cy={636} rx={290} ry={28} fill="#7e2c34" opacity={0.62} stroke="#d4a052" strokeWidth={3} />
          </DepthLayer>
          <DepthLayer depth="hero">
            <TwoShotDialogue
              left={{ speakerName: "小矮人", x: 435, skin: SKIN_DWARF_A, scale: 0.96, emotion: "wonder" }}
              right={{ speakerName: "白雪公主", x: 640, skin: SKIN_SNOW_WHITE, scale: 0.98, emotion: "happy" }}
              groundY={628}
              globalFrame={globalStart + frame}
              t={t}
              voiceCues={V4_VOICE_CUES}
            />
            <FullBodyRig x={825} groundY={628} lookAtX={640} t={t + 0.8} action="idle" emotion="happy" scale={0.96} skin={SKIN_DWARF_B} />
            <FullBodyRig x={950} groundY={628} lookAtX={640} t={t + 1.4} action="idle" emotion="happy" scale={0.92} skin={SKIN_DWARF_A} />
          </DepthLayer>
          <DepthLayer depth="fore" blurScale={0.85}>
            <AtmosphereFX preset="embers" t={t} count={16} opacity={0.6} />
          </DepthLayer>
        </svg>
      </CinemaStageCamera>
    </MoodOptics>
  );
};

const V4WeddingFinaleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cs = getColorScript("golden_triumph");
  return (
    <MoodOptics mood="golden_triumph" lightX={640} lightY={180}>
      <CinemaStageCamera preset="pull_back_finale" focusX={640} focusY={460} aperture={3.6} seed="v4_wed">
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <defs>
            <linearGradient id="v4_gSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cs.skyTop} />
              <stop offset="48%" stopColor={cs.skyMid} />
              <stop offset="100%" stopColor={cs.skyBot} />
            </linearGradient>
          </defs>
          <DepthLayer depth="far" blurScale={0.4}>
            <rect x={-160} y={-100} width={1600} height={920} fill="url(#v4_gSky)" />
            <circle cx={640} cy={270} r={240} fill="#fff4cc" opacity={0.42} style={{ filter: "blur(34px)" }} />
          </DepthLayer>
          <DepthLayer depth="mid" blurScale={0.25}>
            <g fill="#362232" stroke="#684550" strokeWidth={2}>
              <rect x={260} y={240} width={760} height={300} />
              {Array.from({ length: 15 }).map((_, i) => (
                <rect key={`cr_${i}`} x={268 + i * 50} y={226} width={28} height={18} fill="#362232" />
              ))}
              <path d="M 240,240 L 350,72 L 460,240 Z" fill="#2a1928" />
              <path d="M 505,240 L 640,22 L 775,240 Z" fill="#2a1928" />
              <path d="M 820,240 L 930,72 L 1040,240 Z" fill="#2a1928" />
              {[350, 930].map((bx, i) => (
                <path key={`b_${i}`} d={`M ${bx},38 Q ${bx + 24},${42 + Math.sin(t * 4 + i) * 6} ${bx + 48},46 L ${bx + 38},54 L ${bx + 48},62 L ${bx},58 Z`} fill="#c9223a" stroke="#f2c868" strokeWidth={1.4} />
              ))}
              <g transform="translate(640, 298)">
                <circle r={48} fill="#2a1828" stroke="#f2c868" strokeWidth={3.5} />
                {Array.from({ length: 8 }).map((_, i) => (
                  <ellipse key={i} cx={0} cy={-26} rx={7} ry={17} fill={i % 2 === 0 ? "#ffe48c" : "#ff9eb0"} opacity={0.78} transform={`rotate(${i * 45})`} stroke="none" />
                ))}
                <circle r={12} fill="#fff4c4" stroke="none" />
              </g>
            </g>
            <rect x={-160} y={530} width={1600} height={240} fill="#3a282c" />
            <polygon points="520,530 760,530 890,740 390,740" fill="#a82034" opacity={0.92} stroke="#f2c868" strokeWidth={3} />
            <AtmosphericLightPool cx={640} cy={635} rx={300} ry={58} color="#ffe08c" opacity={0.34} />
            <CrowdLayer count={32} t={t} mode="pedestrians" groundRange={[540, 595]} direction={0} speed={22} palette={["#5e2c44", "#2e3c64", "#7c5838", "#3a4c42", "#6e4c64"]} fogColor={cs.fogColor} seed={2026} />
          </DepthLayer>
          <DepthLayer depth="hero">
            <FullBodyRig x={575} groundY={638} facing={1} view="front" emotion="happy" t={t} action="idle" scale={1.06} lightX={640} skin={SKIN_PRINCE} />
            <FullBodyRig x={705} groundY={638} facing={-1} view="front" emotion="happy" t={t} action="idle" scale={1.0} lightX={640} skin={SKIN_SNOW_WHITE} />
          </DepthLayer>
          <DepthLayer depth="fore" blurScale={0.6}>
            <AtmosphereFX preset="petals" t={t} count={26} />
          </DepthLayer>
        </svg>
      </CinemaStageCamera>
    </MoodOptics>
  );
};

const InsertWrap: React.FC<{ mood: ColorScriptMood; fn: (f: number, p: number, t: number) => React.ReactNode }> = ({ mood, fn }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <MoodOptics mood={mood}>{fn(frame, frame / Math.max(1, durationInFrames - 1), frame / FPS)}</MoodOptics>;
};

const MirrorHallWrap: React.FC<{
  queenAction?: "talk" | "point" | "shock" | "idle";
  showHuntsman?: boolean;
  speaker?: string;
  globalStart: number;
  focusDepth?: number;
}> = ({ queenAction = "talk", showHuntsman = false, speaker, globalStart, focusDepth = 1.0 }) => {
  const frame = useCurrentFrame();
  const speaking = speaker ? evaluateSpeechEnvelope(globalStart + frame, V4_VOICE_CUES, speaker) : 0;
  return (
    <MoodOptics mood="gothic_tension">
      <MirrorHallRackFocusV3
        t={frame / FPS}
        focusDepth={focusDepth}
        queenAction={queenAction}
        queenSpeaking={speaking}
        showHuntsman={showHuntsman}
      />
    </MoodOptics>
  );
};

const SevenMtnsWrap: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <MoodOptics mood="golden_triumph" lightX={640} lightY={420}>
      <SevenMountainsHorizonV3 t={frame / FPS} />
    </MoodOptics>
  );
};

const DoorAppleWrap: React.FC = () => {
  const frame = useCurrentFrame();
  const speaking = speechOf(START.S09 + frame, "乔装老货郎");
  return (
    <MoodOptics mood="poison_dread">
      <CottageDoorAppleStageV3 t={frame / FPS} peddlerSpeaking={speaking} />
    </MoodOptics>
  );
};

const CoffinWrap: React.FC<{ showPrince?: boolean; snowAwake?: boolean }> = ({ showPrince = false, snowAwake = false }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cs = getColorScript("alpine_hope");
  return (
    <MoodOptics mood="alpine_hope" lightX={940} lightY={135}>
      <CinemaStageCamera preset={snowAwake ? "dramatic_dolly" : "establishing_crane"} focusX={640} focusY={480} aperture={3.5} seed={`v4_cof_${showPrince}_${snowAwake}`}>
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          <DepthLayer depth="far" blurScale={0.4}>
            <StarrySkyBackdrop frame={frame} skyTop={cs.skyTop} skyMid={cs.skyMid} skyBot={cs.skyBot} moonX={940} moonY={138} moonRadius={58} moonColor="#fff4d8" starCount={44} />
          </DepthLayer>
          <DepthLayer depth="mid" blurScale={0.2}>
            <AtmosphericMountains frame={frame} farColor="#2b4268" midColor="#1e2f4f" nearColor="#121c30" mistColor="#a8cce8" rimHighlight="#e2f2ff" horizonY={560} />
            <AtmosphericLightPool cx={610} cy={595} rx={270} ry={44} color="#bce8ff" opacity={0.26} />
          </DepthLayer>
          <DepthLayer depth="hero">
            {/* Gilded Crystal Coffin on Summit Pedestal */}
            <g transform="translate(445, 422)">
              <rect x={0} y={96} width={330} height={82} rx={7} fill="#261c14" stroke="#e4c26a" strokeWidth={4} />
              <rect x={16} y={110} width={298} height={54} rx={4} fill="#1b130d" stroke="#8a6c34" strokeWidth={1.6} opacity={0.7} />
              <rect x={22} y={2} width={286} height={96} rx={16} fill="#9ad4f8" fillOpacity={0.22} stroke="#f2d67c" strokeWidth={4.5} />
              {/* Glass reflections */}
              <line x1={68} y1={14} x2={98} y2={84} stroke="#ffffff" strokeWidth={5} opacity={0.28} strokeLinecap="round" />
              <line x1={232} y1={14} x2={252} y2={84} stroke="#ffffff" strokeWidth={4} opacity={0.22} strokeLinecap="round" />
              {/* Sleeping Snow White silhouette inside coffin when not awake */}
              {!snowAwake && (
                <g transform="translate(56, 46)">
                  <rect x={40} y={8} width={68} height={32} rx={8} fill="#244890" />
                  <polygon points="106,8 206,12 206,40 106,40" fill="#e6c444" />
                  <circle cx={24} cy={22} r={20} fill="#fde2cc" stroke="#181e2c" strokeWidth={2} />
                  <path d="M 6,16 Q 16,-4 42,10 Q 32,24 6,16 Z" fill="#141824" />
                </g>
              )}
            </g>

            {snowAwake && (
              <>
                <MagicAuraRing cx={590} cy={472} frame={frame} radius={118} color="#bfeaff" opacity={0.78} />
                <DirectionalCastShadow x={590} groundY={604} lightX={940} lightY={135} height={175} />
                <FullBodyRig x={590} groundY={604} lookAtX={360} t={t} action="talk" emotion="wonder" scale={1.04} lightX={940} skin={SKIN_SNOW_WHITE} />
              </>
            )}

            {showPrince && (
              <>
                <DirectionalCastShadow x={335} groundY={608} lightX={940} lightY={135} height={185} />
                <FullBodyRig x={335} groundY={608} lookAtX={600} t={t} action={snowAwake ? "idle" : "talk"} emotion={snowAwake ? "happy" : "wonder"} scale={1.08} lightX={940} skin={SKIN_PRINCE} />
              </>
            )}

            <FullBodyRig x={878} groundY={608} lookAtX={610} t={t} action="idle" emotion={snowAwake ? "happy" : "sad"} scale={0.94} lightX={940} skin={SKIN_DWARF_A} />
            <FullBodyRig x={968} groundY={612} lookAtX={610} t={t + 0.9} action="idle" emotion={snowAwake ? "happy" : "sad"} scale={0.9} lightX={940} skin={SKIN_DWARF_B} />
            <AtmosphereFX preset={snowAwake ? "magic_sparkles" : "snow"} t={t} count={24} opacity={0.62} />
          </DepthLayer>
        </svg>
      </CinemaStageCamera>
    </MoodOptics>
  );
};

const RENDERERS: Record<string, () => React.ReactNode> = {
  T01: () => <CinemaTitleCard title="白雪公主" subtitle="乌 木 与 琉 璃" mood="winter_melancholy" atmosphere="snow" />,
  B01: () => <InsertWrap mood="winter_melancholy" fn={(_f, p) => <WinterPalaceExterior zoom={interpolate(p, [0, 1], [1, 1.12], { easing: Easing.inOut(Easing.cubic) })} panY={interpolate(p, [0, 1], [-16, 10])} />} />,
  P01: () => <V4WindowScene />,
  M01: () => <InsertWrap mood="winter_melancholy" fn={(_f, p) => <EmbroideryNeedleInsert progress={p} />} />,
  M02: () => <InsertWrap mood="poison_dread" fn={(_f, p) => <BloodDropsInsert progress={p} />} />,
  M03: () => <InsertWrap mood="winter_melancholy" fn={(f, p) => <WhiteSnowMontage frame={f} progress={p} />} />,
  M04: () => <InsertWrap mood="poison_dread" fn={(_f, p) => <CrimsonBloomMontage progress={p} />} />,
  M05: () => <InsertWrap mood="gothic_tension" fn={(_f, p) => <EbonyFrameMontage progress={p} />} />,
  E01: () => <ExpositionMontage mode="calendar_flip" headline="王宫迎来了新的女主人" years={[1856, 1857]} lut="noir_gothic" />,
  S01: () => <V4CourtyardScene />,
  S02: () => <SnowWhiteHD2DHall />,
  M06: () => <InsertWrap mood="gothic_tension" fn={(_f, p, t) => <MirrorOracleInsert progress={p} t={t} />} />,
  M07: () => <InsertWrap mood="poison_dread" fn={(_f, p, t) => <QueenCrownEyeInsert progress={p} t={t} />} />,
  B02: () => <BrollShot preset="rain_window" accentColor="#5ec8ff" secondaryColor="#d93654" lut="nolan_steel" />,
  S02b: () => <MirrorHallWrap queenAction="point" showHuntsman speaker="继母皇后" globalStart={START.S02b} />,
  M08: () => <InsertWrap mood="winter_melancholy" fn={(_f, p, t) => <ForestCanopyMoonInsert progress={p} t={t} />} />,
  M09: () => <InsertWrap mood="winter_melancholy" fn={(_f, p) => <DaggerDrawInsert progress={p} />} />,
  S03: () => <V4ForestDialogueScene globalStart={START.S03} mode="plead" />,
  S04: () => <V4ForestDialogueScene globalStart={START.S04} mode="spare" />,
  M10: () => <InsertWrap mood="poison_dread" fn={(_f, p) => <VelvetBoxInsert progress={p} />} />,
  S05: () => <MirrorHallWrap queenAction="talk" speaker="继母皇后" globalStart={START.S05} />,
  M10b: () => <InsertWrap mood="poison_dread" fn={(_f, p, t) => <SaltCauldronInsert progress={p} t={t} />} />,
  S05b: () => <SevenMtnsWrap />,
  B03: () => <BrollShot preset="steaming_tea" lut="retro_1987" />,
  S06: () => <V4CottageScene globalStart={START.S06} preset="pan_reveal" />,
  S07: () => <V4CottageScene globalStart={START.S07} preset="mcu_speaker" />,
  S08: () => <V4CottageScene globalStart={START.S08} preset="pan_reveal" />,
  M11: () => <InsertWrap mood="gothic_tension" fn={(_f, p, t) => <MirrorOracleInsert progress={p} t={t} />} />,
  S09: () => <DoorAppleWrap />,
  M11b: () => <InsertWrap mood="poison_dread" fn={(_f, p) => <PoisonAppleECUV3 progress={p} />} />,
  B04: () => <BrollShot preset="clock_passage" lut="noir_gothic" />,
  E02: () => <ExpositionMontage mode="calendar_flip" headline="山巅守候 · 宛若安睡" years={[1857, 1858]} lut="nolan_steel" />,
  S10: () => <CoffinWrap showPrince={false} snowAwake={false} />,
  S10b: () => <CoffinWrap showPrince snowAwake={false} />,
  S10c: () => <CoffinWrap showPrince snowAwake />,
  S10d: () => <V4CottageScene globalStart={START.S10d} preset="mcu_speaker" />,
  S11: () => <V4WeddingFinaleScene />,
  CR01: () => (
    <EndCreditsRoll
      title="白雪公主 · 乌木与琉璃"
      mood="golden_triumph"
      entries={[
        { role: "总导演 / 引擎", name: "CineVec Studio · @cinevec/engine v13.0" },
        { role: "原著故事", name: "格林兄弟《白雪公主》（1857）" },
        { role: "渲染管线", name: "Remotion · Three.js HD-2D · 真实波形口型 & 姿态融合" },
        { role: "角色系统", name: "FullBodyRig v13 · 15 套动作 · 23 轨真实音频口型" },
        { role: "质量门禁", name: "13 大自动化门禁 + cinevec-doctor 全工程资产诊断" },
      ]}
    />
  ),
};

export const V4_SHOTS: ComposerShotSpec[] = TIMING_PLAN.map((t) => ({
  id: t.id,
  name: t.id,
  durationInFrames: t.dur,
  transition: t.tr,
  transitionFrames: t.trF,
  render: RENDERERS[t.id],
}));

export const SNOW_WHITE_V4_FRAMES = computeFilmDuration(V4_SHOTS);

export const SnowWhiteV4Film: React.FC = () => (
  <CinemaFilmComposer
    shots={V4_SHOTS}
    voiceCues={V4_VOICE_CUES}
    sfxCues={V4_SFX_CUES}
    bgm={{ audioFile: "audio/bgm/fairytale_cello_noir.mp3", baseVolume: 0.36, duckVolume: 0.14 }}
    speakerColor="#ffd470"
  />
);
