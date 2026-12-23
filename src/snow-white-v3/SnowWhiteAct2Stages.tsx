import React from "react";
import { interpolate, Easing } from "remotion";
import {
  CrowdLayer,
  FullBodyRig,
  CinemaStageCamera,
  DepthLayer,
  type CharacterSkin,
  type CinemaShotPreset,
} from "@cinevec/engine";
import { SKIN_SNOW_WHITE } from "./SnowWhiteStagesV3";

export const SKIN_DWARF_A: CharacterSkin = {
  name: "dwarf_doc",
  skinColor: "#f2d2b6",
  hairColor: "#e2ded6",
  beardColor: "#f2eee6",
  topColor: "#8c4230",
  bottomColor: "#48362a",
  accentColor: "#e8d6b8",
  shoeColor: "#261a14",
  strokeColor: "#18100c",
  strokeWidth: 2.2,
  garment: "coat",
  headgear: "gnome_hat",
  hairStyle: "short",
  heightScale: 0.62,
};

export const SKIN_DWARF_B: CharacterSkin = {
  name: "dwarf_bashful",
  skinColor: "#f0d0b4",
  hairColor: "#7c5a3c",
  beardColor: "#d8c8b0",
  topColor: "#3c6852",
  bottomColor: "#3c3228",
  accentColor: "#dfd2b4",
  shoeColor: "#221812",
  strokeColor: "#14100c",
  strokeWidth: 2.2,
  garment: "coat",
  headgear: "gnome_hat",
  hairStyle: "short",
  heightScale: 0.59,
};

export const SKIN_PEDDLER: CharacterSkin = {
  name: "disguised_peddler",
  skinColor: "#e2ceba",
  hairColor: "#8c8682",
  topColor: "#2b202e",
  bottomColor: "#1a141c",
  accentColor: "#6a3a4a",
  shoeColor: "#140e12",
  strokeColor: "#0c080e",
  strokeWidth: 2.3,
  garment: "dress",
  headgear: "none",
  hairStyle: "long",
  capeColor: "#1e1420",
  heightScale: 0.94,
};

export const SKIN_PRINCE: CharacterSkin = {
  name: "noble_prince",
  skinColor: "#f4d8be",
  hairColor: "#3a2618",
  topColor: "#203a68",
  bottomColor: "#e8e4dc",
  accentColor: "#f2c864",
  shoeColor: "#2c1c14",
  strokeColor: "#121422",
  strokeWidth: 2.4,
  garment: "coat",
  headgear: "crown",
  hairStyle: "short",
  capeColor: "#8e1c2e",
  heightScale: 1.09,
};

// ===== STAGE A: RICHLY-DRESSED WOODLAND COTTAGE (4-Plane Multi-Plane Parallax!) =====
export const WoodlandCottageStageV3: React.FC<{
  t: number;
  showDwarfs?: boolean;
  snowView?: "front" | "three_quarter" | "side" | "back";
  snowSpeaking?: number;
  cameraPreset?: CinemaShotPreset;
}> = ({ t, showDwarfs = true, snowView = "three_quarter", snowSpeaking = 0, cameraPreset = "pan_reveal" }) => {
  const fire = Math.sin(t * 9.5);
  return (
    <CinemaStageCamera preset={cameraPreset} focusX={600} focusY={450} aperture={3.8} seed="cottage_cam">
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="cottageWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e1b10" />
            <stop offset="100%" stopColor="#583620" />
          </linearGradient>
          <radialGradient id="hearthGlow" cx="50%" cy="55%" r="52%">
            <stop offset="0%" stopColor="#ffd07a" stopOpacity={0.62 + 0.08 * fire} />
            <stop offset="48%" stopColor="#ff9438" stopOpacity={0.22 + 0.04 * fire} />
            <stop offset="100%" stopColor="#ff8c34" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* FAR PLANE: Moonlit Forest Glimpsed Through Cottage Window */}
        <DepthLayer depth="far" blurScale={0.5}>
          <rect x={-140} y={-100} width={1560} height={920} fill="url(#cottageWall)" />
          {/* Timber Wall Planks */}
          <g stroke="#28160c" strokeWidth={2} opacity={0.45}>
            {[160, 260, 360, 460, 560].map((py) => (
              <line key={py} x1={-120} y1={py} x2={1400} y2={py} />
            ))}
          </g>
          <rect x={545} y={138} width={190} height={182} rx={10} fill="#16283e" />
          <circle cx={675} cy={185} r={22} fill="#eef6ff" opacity={0.85} />
          <path d="M 545,320 Q 595,250 645,280 T 735,260 L 735,320 Z" fill="#0d1c28" />
        </DepthLayer>

        {/* MID PLANE: Stone-Arch Hearth, Timber Beams, Apothecary Shelf & Wrought-Iron Chandelier */}
        <DepthLayer depth="mid" blurScale={0.3}>
          {/* Window Frame + Checked Curtains */}
          <rect x={545} y={138} width={190} height={182} rx={10} fill="none" stroke="#24140a" strokeWidth={12} />
          <line x1={640} y1={138} x2={640} y2={320} stroke="#24140a" strokeWidth={8} />
          <line x1={545} y1={229} x2={735} y2={229} stroke="#24140a" strokeWidth={8} />
          <path d="M 538,136 L 575,136 Q 560,230 572,320 L 538,320 Z" fill="#8e2c34" opacity={0.85} />
          <path d="M 705,136 L 742,136 L 742,320 L 708,320 Q 720,230 705,136 Z" fill="#8e2c34" opacity={0.85} />

          {/* Stone-Arch Fireplace & Dancing Layered Flames */}
          <circle cx={275} cy={475} r={260} fill="url(#hearthGlow)" />
          <path d="M 178,605 L 178,425 Q 275,355 372,425 L 372,605 Z" fill="#3a2c26" stroke="#1e1410" strokeWidth={6} />
          <path d="M 206,605 L 206,458 Q 275,408 344,458 L 344,605 Z" fill="#180e0a" />
          {/* Wooden Logs & 3-Layer Animated Fire */}
          <rect x={232} y={576} width={86} height={16} rx={6} fill="#3d2214" />
          <path d={`M 244,580 Q 260,${515 + fire * 10} 275,535 Q 290,${505 - fire * 10} 306,580 Z`} fill="#ff7a24" />
          <path d={`M 255,580 Q 275,${530 - fire * 8} 295,580 Z`} fill="#ffe070" />

          {/* Wooden Wall Shelf with Ceramic Jars, Lantern & Books */}
          <rect x={850} y={248} width={220} height={14} rx={3} fill="#2a180e" stroke="#160c06" strokeWidth={2} />
          <rect x={875} y={208} width={28} height={40} rx={6} fill="#c47a44" stroke="#24140a" strokeWidth={2} />
          <rect x={918} y={218} width={22} height={30} rx={4} fill="#5c8a6c" stroke="#24140a" strokeWidth={2} />
          <rect x={958} y={198} width={16} height={50} fill="#8c2e38" stroke="#24140a" strokeWidth={2} />
          <rect x={976} y={204} width={15} height={44} fill="#3c5c84" stroke="#24140a" strokeWidth={2} />
          <rect x={1008} y={214} width={32} height={34} rx={8} fill="#d8a852" stroke="#24140a" strokeWidth={2} />

          {/* Hanging Wrought-Iron Chandelier */}
          <line x1={640} y1={-40} x2={640} y2={88} stroke="#1c1410" strokeWidth={5} />
          <path d="M 555,88 Q 640,108 725,88" fill="none" stroke="#1c1410" strokeWidth={6} />
          {[565, 640, 715].map((cx, i) => (
            <g key={i}>
              <rect x={cx - 4} y={66} width={8} height={22} fill="#fff4d4" />
              <ellipse cx={cx} cy={58} rx={4.5} ry={9 + fire * 1.5} fill="#ffe484" />
            </g>
          ))}

          {/* Perspective Wooden Floorboards & Woven Rug */}
          <rect x={-140} y={602} width={1560} height={200} fill="#2a180e" />
          <ellipse cx={640} cy={636} rx={290} ry={28} fill="#7e2c34" opacity={0.62} stroke="#d4a052" strokeWidth={3} />
        </DepthLayer>

        {/* HERO PLANE: Snow White & Dwarfs */}
        <DepthLayer depth="hero">
          <FullBodyRig
            x={640}
            groundY={628}
            lookAtX={435}
            view={snowView}
            emotion="happy"
            t={t}
            action="talk"
            scale={0.98}
            speaking={snowSpeaking}
            skin={SKIN_SNOW_WHITE}
          />
          {showDwarfs && (
            <>
              <FullBodyRig x={435} groundY={628} lookAtX={640} emotion="wonder" t={t} action="talk" scale={0.96} skin={SKIN_DWARF_A} />
              <FullBodyRig x={820} groundY={628} lookAtX={640} emotion="happy" t={t + 0.8} action="idle" scale={0.96} skin={SKIN_DWARF_B} />
              <FullBodyRig x={950} groundY={628} lookAtX={640} emotion="happy" t={t + 1.4} action="idle" scale={0.92} skin={SKIN_DWARF_A} />
            </>
          )}
        </DepthLayer>

        {/* FOREGROUND PLANE: Overhead Timber Beam, Corner Framing & Rising Warm Hearth Embers */}
        <DepthLayer depth="fore" blurScale={0.85}>
          <rect x={-80} y={-45} width={1440} height={82} fill="#180d07" opacity={0.92} />
          <rect x={-40} y={-40} width={82} height={780} fill="#180d07" opacity={0.86} />
          <rect x={1238} y={-40} width={82} height={780} fill="#180d07" opacity={0.86} />
          {Array.from({ length: 14 }).map((_, i) => {
            const ex = 150 + ((i * 89) % 980) + Math.sin(t * 2.1 + i) * 18;
            const ey = 660 - (((t * (38 + (i % 4) * 14) + i * 73) % 580));
            return <circle key={i} cx={ex} cy={ey} r={2.2 + (i % 3) * 1.1} fill="#ffd878" opacity={0.55} />;
          })}
        </DepthLayer>
      </svg>
    </CinemaStageCamera>
  );
};

// ===== STAGE B: COTTAGE DOORWAY — PEDDLER OFFERS POISONED APPLE =====
export const CottageDoorAppleStageV3: React.FC<{
  t: number;
  peddlerSpeaking?: number;
  cameraPreset?: CinemaShotPreset;
}> = ({ t, peddlerSpeaking = 0, cameraPreset = "tension_handheld" }) => (
  <CinemaStageCamera preset={cameraPreset} focusX={590} focusY={440} aperture={4.2} seed="apple_door_cam">
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#162034" />
          <stop offset="55%" stopColor="#58424c" />
          <stop offset="100%" stopColor="#947058" />
        </linearGradient>
      </defs>

      <DepthLayer depth="far" blurScale={0.55}>
        <rect x={-140} y={-100} width={1560} height={920} fill="url(#duskSky)" />
        <path d="M -140,560 Q 120,350 340,440 T 940,420 T 1420,380 L 1420,640 L -140,640 Z" fill="#121e24" />
      </DepthLayer>

      <DepthLayer depth="mid" blurScale={0.3}>
        {/* Cozy Timber-Framed Cottage Porch */}
        <rect x={290} y={145} width={700} height={465} fill="#4c3020" stroke="#22140c" strokeWidth={5} />
        <path d="M 225,160 L 640,32 L 1055,160 Z" fill="#26150d" stroke="#140a06" strokeWidth={4} />
        {/* Timber framing beams */}
        <line x1={380} y1={155} x2={380} y2={605} stroke="#28160d" strokeWidth={12} />
        <line x1={900} y1={155} x2={900} y2={605} stroke="#28160d" strokeWidth={12} />
        {/* Open Arched Doorway with Warm Interior Glow */}
        <path d="M 545,605 L 545,320 Q 640,262 735,320 L 735,605 Z" fill="#ffcf7c" opacity={0.32} stroke="#20120c" strokeWidth={10} />
        <rect x={-140} y={602} width={1560} height={180} fill="#1d1a16" />
      </DepthLayer>

      <DepthLayer depth="hero">
        <FullBodyRig
          x={455}
          groundY={628}
          lookAtX={725}
          t={t}
          action="offer"
          scale={1.0}
          speaking={peddlerSpeaking}
          handProp={<circle cx={0} cy={-4} r={11} fill="#d91e30" stroke="#180a0c" strokeWidth={2} />}
          skin={SKIN_PEDDLER}
        />
        <FullBodyRig x={725} groundY={628} lookAtX={455} t={t} action="idle" scale={0.98} skin={SKIN_SNOW_WHITE} />
      </DepthLayer>

      <DepthLayer depth="fore" blurScale={0.9}>
        <path d="M -80,-40 Q 140,120 280,20 L -80,220 Z" fill="#080d0e" opacity={0.9} />
        <path d="M 1360,-40 Q 1140,120 1000,20 L 1360,220 Z" fill="#080d0e" opacity={0.9} />
      </DepthLayer>
    </svg>
  </CinemaStageCamera>
);

// ===== ECU: HALF-RED / HALF-WHITE POISONED APPLE =====
export const PoisonAppleECUV3: React.FC<{ progress: number }> = ({ progress }) => {
  const glow = 0.72 + 0.28 * Math.sin(progress * Math.PI * 3);
  const zoom = interpolate(progress, [0, 1], [1.0, 1.15], { easing: Easing.inOut(Easing.cubic) });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="appleHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff3048" stopOpacity={0.55 * glow} />
          <stop offset="100%" stopColor="#09060e" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="#0d0814" />
      <circle cx={640} cy={360} r={340} fill="url(#appleHalo)" />
      <g transform={`translate(640,360) scale(${zoom.toFixed(4)})`}>
        <path d="M 0,-132 Q 12,-195 36,-205" fill="none" stroke="#4c2c1c" strokeWidth={12} strokeLinecap="round" />
        <path d="M 10,-168 Q 78,-212 104,-146 Q 48,-128 10,-168 Z" fill="#3a8a44" stroke="#18321c" strokeWidth={4} />
        <path d="M 0,-135 C -125,-155 -175,-20 -130,90 C -95,165 -25,155 0,138 Z" fill="#f8f2e4" stroke="#2a1c1e" strokeWidth={5} />
        <path d="M 0,-135 C 125,-155 175,-20 130,90 C 95,165 25,155 0,138 Z" fill="#c9182b" stroke="#2a0a10" strokeWidth={5} />
        <ellipse cx={72} cy={-45} rx={22} ry={48} transform="rotate(18 72 -45)" fill="#ff8e9e" opacity={0.55} />
      </g>
    </svg>
  );
};

// ===== STAGE C: GLASS COFFIN ON MOUNTAIN SUMMIT (4-Plane Misty Alpine Parallax!) =====
export const GlassCoffinSummitV3: React.FC<{
  t: number;
  showPrince?: boolean;
  snowAwake?: boolean;
  cameraPreset?: CinemaShotPreset;
}> = ({ t, showPrince = true, snowAwake = false, cameraPreset = "slow_push_in" }) => (
  <CinemaStageCamera preset={cameraPreset} focusX={640} focusY={450} aperture={4.2} seed="coffin_cam">
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="summitSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#101d36" />
          <stop offset="52%" stopColor="#344c72" />
          <stop offset="100%" stopColor="#d2b89c" />
        </linearGradient>
      </defs>

      <DepthLayer depth="far" blurScale={0.5}>
        <rect x={-160} y={-100} width={1600} height={920} fill="url(#summitSky)" />
        {/* Organic Curved Snow-Capped Peaks & Cloud Bank */}
        <path d="M -160,640 Q 80,310 310,435 T 690,285 T 1090,395 T 1460,320 L 1460,740 L -160,740 Z" fill="#222d48" opacity={0.82} />
        <ellipse cx={640} cy={490} rx={720} ry={58} fill="#dce8f8" opacity={0.16} style={{ filter: "blur(24px)" }} />
      </DepthLayer>

      <DepthLayer depth="mid" blurScale={0.25}>
        {/* Mossy Stone Sanctuary Plateau & Carved Pillars */}
        <path d="M -160,565 Q 640,540 1460,565 L 1460,760 L -160,760 Z" fill="#242b38" />
        <rect x={465} y={505} width={350} height={70} rx={6} fill="#3a2c24" stroke="#d8b054" strokeWidth={4} />
        <rect x={490} y={422} width={300} height={88} rx={18} fill="#b8ecff" fillOpacity={0.26} stroke="#f2cc6e" strokeWidth={5} />
        {/* Glass reflection streaks */}
        <line x1={525} y1={432} x2={575} y2={502} stroke="#ffffff" strokeWidth={10} opacity={0.18} />
        <line x1={685} y1={432} x2={725} y2={502} stroke="#ffffff" strokeWidth={6} opacity={0.14} />
      </DepthLayer>

      <DepthLayer depth="hero">
        {!snowAwake && (
          <g transform="translate(640, 482)">
            <ellipse cx={-92} cy={-8} rx={22} ry={18} fill="#fff2eb" stroke="#181422" strokeWidth={2} />
            <path d="M -112,-14 C -114,-34 -74,-34 -72,-10 L -88,-6 Z" fill="#0e0c14" />
            <rect x={-72} y={-22} width={66} height={30} rx={8} fill="#20488e" />
            <path d="M -8,-24 L 118,-12 L 118,16 L -8,14 Z" fill="#e8be4a" />
          </g>
        )}
        {snowAwake && (
          <FullBodyRig x={640} groundY={628} lookAtX={385} t={t} action="idle" scale={0.98} skin={SKIN_SNOW_WHITE} />
        )}
        {showPrince && (
          <FullBodyRig x={385} groundY={628} lookAtX={640} t={t} action="talk" scale={1.04} skin={SKIN_PRINCE} />
        )}
        <FullBodyRig x={895} groundY={628} lookAtX={640} t={t} action="idle" scale={0.95} skin={SKIN_DWARF_A} />
        <FullBodyRig x={990} groundY={628} lookAtX={640} t={t + 0.5} action="idle" scale={0.92} skin={SKIN_DWARF_B} />
      </DepthLayer>

      <DepthLayer depth="fore" blurScale={0.85}>
        <path d="M -60,760 Q 70,580 210,760 Z" fill="#0b101a" opacity={0.88} />
        <path d="M 1070,760 Q 1210,580 1340,760 Z" fill="#0b101a" opacity={0.88} />
      </DepthLayer>
    </svg>
  </CinemaStageCamera>
);

// ===== STAGE D: EPIC GOLDEN SUNLIGHT WEDDING FINALE (Grand Pull-Back Camera + Gothic Palace!) =====
export const WeddingBanquetFinaleV3: React.FC<{ t: number }> = ({ t }) => (
  <CinemaStageCamera preset="pull_back_finale" focusX={640} focusY={460} aperture={3.6} seed="wedding_cam">
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="goldSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#322042" />
          <stop offset="46%" stopColor="#c87450" />
          <stop offset="100%" stopColor="#ffe4a4" />
        </linearGradient>
      </defs>

      <DepthLayer depth="far" blurScale={0.4}>
        <rect x={-160} y={-100} width={1600} height={920} fill="url(#goldSky)" />
        <circle cx={640} cy={270} r={240} fill="#fff4cc" opacity={0.42} style={{ filter: "blur(34px)" }} />
      </DepthLayer>

      <DepthLayer depth="mid" blurScale={0.25}>
        {/* Ornate Sunlit Gothic Cathedral Palace with Battlements, Rose Tracery & Fluttering Banners */}
        <g fill="#362232" stroke="#684550" strokeWidth={2}>
          <rect x={260} y={240} width={760} height={300} />
          {/* Carved Castle Battlements / Crenellations */}
          {Array.from({ length: 15 }).map((_, i) => (
            <rect key={`cr_${i}`} x={268 + i * 50} y={226} width={28} height={18} fill="#362232" />
          ))}
          <path d="M 240,240 L 350,72 L 460,240 Z" fill="#2a1928" />
          <path d="M 505,240 L 640,22 L 775,240 Z" fill="#2a1928" />
          <path d="M 820,240 L 930,72 L 1040,240 Z" fill="#2a1928" />
          {/* Fluttering Royal Crimson Spire Pennants */}
          {[
            { x: 350, y: 72 },
            { x: 640, y: 22 },
            { x: 930, y: 72 },
          ].map((sp, i) => {
            const wave = Math.sin(t * 4.2 + i * 1.4) * 7;
            return (
              <g key={`ban_${i}`}>
                <line x1={sp.x} y1={sp.y} x2={sp.x} y2={sp.y - 34} stroke="#f2c868" strokeWidth={2.5} />
                <path
                  d={`M ${sp.x},${sp.y - 34} Q ${sp.x + 24},${sp.y - 32 + wave} ${sp.x + 48},${sp.y - 26 - wave * 0.5} L ${sp.x + 38},${sp.y - 18} L ${sp.x + 48},${sp.y - 12 - wave * 0.5} Q ${sp.x + 24},${sp.y - 16 + wave} ${sp.x},${sp.y - 14} Z`}
                  fill="#c9223a"
                  stroke="#f2c868"
                  strokeWidth={1.2}
                />
              </g>
            );
          })}
          {/* Ornate Stained-Glass Rose Window Tracery */}
          <g transform="translate(640, 298)">
            <circle r={48} fill="#2a1828" stroke="#f2c868" strokeWidth={3.5} />
            {Array.from({ length: 8 }).map((_, i) => (
              <ellipse key={i} cx={0} cy={-26} rx={7} ry={17} fill={i % 2 === 0 ? "#ffe48c" : "#ff9eb0"} opacity={0.78} transform={`rotate(${i * 45})`} stroke="none" />
            ))}
            <circle r={12} fill="#fff4c4" stroke="none" />
          </g>
          {[330, 460, 790, 920].map((wx, i) => (
            <path key={i} d={`M ${wx},380 L ${wx},295 Q ${wx + 18},270 ${wx + 36},295 L ${wx + 36},380 Z`} fill="#ffea9e" opacity={0.82} stroke="none" />
          ))}
        </g>
        {/* Marble Plaza + Crimson Royal Carpet */}
        <rect x={-160} y={530} width={1600} height={240} fill="#3a282c" />
        <polygon points="520,530 760,530 890,740 390,740" fill="#a82034" opacity={0.92} stroke="#f2c868" strokeWidth={3} />
        {/* 32 Procedural Royal Wedding Guests */}
        <CrowdLayer
          count={32}
          t={t}
          mode="pedestrians"
          groundRange={[540, 595]}
          direction={0}
          speed={22}
          palette={["#5e2c44", "#2e3c64", "#7c5838", "#3a4c42", "#6e4c64"]}
          fogColor="#d8a884"
          seed={2026}
        />
      </DepthLayer>

      <DepthLayer depth="hero">
        <FullBodyRig x={575} groundY={638} facing={1} view="front" emotion="happy" t={t} action="idle" scale={1.06} skin={SKIN_PRINCE} />
        <FullBodyRig x={705} groundY={638} facing={-1} view="front" emotion="happy" t={t} action="idle" scale={1.0} skin={SKIN_SNOW_WHITE} />
      </DepthLayer>

      <DepthLayer depth="fore" blurScale={0.65}>
        <rect x={-45} y={-40} width={96} height={780} fill="#180e16" opacity={0.82} />
        <rect x={1229} y={-40} width={96} height={780} fill="#180e16" opacity={0.82} />
        {/* Drifting Golden & Rose Wedding Petals */}
        {Array.from({ length: 24 }).map((_, i) => {
          const px = ((i * 137 + t * (28 + (i % 4) * 10) + Math.sin(t * 2 + i) * 32) % 1340) - 30;
          const py = ((i * 93 + t * (44 + (i % 3) * 18)) % 760) - 20;
          const rot = (t * 90 + i * 47) % 360;
          return (
            <ellipse
              key={i}
              cx={px}
              cy={py}
              rx={6.5}
              ry={3.4}
              transform={`rotate(${rot.toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})`}
              fill={i % 2 === 0 ? "#ffb4c8" : "#ffe08c"}
              opacity={0.78}
            />
          );
        })}
      </DepthLayer>
    </svg>
  </CinemaStageCamera>
);
