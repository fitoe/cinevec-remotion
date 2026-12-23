import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CinemaOpticsLayer, CrowdLayer, RiveActor } from "@cinevec/engine";
import { Stage1987StreetMorning, Stage2009ClinicNight } from "../rebirth/ComicStages";

export const RIVE_POC_FRAMES = 144; // 6.0s @ 24fps (3 framing shots x 2s)

const ShotFullBody1987: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="retro_1987"
      grain={0.07}
      godRays={0.45}
      lightX={280}
      lightY={60}
      rayColor="#ffe8b8"
      halationColor="#ffd280"
      halation={0.32}
      vignette={0.42}
      bokehCount={10}
    >
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage1987StreetMorning t={t} />
        <CrowdLayer count={30} t={t} mode="bicycles_1987" groundRange={[516, 568]} direction={0} speed={66} />
      </svg>
      {/* Rive Full-Body Character grounded on 1987 Street */}
      <RiveActor
        src={staticFile("rive/marty.riv")}
        animation="Animation1"
        framing="full"
        width={420}
        height={420}
        style={{ position: "absolute", left: 420, bottom: 38 }}
      />
      <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center", color: "#F8FAFC", fontSize: 22, fontWeight: 700, fontFamily: "Microsoft YaHei", textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}>
        Rive PoC ① · 全身景别（Full）叠加 1987 街头与 CrowdLayer
      </div>
    </CinemaOpticsLayer>
  );
};

const ShotMedium2009Desk: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="nolan_steel"
      grain={0.065}
      godRays={0.35}
      lightX={640}
      lightY={80}
      rayColor="#8ed4ff"
      halationColor="#ffb86c"
      halation={0.28}
      vignette={0.48}
      bokehCount={10}
    >
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Stage2009ClinicNight t={t} />
      </svg>
      {/* Rive State-Machine Character in Medium Half-Body Shot behind 2009 Desk */}
      <RiveActor
        src={staticFile("rive/2195-4346-avatar-pack-use-case.riv")}
        artboard="Avatar 2"
        stateMachine="avatar2"
        inputs={{ isHappy: frame < 24, isSad: frame >= 24 }}
        framing="medium"
        width={460}
        height={460}
        style={{ position: "absolute", left: 410, top: 82 }}
      />
      {/* Foreground Desk Occluder on top of Rive canvas (Sandwich Z-Order!) */}
      <svg viewBox="0 0 1280 720" width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <rect x={120} y={505} width={1040} height={215} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} />
        <rect x={120} y={505} width={1040} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} />
      </svg>
      <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center", color: "#F8FAFC", fontSize: 22, fontWeight: 700, fontFamily: "Microsoft YaHei", textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}>
        Rive PoC ② · 半身中景（Medium）+ 状态机情绪切换（Happy → Sad）+ 桌沿遮挡
      </div>
    </CinemaOpticsLayer>
  );
};

const ShotCloseupEmotion: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="kodak2383"
      grain={0.07}
      godRays={0.42}
      lightX={640}
      lightY={60}
      rayColor="#ffd89b"
      halationColor="#ffaa5c"
      halation={0.34}
      vignette={0.52}
      bokehCount={14}
    >
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #24344d 0%, #0a101c 100%)" }} />
      <RiveActor
        src={staticFile("rive/2195-4346-avatar-pack-use-case.riv")}
        artboard="Avatar 2"
        stateMachine="avatar2"
        inputs={{ isHappy: true, isSad: false }}
        framing="closeup"
        width={620}
        height={620}
        style={{ position: "absolute", left: 330, top: 36 }}
      />
      <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center", color: "#F8FAFC", fontSize: 22, fontWeight: 700, fontFamily: "Microsoft YaHei", textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}>
        Rive PoC ③ · 面部特写（Close-Up）· 无损矢量缩放 + 电影胶片颗粒
      </div>
    </CinemaOpticsLayer>
  );
};

export const RiveActorPoCDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#05080F" }}>
      <Sequence from={0} durationInFrames={48}><ShotFullBody1987 /></Sequence>
      <Sequence from={48} durationInFrames={48}><ShotMedium2009Desk /></Sequence>
      <Sequence from={96} durationInFrames={48}><ShotCloseupEmotion /></Sequence>
      <Sequence from={48} durationInFrames={72}>
        <Audio src={staticFile("audio/rebirth_ep01/ep1_p04_akun.mp3")} volume={0.9} />
      </Sequence>
    </AbsoluteFill>
  );
};
