import React from "react";
import { interpolate, Easing } from "remotion";
import { CrowdLayer, FullBodyRig, RackFocusPlane, type CharacterSkin } from "@cinevec/engine";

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

// ===== STAGE 1: EBONY WINDOW CHAMBER (Prologue Wish) =====
export const EbonyWindowStageV3: React.FC<{ frame: number; t: number; speaking?: number }> = ({
  frame,
  t,
  speaking = 0,
}) => {
  const flicker = 0.92 + 0.08 * Math.sin(t * 11.4);
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="sw3_winterSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#122238" />
          <stop offset="58%" stopColor="#2c486b" />
          <stop offset="100%" stopColor="#6c8eb4" />
        </linearGradient>
        <linearGradient id="sw3_roomWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a1426" />
          <stop offset="100%" stopColor="#2c1f38" />
        </linearGradient>
        <radialGradient id="sw3_candle" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd888" stopOpacity={0.72 * flicker} />
          <stop offset="50%" stopColor="#ff9a3c" stopOpacity={0.2 * flicker} />
          <stop offset="100%" stopColor="#ff9a3c" stopOpacity={0} />
        </radialGradient>
        <clipPath id="sw3_winClip">
          <rect x={472} y={96} width={336} height={392} />
        </clipPath>
      </defs>
      {/* Stone chamber */}
      <rect width="1280" height="720" fill="url(#sw3_roomWall)" />
      {/* Floor */}
      <rect x={0} y={592} width={1280} height={128} fill="#140f1e" />
      <line x1={0} y1={592} x2={1280} y2={592} stroke="#443456" strokeWidth={3} />

      {/* Tall Ebony-Framed Winter Window */}
      <rect x={460} y={84} width={360} height={418} fill="url(#sw3_winterSky)" stroke="#0d0a12" strokeWidth={24} />
      <g clipPath="url(#sw3_winClip)">
        <SnowField frame={frame} count={42} opacity={0.85} />
      </g>
      {/* Distant snowy pines through window */}
      <polygon points="480,490 540,340 600,490" fill="#182a42" opacity={0.75} />
      <polygon points="620,490 695,310 770,490" fill="#1c324e" opacity={0.8} />
      {/* Snow sill */}
      <rect x={440} y={488} width={400} height={24} rx={8} fill="#e4effa" opacity={0.92} />
      {/* Ebony mullions */}
      <rect x={632} y={84} width={16} height={418} fill="#0d0a12" />
      <rect x={460} y={272} width={360} height={14} fill="#0d0a12" />

      {/* Warm floor light spill */}
      <polygon points="465,505 815,505 975,720 305,720" fill="#88b8e6" opacity={0.14} />

      {/* Royal Drapery */}
      <path d="M 380,48 L 478,48 Q 445,280 462,592 L 368,592 Z" fill="#3a162c" stroke="#180a16" strokeWidth={3} />
      <path d="M 802,48 L 900,48 L 912,592 L 818,592 Q 835,280 802,48 Z" fill="#3a162c" stroke="#180a16" strokeWidth={3} />

      {/* Warm Candelabra Left */}
      <circle cx={260} cy={355} r={190} fill="url(#sw3_candle)" />
      <path d="M 260,596 L 260,390 M 212,402 Q 260,446 308,402" stroke="#d49e48" strokeWidth={6} fill="none" />
      <rect x={254} y={350} width={12} height={44} fill="#fff4d6" />
      <ellipse cx={260} cy={338} rx={6} ry={13 * flicker} fill="#fff6b8" />

      {/* Birth Queen — Grounded FullBodyRig (ALL limbs complete, shoes clearly above subtitle!) */}
      <FullBodyRig
        x={555}
        groundY={604}
        facing={1}
        t={t}
        action="talk"
        scale={1.06}
        speaking={speaking}
        skin={SKIN_BIRTH_QUEEN}
      />
    </svg>
  );
};

// ===== STAGE 2: EPIC ROYAL COURTYARD (with CrowdLayer royal_guard!) =====
export const RoyalCourtyardStageV3: React.FC<{ frame: number; t: number }> = ({ frame, t }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="sw3_courtyardSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0f1830" />
        <stop offset="60%" stopColor="#263458" />
        <stop offset="100%" stopColor="#584c6c" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sw3_courtyardSky)" />
    {/* Distant Moon with soft atmospheric glow */}
    <circle cx={960} cy={145} r={140} fill="#c8d8f8" opacity={0.22} style={{ filter: "blur(26px)" }} />
    <circle cx={960} cy={145} r={62} fill="#f4f0dc" opacity={0.92} />

    {/* Gothic Castle Spires */}
    <g fill="#121226" stroke="#2d2b4e" strokeWidth={2}>
      <rect x={380} y={240} width={520} height={310} />
      <polygon points="360,240 430,90 500,240" />
      <polygon points="560,240 640,52 720,240" />
      <polygon points="780,240 850,96 920,240" />
      {/* Warm illuminated palace windows */}
      {[420, 520, 620, 720, 820].map((wx, i) => (
        <rect key={i} x={wx} y={310} width={28} height={64} rx={14} fill="#ffcf70" opacity={0.72} />
      ))}
      {/* Grand arched gate */}
      <path d="M 590,550 L 590,425 Q 640,375 690,425 L 690,550 Z" fill="#090814" />
    </g>

    {/* Courtyard Stone Plaza */}
    <rect x={0} y={530} width={1280} height={190} fill="#18162a" />
    <line x1={0} y1={530} x2={1280} y2={530} stroke="#3c3658" strokeWidth={3} />

    {/* EPIC SCALE: Procedural Royal Guard Procession */}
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

    {/* New Evil Queen entering foreground */}
    <FullBodyRig x={290 + Math.min(180, t * 28)} groundY={648} facing={1} t={t} action="walk" scale={1.1} skin={SKIN_EVIL_QUEEN} />

    <SnowField frame={frame} count={32} opacity={0.55} />
  </svg>
);

// ===== STAGE 3: MIRROR HALL WITH TRUE RACK FOCUS =====
export const MirrorHallRackFocusV3: React.FC<{
  t: number;
  focusDepth: number;
  queenAction?: "talk" | "point" | "shock" | "idle";
  queenSpeaking?: number;
  mirrorGlow?: number;
  showHuntsman?: boolean;
}> = ({ t, focusDepth, queenAction = "talk", queenSpeaking = 0, mirrorGlow = 1, showHuntsman = false }) => {
  const flicker = 0.92 + 0.08 * Math.sin(t * 14);
  return (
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

      {/* Depth 0: Gothic Cathedral Wall & Rose Window */}
      <RackFocusPlane planeDepth={0.0} focusDepth={focusDepth} aperture={9}>
        <rect width="1280" height="720" fill="url(#sw3_hallBg)" />
        <g transform="translate(640, 265)" opacity={0.82}>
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
        <rect x={0} y={600} width={1280} height={120} fill="#0e081f" />
      </RackFocusPlane>

      {/* Depth 0.25: Enchanted Magic Mirror */}
      <RackFocusPlane planeDepth={0.25} focusDepth={focusDepth} aperture={8.5}>
        <ellipse cx={910} cy={636} rx={125} ry={20} fill="#3cc4ff" opacity={0.22 * mirrorGlow} />
        <path d="M 812,175 Q 910,122 1008,175 L 1020,552 L 800,552 Z" fill="#0b1024" stroke="#f2c464" strokeWidth={9} />
        <path
          d="M 828,190 Q 910,148 992,190 L 1002,538 L 818,538 Z"
          fill="url(#sw3_mirrorCore)"
          opacity={0.78 + 0.22 * mirrorGlow}
        />
        <ellipse cx={910} cy={355} rx={48 * mirrorGlow} ry={108} fill="#e8fdff" opacity={0.34 * mirrorGlow} />
      </RackFocusPlane>

      {/* Depth 1.0: Grounded FullBodyRig Characters */}
      <RackFocusPlane planeDepth={1.0} focusDepth={focusDepth} aperture={8.5}>
        <FullBodyRig
          x={showHuntsman ? 420 : 455}
          groundY={642}
          facing={1}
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
            facing={-1}
            t={t}
            action="bow"
            scale={1.06}
            skin={SKIN_HUNTSMAN}
          />
        )}
      </RackFocusPlane>

      {/* Depth 1.5: Foreground Candelabra */}
      <RackFocusPlane planeDepth={1.5} focusDepth={focusDepth} aperture={6}>
        <circle cx={155} cy={385} r={160} fill="url(#sw3_candleGlow)" />
        <path d="M 155,660 L 155,410 M 102,424 Q 155,478 208,424" stroke="#d49c48" strokeWidth={6} fill="none" />
        <rect x={149} y={365} width={12} height={46} rx={3} fill="#fff4d4" />
        <ellipse cx={155} cy={352} rx={6} ry={13 * flicker} fill="#fff8c8" />
      </RackFocusPlane>
    </svg>
  );
};

// ===== STAGE 4: ENCHANTED MOONLIGHT DEEP FOREST =====
export const DeepForestStageV3: React.FC<{
  t: number;
  huntsmanAction?: "point" | "talk" | "idle" | "shock";
  snowWhiteAction?: "kneel" | "shock" | "run" | "idle";
  snowSpeaking?: number;
  huntsmanSpeaking?: number;
}> = ({ t, huntsmanAction = "point", snowWhiteAction = "kneel", snowSpeaking = 0, huntsmanSpeaking = 0 }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="sw3_forestSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#07111e" />
        <stop offset="60%" stopColor="#122b3a" />
        <stop offset="100%" stopColor="#1e444e" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sw3_forestSky)" />
    {/* Glowing Moon with soft atmospheric halo */}
    <circle cx={640} cy={145} r={175} fill="#7cd4ff" opacity={0.22} style={{ filter: "blur(28px)" }} />
    <circle cx={640} cy={145} r={74} fill="#eaf6ff" opacity={0.94} />

    {/* Distant Pine Silhouette Layer */}
    {[80, 210, 340, 480, 820, 960, 1100, 1210].map((tx, i) => (
      <g key={i} fill={i % 2 === 0 ? "#0a1c26" : "#0f2732"}>
        <rect x={tx - 16} y={240} width={32} height={410} />
        <polygon points={`${tx - 78},380 ${tx},120 ${tx + 78},380`} />
        <polygon points={`${tx - 92},485 ${tx},215 ${tx + 92},485`} />
      </g>
    ))}

    {/* Grounded Forest Floor & Mist */}
    <ellipse cx={640} cy={635} rx={780} ry={95} fill="#0a161c" />
    <ellipse cx={640} cy={612} rx={680} ry={34} fill="#5ec4d4" opacity={0.09} />

    {/* Grounded FullBodyRig Characters */}
    <FullBodyRig
      x={455}
      groundY={635}
      facing={1}
      t={t}
      action={huntsmanAction}
      scale={1.08}
      speaking={huntsmanSpeaking}
      skin={SKIN_HUNTSMAN}
    />
    <FullBodyRig
      x={745}
      groundY={635}
      facing={-1}
      t={t}
      action={snowWhiteAction}
      scale={1.04}
      speaking={snowSpeaking}
      skin={SKIN_SNOW_WHITE}
    />

    {/* Floating Fireflies */}
    {Array.from({ length: 14 }).map((_, i) => {
      const fx = 140 + ((i * 157) % 1000) + Math.sin(t * 1.4 + i) * 28;
      const fy = 260 + ((i * 89) % 330) + Math.cos(t * 1.1 + i) * 18;
      const op = 0.25 + 0.55 * Math.abs(Math.sin(t * 2.2 + i));
      return <circle key={i} cx={fx} cy={fy} r={3.2} fill="#d8ff9a" opacity={op} />;
    })}
  </svg>
);

// ===== STAGE 5: SEVEN MOUNTAINS DAWN HORIZON =====
export const SevenMountainsHorizonV3: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="sw3_dawnSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#141838" />
        <stop offset="52%" stopColor="#883e5c" />
        <stop offset="85%" stopColor="#e88a58" />
        <stop offset="100%" stopColor="#ffd88e" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sw3_dawnSky)" />
    <circle cx={640} cy={455} r={88} fill="#fff2cc" opacity={0.92} />

    {/* Seven Jagged Peaks */}
    <polygon points="0,720 140,380 280,540 420,310 560,500 690,285 830,490 980,335 1130,520 1280,360 1280,720" fill="#181228" />
    <polygon points="0,720 210,480 440,600 640,420 880,590 1090,440 1280,560 1280,720" fill="#0d0a1a" />

    {/* Warm glowing distant cottage window on the 7th ridge */}
    <circle cx={882} cy={472} r={24} fill="#ffd86e" opacity={0.28 + 0.1 * Math.sin(t * 3)} />
    <circle cx={882} cy={472} r={6} fill="#fff2a8" />

    {/* Snow White running gracefully toward the glowing cottage on the 7th ridge (speed synced to stride!) */}
    <FullBodyRig x={210 + t * 112} groundY={665} facing={1} t={t} action="run" scale={0.78} skin={SKIN_SNOW_WHITE} />
  </svg>
);

// ===== BESPOKE MACRO ECUs =====
export const BloodDropsSnowECUV3: React.FC<{ progress: number }> = ({ progress }) => {
  const drop1 = interpolate(progress, [0.1, 0.35], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drop2 = interpolate(progress, [0.35, 0.6], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drop3 = interpolate(progress, [0.58, 0.85], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <rect width="1280" height="720" fill="#dce8f4" />
      {/* Ebony window frame side edge accent (full-bleed, ZERO letterbox bars!) */}
      <path d="M 0,0 L 180,0 L 140,720 L 0,720 Z" fill="#100c18" opacity={0.28} />
      {/* Soft snow texture */}
      <ellipse cx={420} cy={360} rx={360} ry={160} fill="#ffffff" opacity={0.55} />
      <ellipse cx={880} cy={430} rx={340} ry={145} fill="#eef5fc" opacity={0.62} />
      {/* Three Crimson Blood Drops blooming into pure snow */}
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
        {/* Steel blade gleaming */}
        <polygon points="360,330 980,360 360,390" fill="#c8e0f4" stroke="#ffffff" strokeWidth={3} />
        <line x1={380} y1={360} x2={930} y2={360} stroke="#ffffff" strokeWidth={3} opacity={0.75} />
        {/* Brass crossguard & leather hilt */}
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
      {/* Dark oak box with crimson velvet interior */}
      <rect x={380} y={340} width={520} height={180} rx={12} fill="#3a2018" stroke="#c89644" strokeWidth={6} />
      <rect x={410} y={356} width={460} height={58} fill="#7e1024" />
      <g transform={`translate(380, ${(340 - lid).toFixed(1)})`}>
        <rect x={0} y={-88} width={520} height={92} rx={12} fill="#4c281e" stroke="#d8a64c" strokeWidth={6} />
        <rect x={236} y={-14} width={48} height={32} rx={6} fill="#f2c868" />
      </g>
    </svg>
  );
};
