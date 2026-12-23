import React from "react";
import { interpolate, Easing } from "remotion";
import {
  CrowdLayer,
  FullBodyRig,
  RackFocusPlane,
  CinemaStageCamera,
  DepthLayer,
  type CharacterSkin,
  type CinemaShotPreset,
} from "@cinevec/engine";

// ===== SHARED CHARACTER SKINS (100% FullBodyRig — ZERO missing limbs!) =====
export const SKIN_BIRTH_QUEEN: CharacterSkin = {
  name: "birth_queen",
  skinColor: "#f7ebe2",
  hairColor: "#14101a",
  topColor: "#304868",
  bottomColor: "#1e2e44",
  accentColor: "#f4e6cc",
  shoeColor: "#16141e",
  strokeColor: "#0e101c",
  strokeWidth: 2.5,
  garment: "dress",
  headgear: "crown",
  hairStyle: "long",
  capeColor: "#24344e",
  heightScale: 1.0,
};

export const SKIN_EVIL_QUEEN: CharacterSkin = {
  name: "evil_queen",
  skinColor: "#f0e2ea",
  hairColor: "#0d0914",
  topColor: "#1b102c",
  bottomColor: "#10081c",
  accentColor: "#d93654",
  shoeColor: "#09060e",
  strokeColor: "#d8a84e",
  strokeWidth: 2.4,
  garment: "dress",
  headgear: "crown",
  hairStyle: "long",
  capeColor: "#160822",
  highCollar: true,
  heightScale: 1.05,
};

export const SKIN_SNOW_WHITE: CharacterSkin = {
  name: "snow_white",
  skinColor: "#fff2eb",
  hairColor: "#0e0c14",
  topColor: "#20488e",
  skirtColor: "#e8be4a",
  bottomColor: "#f4ece4",
  accentColor: "#f8f4ea",
  headBowColor: "#d92638",
  puffSleeves: true,
  shoeColor: "#362018",
  strokeColor: "#141422",
  strokeWidth: 2.3,
  garment: "dress",
  headgear: "bob_hair",
  hairStyle: "bob",
  heightScale: 0.82,
};

export const SKIN_HUNTSMAN: CharacterSkin = {
  name: "huntsman",
  skinColor: "#e4c2a2",
  hairColor: "#2c1e16",
  topColor: "#384c36",
  bottomColor: "#242c20",
  accentColor: "#7c5234",
  shoeColor: "#1c1510",
  strokeColor: "#10140e",
  strokeWidth: 2.5,
  garment: "coat",
  headgear: "none",
  hairStyle: "short",
  capeColor: "#253424",
  heightScale: 1.08,
};

// ===== SHARED ATMOSPHERIC SNOW PARTICLES =====
export const SnowField: React.FC<{ frame: number; count?: number; opacity?: number }> = ({
  frame,
  count = 42,
  opacity = 0.78,
}) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const seed = (i + 1) * 73.17;
      const sx = ((seed * 19.3 + frame * (0.9 + (i % 5) * 0.45) + Math.sin(frame * 0.04 + i) * 26) % 1340 + 1340) % 1340 - 30;
      const sy = ((seed * 11.7 + frame * (2.1 + (i % 4) * 0.85)) % 760) - 20;
      const r = 1.6 + (i % 4) * 1.1;
      return <circle key={i} cx={sx} cy={sy} r={r} fill="#eef7ff" opacity={0.4 + (i % 3) * 0.22} />;
    })}
  </g>
);

// ===== STAGE 1: EBONY WINDOW CHAMBER (4-Plane Multi-Plane Parallax!) =====
export const EbonyWindowStageV3: React.FC<{
  frame: number;
  t: number;
  speaking?: number;
  cameraPreset?: CinemaShotPreset;
}> = ({ frame, t, speaking = 0, cameraPreset = "slow_push_in" }) => {
  const flicker = 0.92 + 0.08 * Math.sin(t * 11.4);
  return (
    <CinemaStageCamera preset={cameraPreset} focusX={590} focusY={410} aperture={3.8} seed="ebony_cam">
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="sw3_winterSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1e36" />
            <stop offset="55%" stopColor="#264266" />
            <stop offset="100%" stopColor="#6a8eb8" />
          </linearGradient>
          <linearGradient id="sw3_roomWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#140f20" />
            <stop offset="100%" stopColor="#2a1d36" />
          </linearGradient>
          <radialGradient id="sw3_candle" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd888" stopOpacity={0.76 * flicker} />
            <stop offset="48%" stopColor="#ff9a3c" stopOpacity={0.22 * flicker} />
            <stop offset="100%" stopColor="#ff9a3c" stopOpacity={0} />
          </radialGradient>
          <clipPath id="sw3_winClip">
            <path d="M 468,492 L 468,175 Q 640,42 812,175 L 812,492 Z" />
          </clipPath>
        </defs>

        {/* FAR PLANE: Snowy Night Sky & Curved Winter Mountain Range outside Gothic Window */}
        <DepthLayer depth="far" blurScale={0.5}>
          <rect x={-120} y={-80} width={1520} height={880} fill="url(#sw3_roomWall)" />
          <g clipPath="url(#sw3_winClip)">
            <rect x={440} y={40} width={400} height={470} fill="url(#sw3_winterSky)" />
            {/* Organic curved snowy hills & pines */}
            <path d="M 440,492 Q 520,380 610,435 T 840,395 L 840,510 L 440,510 Z" fill="#1b304c" />
            <path d="M 440,492 Q 555,420 675,458 T 840,440 L 840,510 L 440,510 Z" fill="#13233a" />
            <SnowField frame={frame} count={46} opacity={0.88} />
          </g>
        </DepthLayer>

        {/* MID PLANE: Gothic Stone Masonry, Pointed Ebony Lancet Window & Velvet Drapery */}
        <DepthLayer depth="mid" blurScale={0.45}>
          {/* Subtle stone masonry ribs */}
          <g stroke="#36284a" strokeWidth={2} opacity={0.35}>
            {[120, 260, 1020, 1160].map((lx) => (
              <line key={lx} x1={lx} y1={-40} x2={lx} y2={600} />
            ))}
            {[140, 280, 420].map((ly) => (
              <line key={ly} x1={-60} y1={ly} x2={1340} y2={ly} />
            ))}
          </g>
          {/* Pointed Gothic Ebony Window Frame */}
          <path
            d="M 468,492 L 468,175 Q 640,42 812,175 L 812,492 Z"
            fill="none"
            stroke="#0b0810"
            strokeWidth={22}
          />
          {/* Tracery mullions */}
          <line x1={640} y1={108} x2={640} y2={492} stroke="#0b0810" strokeWidth={13} />
          <line x1={468} y1={288} x2={812} y2={288} stroke="#0b0810" strokeWidth={12} />
          <circle cx={640} cy={176} r={34} fill="none" stroke="#0b0810" strokeWidth={8} />
          {/* Snow drift on sill */}
          <path d="M 442,492 Q 540,478 640,486 T 838,492 L 838,512 L 442,512 Z" fill="#e6f2fc" />
          {/* Draped Crimson Velvet Curtains with folds */}
          <path d="M 360,36 L 472,36 Q 436,240 462,592 L 348,592 Q 382,300 360,36 Z" fill="#42142e" stroke="#180814" strokeWidth={3} />
          <path d="M 808,36 L 920,36 Q 898,300 932,592 L 818,592 Q 844,240 808,36 Z" fill="#42142e" stroke="#180814" strokeWidth={3} />
          {/* Perspective Floor & Moonlit Rug */}
          <rect x={-120} y={588} width={1520} height={220} fill="#140e1e" />
          <polygon points="455,588 825,588 1020,760 260,760" fill="#231630" stroke="#4c3258" strokeWidth={2} />
          <polygon points="468,505 812,505 975,740 305,740" fill="#8cc0ee" opacity={0.13} />
        </DepthLayer>

        {/* HERO PLANE: Birth Queen Grounded FullBodyRig */}
        <DepthLayer depth="hero">
          <FullBodyRig
            x={560}
            groundY={606}
            facing={1}
            view="three_quarter"
            emotion="wonder"
            t={t}
            action="talk"
            scale={1.06}
            speaking={speaking}
            skin={SKIN_BIRTH_QUEEN}
          />
        </DepthLayer>

        {/* FOREGROUND PLANE: Ornate Candelabra + Gothic Arch Corner Framing (Soft Cinema Bokeh!) */}
        <DepthLayer depth="fore" blurScale={0.75}>
          <circle cx={210} cy={355} r={195} fill="url(#sw3_candle)" />
          <path d="M 210,690 L 210,390 M 158,402 Q 210,452 262,402" stroke="#d49e48" strokeWidth={7} fill="none" />
          <rect x={203} y={348} width={14} height={46} rx={3} fill="#fff4d6" />
          <ellipse cx={210} cy={336} rx={6.5} ry={14 * flicker} fill="#fff6b8" />
          {/* Subtle gothic stone arch framing top corners */}
          <path d="M -40,-40 L 240,-40 Q 40,90 -40,340 Z" fill="#07050c" opacity={0.72} />
          <path d="M 1320,-40 L 1040,-40 Q 1240,90 1320,340 Z" fill="#07050c" opacity={0.72} />
        </DepthLayer>
      </svg>
    </CinemaStageCamera>
  );
};

// ===== STAGE 2: EPIC GOTHIC ROYAL COURTYARD (4-Plane Crane Descent + Architectural Detail!) =====
export const RoyalCourtyardStageV3: React.FC<{
  frame: number;
  t: number;
  cameraPreset?: CinemaShotPreset;
}> = ({ frame, t, cameraPreset = "establishing_crane" }) => (
  <CinemaStageCamera preset={cameraPreset} focusX={640} focusY={420} aperture={4.0} seed="courtyard_cam">
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="sw3_courtyardSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a1228" />
          <stop offset="55%" stopColor="#202e54" />
          <stop offset="100%" stopColor="#5c4e74" />
        </linearGradient>
      </defs>

      {/* FAR PLANE: Starlit Sky, Soft Moon & Distant Misty Alpine Peaks */}
      <DepthLayer depth="far" blurScale={0.55}>
        <rect x={-140} y={-100} width={1560} height={920} fill="url(#sw3_courtyardSky)" />
        <circle cx={960} cy={148} r={150} fill="#c8dcff" opacity={0.22} style={{ filter: "blur(28px)" }} />
        <circle cx={960} cy={148} r={58} fill="#f6f2e0" opacity={0.94} />
        {/* Organic Alpine Silhouette */}
        <path d="M -120,560 Q 80,350 260,440 T 680,360 T 1120,420 T 1420,340 L 1420,620 L -120,620 Z" fill="#151b36" opacity={0.78} />
      </DepthLayer>

      {/* MID PLANE: Detailed Multi-Tiered Gothic Cathedral Palace + Flying Buttresses + Pennants */}
      <DepthLayer depth="mid" blurScale={0.35}>
        <g fill="#121126" stroke="#302d54" strokeWidth={2}>
          {/* Outer Curtain Walls & Battlements */}
          <rect x={220} y={365} width={840} height={180} />
          {/* Left & Right Flanking Towers with Spires & Fluttering Banners */}
          <rect x={290} y={230} width={96} height={315} />
          <path d="M 278,230 L 338,85 L 398,230 Z" />
          <rect x={894} y={230} width={96} height={315} />
          <path d="M 882,230 L 942,85 L 1002,230 Z" />
          {/* Grand Central Keep & Tall Cathedral Spire */}
          <rect x={470} y={195} width={340} height={350} />
          <path d="M 455,195 L 640,26 L 825,195 Z" />
          {/* Flying Buttress Arches */}
          <path d="M 386,330 Q 430,270 470,295 L 470,335 Q 430,315 386,365 Z" />
          <path d="M 894,330 Q 850,270 810,295 L 810,335 Q 850,315 894,365 Z" />
          {/* Rose Window & Warm Pointed Lancet Windows */}
          <circle cx={640} cy={272} r={42} fill="#1d1838" stroke="#f2c868" strokeWidth={3} />
          <circle cx={640} cy={272} r={28} fill="#ffcf70" opacity={0.48} />
          {[326, 512, 742, 928].map((wx, i) => (
            <path key={i} d={`M ${wx},388 L ${wx},326 Q ${wx + 14},304 ${wx + 28},326 L ${wx + 28},388 Z`} fill="#ffd278" opacity={0.78} stroke="none" />
          ))}
          {/* Grand Illuminated Portcullis Arch */}
          <path d="M 580,545 L 580,430 Q 640,372 700,430 L 700,545 Z" fill="#070610" stroke="#524676" strokeWidth={3} />
        </g>
        {/* Perspective Stone Courtyard Plaza & Steps */}
        <rect x={-140} y={530} width={1560} height={240} fill="#161428" />
        <g stroke="#2d294a" strokeWidth={1.6} opacity={0.55}>
          {[-200, 120, 380, 640, 900, 1160, 1480].map((px) => (
            <line key={px} x1={640 + (px - 640) * 0.4} y1={530} x2={px} y2={740} />
          ))}
          {[560, 600, 650].map((py) => (
            <line key={py} x1={-120} y1={py} x2={1400} y2={py} />
          ))}
        </g>
        {/* Procedural Royal Guard Procession */}
        <CrowdLayer
          count={26}
          t={t}
          mode="royal_guard"
          groundRange={[545, 598]}
          direction={1}
          speed={34}
          palette={["#242442", "#2e1a36", "#1d2238", "#3a2244"]}
          fogColor="#584c6c"
          seed={101}
        />
      </DepthLayer>

      {/* HERO PLANE: Evil Queen Striding Across Courtyard */}
      <DepthLayer depth="hero">
        <FullBodyRig
          x={290 + Math.min(200, t * 32)}
          groundY={648}
          facing={1}
          view="side"
          t={t}
          action="walk"
          scale={1.1}
          skin={SKIN_EVIL_QUEEN}
        />
        <SnowField frame={frame} count={32} opacity={0.58} />
      </DepthLayer>

      {/* FOREGROUND PLANE: Silhouetted Stone Gate Columns & Lanterns (Fast Parallax Depth!) */}
      <DepthLayer depth="fore" blurScale={0.85}>
        <rect x={-45} y={-40} width={115} height={780} fill="#080712" opacity={0.86} />
        <rect x={1210} y={-40} width={115} height={780} fill="#080712" opacity={0.86} />
        <path d="M 60,-40 Q 640,95 1220,-40 L 1220,-90 L 60,-90 Z" fill="#080712" opacity={0.82} />
      </DepthLayer>
    </svg>
  </CinemaStageCamera>
);

// ===== STAGE 3: MIRROR HALL WITH TRUE RACK FOCUS + MULTI-PLANE CAMERA =====
export const MirrorHallRackFocusV3: React.FC<{
  t: number;
  focusDepth: number;
  queenAction?: "talk" | "point" | "shock" | "idle";
  queenSpeaking?: number;
  mirrorGlow?: number;
  showHuntsman?: boolean;
  cameraPreset?: CinemaShotPreset;
}> = ({
  t,
  focusDepth,
  queenAction = "talk",
  queenSpeaking = 0,
  mirrorGlow = 1,
  showHuntsman = false,
  cameraPreset = "dialogue_ots",
}) => {
  const flicker = 0.92 + 0.08 * Math.sin(t * 14);
  return (
    <CinemaStageCamera preset={cameraPreset} focusX={640} focusY={390} aperture={0} seed="mirror_cam">
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="sw3_hallBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080618" />
            <stop offset="56%" stopColor="#1b123b" />
            <stop offset="100%" stopColor="#2e1848" />
          </linearGradient>
          <radialGradient id="sw3_mirrorCore" cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#e2fcff" />
            <stop offset="38%" stopColor="#48c8ff" />
            <stop offset="80%" stopColor="#0c3a6e" />
            <stop offset="100%" stopColor="#050b1f" />
          </radialGradient>
          <radialGradient id="sw3_candleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd788" stopOpacity={0.72 * flicker} />
            <stop offset="100%" stopColor="#ff8e3c" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Depth 0: Gothic Cathedral Wall, Ribbed Vaults & Stained Glass Rose Window */}
        <DepthLayer depth="far" blurScale={0}>
          <RackFocusPlane planeDepth={0.0} focusDepth={focusDepth} aperture={9}>
            <rect x={-140} y={-100} width={1560} height={920} fill="url(#sw3_hallBg)" />
            {/* Vaulted gothic arches */}
            <path d="M 60,620 L 60,155 Q 210,15 360,155 L 360,620 Z" fill="#120c2a" opacity={0.68} />
            <path d="M 920,620 L 920,155 Q 1070,15 1220,155 L 1220,620 Z" fill="#120c2a" opacity={0.68} />
            <g transform="translate(640, 265)" opacity={0.85}>
              <circle r={195} fill="#140e30" stroke="#2d2556" strokeWidth={8} />
              {Array.from({ length: 12 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx={0}
                  cy={-112}
                  rx={16}
                  ry={58}
                  fill={i % 3 === 0 ? "#4fa0e0" : i % 3 === 1 ? "#9464cc" : "#d89e52"}
                  opacity={0.48}
                  transform={`rotate(${i * 30})`}
                />
              ))}
            </g>
            {/* Reflective Obsidian Floor with perspective lines */}
            <rect x={-140} y={600} width={1560} height={200} fill="#0e081f" />
            <line x1={-140} y1={600} x2={1420} y2={600} stroke="#3c2860" strokeWidth={2.5} />
          </RackFocusPlane>
        </DepthLayer>

        {/* Depth 0.25: Enchanted Magic Mirror */}
        <DepthLayer depth="mid" blurScale={0}>
          <RackFocusPlane planeDepth={0.25} focusDepth={focusDepth} aperture={8.5}>
            <ellipse cx={910} cy={636} rx={135} ry={22} fill="#3cc4ff" opacity={0.25 * mirrorGlow} />
            <path d="M 812,175 Q 910,122 1008,175 L 1020,552 L 800,552 Z" fill="#0b1024" stroke="#f2c464" strokeWidth={9} />
            <path
              d="M 828,190 Q 910,148 992,190 L 1002,538 L 818,538 Z"
              fill="url(#sw3_mirrorCore)"
              opacity={0.78 + 0.22 * mirrorGlow}
            />
            <ellipse cx={910} cy={355} rx={48 * mirrorGlow} ry={108} fill="#e8fdff" opacity={0.34 * mirrorGlow} />
          </RackFocusPlane>
        </DepthLayer>

        {/* Depth 1.0: Grounded FullBodyRig Characters */}
        <DepthLayer depth="hero" blurScale={0}>
          <RackFocusPlane planeDepth={1.0} focusDepth={focusDepth} aperture={8.5}>
            <FullBodyRig
              x={showHuntsman ? 420 : 455}
              groundY={642}
              lookAtX={showHuntsman ? 640 : 910}
              emotion={queenAction === "point" || queenAction === "shock" ? "angry" : "neutral"}
              t={t}
              action={queenAction}
              scale={1.08}
              speaking={queenSpeaking}
              skin={SKIN_EVIL_QUEEN}
            />
            {showHuntsman && (
              <FullBodyRig
                x={640}
                groundY={642}
                lookAtX={420}
                t={t}
                action="bow"
                scale={1.06}
                skin={SKIN_HUNTSMAN}
              />
            )}
          </RackFocusPlane>
        </DepthLayer>

        {/* Depth 1.5: Foreground Candelabra & Stone Column */}
        <DepthLayer depth="fore" blurScale={0}>
          <RackFocusPlane planeDepth={1.5} focusDepth={focusDepth} aperture={6.5}>
            <circle cx={155} cy={385} r={170} fill="url(#sw3_candleGlow)" />
            <path d="M 155,680 L 155,410 M 102,424 Q 155,478 208,424" stroke="#d49c48" strokeWidth={6} fill="none" />
            <rect x={149} y={365} width={12} height={46} rx={3} fill="#fff4d4" />
            <ellipse cx={155} cy={352} rx={6} ry={13 * flicker} fill="#fff8c8" />
          </RackFocusPlane>
        </DepthLayer>
      </svg>
    </CinemaStageCamera>
  );
};

// ===== STAGE 4: ENCHANTED MOONLIGHT DEEP FOREST (4-Plane Organic Gnarled Trees + Bough Framing!) =====
export const DeepForestStageV3: React.FC<{
  t: number;
  huntsmanAction?: "point" | "talk" | "idle" | "shock";
  snowWhiteAction?: "kneel" | "shock" | "run" | "idle";
  snowSpeaking?: number;
  huntsmanSpeaking?: number;
  cameraPreset?: CinemaShotPreset;
}> = ({
  t,
  huntsmanAction = "point",
  snowWhiteAction = "kneel",
  snowSpeaking = 0,
  huntsmanSpeaking = 0,
  cameraPreset = "tension_handheld",
}) => (
  <CinemaStageCamera preset={cameraPreset} focusX={600} focusY={450} aperture={4.6} seed="forest_cam">
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="sw3_forestSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050d18" />
          <stop offset="56%" stopColor="#0e2436" />
          <stop offset="100%" stopColor="#1e4452" />
        </linearGradient>
        <linearGradient id="sw3_forestMist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5cc8d8" stopOpacity={0} />
          <stop offset="100%" stopColor="#5cc8d8" stopOpacity={0.22} />
        </linearGradient>
      </defs>

      {/* FAR PLANE: Moonlit Sky, Soft Blurred Halo & Distant Misty Forest Ridge */}
      <DepthLayer depth="far" blurScale={0.55}>
        <rect x={-140} y={-100} width={1560} height={920} fill="url(#sw3_forestSky)" />
        <circle cx={640} cy={145} r={185} fill="#7cd8ff" opacity={0.24} style={{ filter: "blur(32px)" }} />
        <circle cx={640} cy={145} r={68} fill="#edf8ff" opacity={0.94} />
        {/* Soft rolling misty woodland horizon (ZERO harsh triangles!) */}
        <path
          d="M -120,540 Q 40,390 180,435 T 480,380 T 820,425 T 1120,370 T 1420,440 L 1420,640 L -120,640 Z"
          fill="#0c202c"
          opacity={0.85}
        />
        <rect x={-120} y={420} width={1520} height={210} fill="url(#sw3_forestMist)" />
      </DepthLayer>

      {/* MID PLANE: Organic Gnarled Ancient Trees, Canopy Foliage Clouds & Hanging Vines */}
      <DepthLayer depth="mid" blurScale={0.35}>
        {[
          { x: 145, lean: 18, w: 38 },
          { x: 325, lean: -14, w: 30 },
          { x: 955, lean: 16, w: 34 },
          { x: 1135, lean: -22, w: 42 },
        ].map((tr, i) => (
          <g key={i} fill="#081720">
            {/* Curved gnarled trunk + root flare */}
            <path
              d={`M ${tr.x - tr.w},640 Q ${tr.x - tr.w * 0.45},460 ${tr.x + tr.lean - tr.w * 0.35},120 L ${tr.x + tr.lean + tr.w * 0.35},120 Q ${tr.x + tr.w * 0.45},460 ${tr.x + tr.w},640 Z`}
            />
            {/* Organic arching limbs */}
            <path
              d={`M ${tr.x + tr.lean * 0.5},260 Q ${tr.x + (i < 2 ? 120 : -120)},180 ${tr.x + (i < 2 ? 220 : -220)},230`}
              fill="none"
              stroke="#081720"
              strokeWidth={18}
              strokeLinecap="round"
            />
            {/* Layered leafy canopy clusters */}
            <ellipse cx={tr.x + tr.lean} cy={135} rx={125} ry={68} opacity={0.94} />
            <ellipse cx={tr.x + (i < 2 ? 95 : -95)} cy={190} rx={95} ry={52} opacity={0.9} />
          </g>
        ))}
        {/* Mossy Forest Clearing Floor + Moonlit Reflection Pool */}
        <ellipse cx={640} cy={650} rx={840} ry={108} fill="#08131a" />
        <ellipse cx={640} cy={618} rx={220} ry={16} fill="#6cd4e8" opacity={0.18} />
        <ellipse cx={640} cy={620} rx={700} ry={34} fill="#5ec4d4" opacity={0.08} />
      </DepthLayer>

      {/* HERO PLANE: Grounded Huntsman & Snow White + Fireflies */}
      <DepthLayer depth="hero">
        <FullBodyRig
          x={455}
          groundY={635}
          lookAtX={745}
          emotion={snowWhiteAction === "kneel" ? "sad" : "neutral"}
          t={t}
          action={huntsmanAction}
          scale={1.08}
          speaking={huntsmanSpeaking}
          skin={SKIN_HUNTSMAN}
        />
        <FullBodyRig
          x={745}
          groundY={635}
          lookAtX={455}
          emotion={snowWhiteAction === "kneel" ? "fear" : "wonder"}
          t={t}
          action={snowWhiteAction}
          scale={1.04}
          speaking={snowSpeaking}
          skin={SKIN_SNOW_WHITE}
        />
        {Array.from({ length: 16 }).map((_, i) => {
          const fx = 120 + ((i * 157) % 1040) + Math.sin(t * 1.4 + i) * 28;
          const fy = 240 + ((i * 89) % 350) + Math.cos(t * 1.1 + i) * 18;
          const op = 0.25 + 0.6 * Math.abs(Math.sin(t * 2.2 + i));
          return <circle key={i} cx={fx} cy={fy} r={3.4} fill="#d8ff9a" opacity={op} />;
        })}
      </DepthLayer>

      {/* FOREGROUND PLANE: Overhanging Pine Boughs & Silhouetted Ferns (Natural Depth Bokeh!) */}
      <DepthLayer depth="fore" blurScale={0.9}>
        <path d="M -80,-40 Q 160,120 340,35 Q 200,150 90,260 L -80,260 Z" fill="#040b10" opacity={0.92} />
        <path d="M 1360,-40 Q 1120,120 940,35 Q 1080,150 1190,260 L 1360,260 Z" fill="#040b10" opacity={0.92} />
        <path d="M -60,740 Q 60,590 175,740 Z" fill="#03080c" opacity={0.9} />
        <path d="M 1105,740 Q 1220,590 1340,740 Z" fill="#03080c" opacity={0.9} />
      </DepthLayer>
    </svg>
  </CinemaStageCamera>
);

// ===== STAGE 5: SEVEN MOUNTAINS DAWN HORIZON (Organic Ridges + Dolly Track Parallax!) =====
export const SevenMountainsHorizonV3: React.FC<{ t: number }> = ({ t }) => (
  <CinemaStageCamera preset="dolly_track" focusX={640} focusY={480} aperture={4.5} seed="seven_mtns">
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="sw3_dawnSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121636" />
          <stop offset="48%" stopColor="#843c5c" />
          <stop offset="82%" stopColor="#e88a58" />
          <stop offset="100%" stopColor="#ffe096" />
        </linearGradient>
      </defs>

      {/* FAR PLANE: Dawn Sky, Glowing Sun & Layered Cloud Sea */}
      <DepthLayer depth="far" blurScale={0.4}>
        <rect x={-160} y={-100} width={1600} height={920} fill="url(#sw3_dawnSky)" />
        <circle cx={640} cy={430} r={160} fill="#ffdfa0" opacity={0.32} style={{ filter: "blur(32px)" }} />
        <circle cx={640} cy={430} r={82} fill="#fff4d0" opacity={0.94} />
        {/* Layered Organic Curved Mountain Ranges (ZERO jagged triangle sawtooth!) */}
        <path
          d="M -160,740 Q 20,380 200,450 T 520,340 T 860,415 T 1180,330 T 1460,440 L 1460,740 Z"
          fill="#261838"
          opacity={0.78}
        />
      </DepthLayer>

      {/* MID PLANE: Closer Mountain Valley & Glowing Cottage Beacon on the 7th Ridge */}
      <DepthLayer depth="mid" blurScale={0.25}>
        <path
          d="M -160,740 Q 120,470 360,545 T 760,440 T 1140,510 T 1460,465 L 1460,740 Z"
          fill="#160f26"
        />
        <ellipse cx={640} cy={540} rx={680} ry={44} fill="#ffbc82" opacity={0.14} style={{ filter: "blur(18px)" }} />
        {/* Warm glowing distant cottage window on the 7th ridge */}
        <circle cx={882} cy={468} r={34} fill="#ffd86e" opacity={0.32 + 0.1 * Math.sin(t * 3)} style={{ filter: "blur(8px)" }} />
        <circle cx={882} cy={468} r={6.5} fill="#fff4b0" />
      </DepthLayer>

      {/* HERO PLANE: Snow White Sprinting in Explicit SIDE Profile View */}
      <DepthLayer depth="hero">
        <path d="M -180,660 Q 640,635 1460,665 L 1460,760 L -180,760 Z" fill="#0c0818" />
        <FullBodyRig x={210 + t * 112} groundY={665} facing={1} view="side" t={t} action="run" scale={0.78} skin={SKIN_SNOW_WHITE} />
      </DepthLayer>

      {/* FOREGROUND PLANE: Fast-Parallax Passing Pine Silhouettes */}
      <DepthLayer depth="fore" blurScale={1.0}>
        <path d="M -60,750 Q 40,510 150,750 Z" fill="#06040c" opacity={0.88} />
        <path d="M 1140,750 Q 1240,490 1360,750 Z" fill="#06040c" opacity={0.88} />
      </DepthLayer>
    </svg>
  </CinemaStageCamera>
);

// ===== BESPOKE MACRO ECUs =====
export const BloodDropsSnowECUV3: React.FC<{ progress: number }> = ({ progress }) => {
  const drop1 = interpolate(progress, [0.1, 0.35], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drop2 = interpolate(progress, [0.35, 0.6], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drop3 = interpolate(progress, [0.58, 0.85], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <rect width="1280" height="720" fill="#dce8f4" />
      <path d="M 0,0 L 180,0 L 140,720 L 0,720 Z" fill="#100c18" opacity={0.28} />
      <ellipse cx={420} cy={360} rx={360} ry={160} fill="#ffffff" opacity={0.55} />
      <ellipse cx={880} cy={430} rx={340} ry={145} fill="#eef5fc" opacity={0.62} />
      <circle cx={430} cy={335} r={22 + drop1 * 38} fill="#b8162a" opacity={drop1 * 0.94} />
      <circle cx={660} cy={390} r={20 + drop2 * 44} fill="#c81e34" opacity={drop2 * 0.94} />
      <circle cx={855} cy={305} r={18 + drop3 * 34} fill="#a41022" opacity={drop3 * 0.92} />
    </svg>
  );
};

export const DaggerDrawECUV3: React.FC<{ progress: number }> = ({ progress }) => {
  const slide = interpolate(progress, [0, 1], [-180, 90], { easing: Easing.out(Easing.cubic) });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <rect width="1280" height="720" fill="#09131c" />
      <g transform={`translate(${slide.toFixed(1)}, 0) rotate(-14 640 360)`}>
        <polygon points="360,330 980,360 360,390" fill="#c8e0f4" stroke="#ffffff" strokeWidth={3} />
        <line x1={380} y1={360} x2={930} y2={360} stroke="#ffffff" strokeWidth={3} opacity={0.75} />
        <rect x={338} y={295} width={28} height={130} rx={6} fill="#c89644" stroke="#1c140a" strokeWidth={4} />
        <rect x={190} y={338} width={150} height={44} rx={8} fill="#4c2c1c" stroke="#1a0e08" strokeWidth={4} />
      </g>
    </svg>
  );
};

export const VelvetCasketECUV3: React.FC<{ progress: number }> = ({ progress }) => {
  const lid = interpolate(progress, [0.15, 0.85], [0, 26], { easing: Easing.inOut(Easing.cubic) });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <rect width="1280" height="720" fill="#160c1a" />
      <ellipse cx={640} cy={518} rx={280} ry={34} fill="#06030a" opacity={0.7} />
      <rect x={380} y={340} width={520} height={180} rx={12} fill="#3a2018" stroke="#c89644" strokeWidth={6} />
      <rect x={410} y={356} width={460} height={58} fill="#7e1024" />
      <g transform={`translate(380, ${(340 - lid).toFixed(1)})`}>
        <rect x={0} y={-88} width={520} height={92} rx={12} fill="#4c281e" stroke="#d8a64c" strokeWidth={6} />
        <rect x={236} y={-14} width={48} height={32} rx={6} fill="#f2c868" />
      </g>
    </svg>
  );
};
