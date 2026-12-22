import React, { useId } from "react";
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
import { SilhouettePuppet, PuppetRole, PuppetAction } from "../svg/Puppets";
import { DeepForestStage, MirrorHallHorizonStage } from "../svg/Stages";
import {
  QueenHandClenchInsert,
  DaggerDrawInsert,
  VelvetBoxInsert,
  BloodDropsInsert,
  EmbroideryNeedleInsert,
  MirrorOracleInsert,
  QueenCrownEyeInsert,
  ForestCanopyMoonInsert,
  SaltCauldronInsert,
  SnowParticles,
} from "../svg/MontageInserts";
import {
  CinemaCameraState,
  CameraImpulseSpec,
  evaluateCinemaCamera,
  planeTransform,
} from "./CinemaCamera";
import { CinemaOpticsLayer } from "@cinevec/engine";

export interface ActorSpec {
  role: PuppetRole;
  action: PuppetAction;
  x: number;
  y?: number;
  facingRight?: boolean;
  scale?: number;
  propInHand?: "dagger" | "velvet_box" | "apple" | null;
  holdPose?: boolean;
  moveX?: [number, number];
  switchActionAt?: { progress: number; action: PuppetAction; facingRight?: boolean; propInHand?: "dagger" | "velvet_box" | "apple" | null };
}

export interface ShotSpec {
  id: string;
  name: string;
  durationInFrames: number;
  transitionFadeFrames?: number;
  stage?: "mirror_hall" | "deep_forest" | "mirror_hall_horizon";
  insert?:
    | "queen_hand"
    | "dagger_draw"
    | "velvet_box"
    | "blood_drops"
    | "embroidery"
    | "mirror_oracle"
    | "queen_crown_eye"
    | "forest_moon"
    | "salt_cauldron";
  zoom?: [number, number];
  panX?: [number, number];
  handheld?: number;
  impulse?: CameraImpulseSpec;
  cutBlackAt?: number;
  actors?: ActorSpec[];
}

export interface VoiceCue {
  id: string;
  speaker?: string;
  text: string;
  audioFile: string;
  startFrame: number;
  durationInFrames: number;
}

export interface SfxCue {
  id: string;
  audioFile: string;
  startFrame: number;
  durationInFrames: number;
  volume?: number;
}

export interface ChapterTimeline {
  id: string;
  title: string;
  fps: number;
  bgm?: { audioFile: string; baseVolume?: number; duckVolume?: number };
  video_track: ShotSpec[];
  voice_track: VoiceCue[];
  sfx_track: SfxCue[];
}

export function computeTimelineFrames(tl: ChapterTimeline): number {
  let total = 0;
  for (let i = 0; i < tl.video_track.length; i++) {
    total += tl.video_track[i].durationInFrames;
    if (i > 0 && tl.video_track[i].transitionFadeFrames) {
      total -= tl.video_track[i].transitionFadeFrames!;
    }
  }
  return Math.max(24, total);
}

const MirrorHallBase: React.FC<{ t: number; cam: CinemaCameraState; children?: React.ReactNode }> = ({
  t,
  cam,
  children,
}) => {
  const uid = useId().replace(/:/g, "");
  const pulse = 0.78 + Math.sin(t * 3.1) * 0.22;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id={`cp_mh_s_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120a29" />
          <stop offset="48%" stopColor="#2c1759" />
          <stop offset="84%" stopColor="#5a246b" />
          <stop offset="100%" stopColor="#8f3b68" />
        </linearGradient>
        <radialGradient id={`cp_mh_m_${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#d4fcff" />
          <stop offset="45%" stopColor="#48d1ff" />
          <stop offset="100%" stopColor="#0b1d45" />
        </radialGradient>
        <radialGradient id={`cp_mh_c_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd87a" stopOpacity="0.48" />
          <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`cp_mh_sh_${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#9be7ff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#9be7ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill={`url(#cp_mh_s_${uid})`} />
      {/* Plane 1 (depth 0.36): Carved Gothic Stained-Glass Cathedral Rose Window & Volumetric Shafts */}
      <g transform={planeTransform(cam, 0.36)}>
        {/* Pointed Gothic Lancet Arch Backglow */}
        <path d="M415,580 L415,245 Q640,25 865,245 L865,580 Z" fill="#180d33" stroke="#090512" strokeWidth={12} />
        <circle cx={640} cy={255} r={178} fill="#140b2b" stroke="#080410" strokeWidth={10} />
        <circle cx={640} cy={255} r={134} fill="none" stroke="#f4c96b" strokeWidth={2} opacity={0.35} />
        <circle cx={640} cy={255} r={62} fill="#25134d" stroke="#080410" strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30} 640 255)`}>
            <path
              d="M640,88 Q656,142 640,192 Q624,142 640,88 Z"
              fill={i % 3 === 0 ? "#6b2b8a" : i % 3 === 1 ? "#23689b" : "#b86b35"}
              opacity={0.52}
              stroke="#090512"
              strokeWidth={3}
            />
            <line x1={640} y1={192} x2={640} y2={255} stroke="#090512" strokeWidth={3} />
          </g>
        ))}
        <polygon points="470,115 795,115 990,620 330,620" fill={`url(#cp_mh_sh_${uid})`} />
      </g>
      {/* Plane 2 (depth 0.76): Ornate 3-Branch Gothic Candelabra & Gilded Magic Mirror */}
      <g transform={planeTransform(cam, 0.76)}>
        {/* 3-Branch Wrought-Iron Candelabra */}
        <circle cx={225} cy={355} r={118} fill={`url(#cp_mh_c_${uid})`} opacity={0.8 + Math.sin(t * 5.2) * 0.14} />
        <path d="M210,580 L240,580 L231,560 L229,372 L221,372 L219,560 Z" fill="#090612" stroke="#c89a45" strokeWidth={1.3} />
        <path d="M188,395 Q205,425 225,420 Q245,425 262,395" fill="none" stroke="#c89a45" strokeWidth={2.5} />
        <rect x={184} y={372} width={8} height={24} fill="#f2e6cf" />
        <rect x={221} y={352} width={8} height={28} fill="#f2e6cf" />
        <rect x={258} y={372} width={8} height={24} fill="#f2e6cf" />
        <ellipse cx={188} cy={365} rx={4} ry={9} fill="#ffe89e" />
        <ellipse cx={225} cy={344} rx={5} ry={11} fill="#fff2b8" />
        <ellipse cx={262} cy={365} rx={4} ry={9} fill="#ffe89e" />
        <g transform="translate(910, 365)">
          <path
            d="M-84,-158 C-100,-58 -100,80 -78,175 L78,175 C100,80 100,-58 84,-158 Q0,-208 -84,-158 Z"
            fill="#0d0917"
            stroke="#f4c96b"
            strokeWidth={5}
          />
          <path
            d="M-68,-140 C-82,-52 -82,70 -64,156 L64,156 C82,70 82,-52 68,-140 Q0,-184 -68,-140 Z"
            fill={`url(#cp_mh_m_${uid})`}
            opacity={pulse}
          />
        </g>
      </g>
      {/* Plane 3 (depth 1.0): Focal Floor Plane + Actors (1:1 locked so feet NEVER float!) */}
      <g transform={planeTransform(cam, 1.0)}>
        <rect x={-240} y={580} width={1760} height={220} fill="#120b1f" />
        <ellipse cx={910} cy={618} rx={110} ry={16} fill="#48d1ff" opacity={0.18 * pulse} />
        {children}
      </g>
      {/* Plane 4 (depth 1.34): Foreground Gothic Arch & Pillars */}
      <g transform={planeTransform(cam, 1.34)}>
        <path d="M-40,0 L155,0 L132,590 L-40,590 Z" fill="#0d0719" opacity={0.85} />
        <path d="M1320,0 L1125,0 L1148,590 L1320,590 Z" fill="#0d0719" opacity={0.85} />
        <path d="M135,0 Q640,120 1145,0 L1145,55 Q640,165 135,55 Z" fill="#0a0614" />
      </g>
    </svg>
  );
};

const DataShotRenderer: React.FC<{ shot: ShotSpec }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames - 1);
  const t = Math.floor(frame / 2) / 12; // 12fps On-Twos hand-animated feel

  if (shot.cutBlackAt !== undefined && p >= shot.cutBlackAt) {
    return <AbsoluteFill style={{ backgroundColor: "#040408" }} />;
  }

  if (shot.insert) {
    return (
      <AbsoluteFill>
        {shot.insert === "queen_hand" && <QueenHandClenchInsert progress={p} t={t} />}
        {shot.insert === "dagger_draw" && <DaggerDrawInsert progress={p} />}
        {shot.insert === "velvet_box" && <VelvetBoxInsert progress={p} />}
        {shot.insert === "blood_drops" && <BloodDropsInsert progress={p} />}
        {shot.insert === "embroidery" && <EmbroideryNeedleInsert progress={p} />}
        {shot.insert === "mirror_oracle" && <MirrorOracleInsert progress={p} t={t} />}
        {shot.insert === "queen_crown_eye" && <QueenCrownEyeInsert progress={p} t={t} />}
        {shot.insert === "forest_moon" && <ForestCanopyMoonInsert progress={p} t={t} />}
        {shot.insert === "salt_cauldron" && <SaltCauldronInsert progress={p} t={t} />}
      </AbsoluteFill>
    );
  }

  const cam = evaluateCinemaCamera({
    frame,
    fps: 24,
    durationInFrames,
    seed: shot.id,
    zoom: shot.zoom || [1.0, 1.06],
    panX: shot.panX || (shot.stage === "deep_forest" ? [-34, 34] : [-18, 18]),
    handheld: shot.handheld ?? 0.35,
    impulse: shot.impulse || null,
  });
  const rimColor = shot.stage === "deep_forest" ? "#d6ffe8" : "#8ce8ff";

  const puppets = (shot.actors || []).map((a, idx) => {
    const sw = a.switchActionAt && p >= a.switchActionAt.progress ? a.switchActionAt : null;
    const effAction = sw ? sw.action : a.action;
    const effFacing = sw?.facingRight !== undefined ? sw.facingRight : (a.facingRight ?? true);
    const effProp = sw?.propInHand !== undefined ? sw.propInHand : (a.propInHand ?? null);
    const x = a.moveX ? interpolate(p, [0, 1], a.moveX) : a.x;
    return (
      <SilhouettePuppet
        key={`${a.role}_${idx}`}
        role={a.role}
        action={effAction}
        t={t}
        x={x}
        y={a.y ?? 582}
        facingRight={effFacing}
        scale={a.scale ?? 1}
        rimColor={rimColor}
        propInHand={effProp}
        holdPose={a.holdPose}
      />
    );
  });

  if (shot.stage === "deep_forest") {
    return (
      <AbsoluteFill>
        <DeepForestStage t={t} zoom={cam.zoom} cam={cam}>
          {puppets}
        </DeepForestStage>
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <SnowParticles frame={frame} count={42} opacity={0.46} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (shot.stage === "mirror_hall_horizon") {
    return (
      <AbsoluteFill>
        <MirrorHallHorizonStage t={t} zoom={cam.zoom}>
          {puppets}
        </MirrorHallHorizonStage>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <MirrorHallBase t={t} cam={cam}>
        {puppets}
      </MirrorHallBase>
    </AbsoluteFill>
  );
};

const SubtitlePlate: React.FC<{ speaker?: string; text: string }> = ({ speaker, text }) => {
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
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        width: "90%",
        opacity: op,
        color: "#f7f3e8",
        fontSize: 22,
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        textAlign: "center",
        lineHeight: 1.35,
        textShadow: "0 2px 10px rgba(0,0,0,0.98), 0 0 4px rgba(0,0,0,0.95)",
        letterSpacing: 0.6,
      }}
    >
      {speaker && <span style={{ color: "#f4c96b", fontWeight: 700, marginRight: 8 }}>{speaker}：</span>}
      {text}
    </div>
  );
};

/** Universal Data-Driven Multi-Track Remotion Film Engine (Zero Custom TSX per Episode!) */
export const ChapterPlayer: React.FC<{ timeline: ChapterTimeline }> = ({ timeline }) => {
  const globalFrame = useCurrentFrame();
  const totalFrames = computeTimelineFrames(timeline);

  // Cinema Auto-Ducking: smoothly lower BGM by ~10dB whenever any voice cue is active!
  const bgmVolume = (f: number) => {
    const base = timeline.bgm?.baseVolume ?? 0.4;
    const duck = timeline.bgm?.duckVolume ?? 0.14;
    const speaking = timeline.voice_track.some(
      (v) => f >= v.startFrame - 6 && f <= v.startFrame + v.durationInFrames + 6
    );
    const fadeEdge = interpolate(f, [0, 24, totalFrames - 30, totalFrames], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (speaking ? duck : base) * fadeEdge;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#040408" }}>
      {/* TRACK 1: Visual & TransitionSeries Montage Track wrapped in CinemaOptics Post-Processing */}
      <CinemaOpticsLayer
        frame={globalFrame}
        lut="noir_gothic"
        grain={0.075}
        godRays={0.48}
        lightX={640}
        lightY={90}
        rayColor="#8ed4ff"
        halationColor="#ffb86c"
        halation={0.36}
        anamorphicFlare={0.28}
        flareColor="#62d2ff"
        vignette={0.52}
        bokehCount={14}
      >
        <TransitionSeries>
          {timeline.video_track.map((shot, idx) => (
            <React.Fragment key={shot.id}>
              {idx > 0 && shot.transitionFadeFrames && shot.transitionFadeFrames > 0 && (
                <TransitionSeries.Transition
                  presentation={fade()}
                  timing={linearTiming({ durationInFrames: shot.transitionFadeFrames })}
                />
              )}
              <TransitionSeries.Sequence durationInFrames={shot.durationInFrames} name={`${shot.id}_${shot.name}`}>
                <DataShotRenderer shot={shot} />
              </TransitionSeries.Sequence>
            </React.Fragment>
          ))}
        </TransitionSeries>
      </CinemaOpticsLayer>

      {/* TRACK 2: Full-bleed 16:9 production frame (no black letterbox bars) */}

      {/* TRACK 3: Auto-Ducking Atmospheric BGM */}
      {timeline.bgm && (
        <Audio src={staticFile(timeline.bgm.audioFile)} volume={bgmVolume} loop />
      )}

      {/* TRACK 4: Procedural Foley SFX Track */}
      {timeline.sfx_track.map((sfx) => (
        <Sequence
          key={sfx.id}
          from={sfx.startFrame}
          durationInFrames={sfx.durationInFrames}
          name={`SFX_${sfx.id}`}
        >
          <Audio src={staticFile(sfx.audioFile)} volume={sfx.volume ?? 0.65} />
        </Sequence>
      ))}

      {/* TRACK 5: Decoupled Audio-First Voice & L-Cut Subtitles */}
      {timeline.voice_track.map((vo) => (
        <Sequence
          key={vo.id}
          from={vo.startFrame}
          durationInFrames={vo.durationInFrames}
          name={`VO_${vo.id}_${vo.speaker || "旁白"}`}
        >
          <Audio src={staticFile(vo.audioFile)} volume={0.96} />
          <SubtitlePlate speaker={vo.speaker} text={vo.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
