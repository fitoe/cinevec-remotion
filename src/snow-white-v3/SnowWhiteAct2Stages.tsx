import React from "react";
import { interpolate, Easing } from "remotion";
import { CrowdLayer, FullBodyRig, type CharacterSkin } from "@cinevec/engine";
import { SKIN_EVIL_QUEEN, SKIN_SNOW_WHITE } from "./SnowWhiteStagesV3";

// ===== NEW ACT 2 CHARACTER SKINS (All seamless FullBodyRig!) =====
export const SKIN_DWARF_A: CharacterSkin = {
  name: "dwarf_doc",
  skinColor: "#f2d2b6",
  hairColor: "#d8d4cc",
  topColor: "#8c4230",
  bottomColor: "#48362a",
  accentColor: "#e8d6b8",
  shoeColor: "#261a14",
  strokeColor: "#18100c",
  strokeWidth: 2.2,
  garment: "coat",
  headgear: "none",
  hairStyle: "short",
  heightScale: 0.62,
};

export const SKIN_DWARF_B: CharacterSkin = {
  name: "dwarf_bashful",
  skinColor: "#f0d0b4",
  hairColor: "#6e4e34",
  topColor: "#3c6852",
  bottomColor: "#3c3228",
  accentColor: "#dfd2b4",
  shoeColor: "#221812",
  strokeColor: "#14100c",
  strokeWidth: 2.2,
  garment: "coat",
  headgear: "none",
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

// ===== STAGE A: WARM WOODLAND COTTAGE (Chapter 2) =====
export const WoodlandCottageStageV3: React.FC<{
  t: number;
  showDwarfs?: boolean;
  snowView?: "front" | "three_quarter" | "side" | "back";
  snowSpeaking?: number;
}> = ({ t, showDwarfs = true, snowView = "three_quarter", snowSpeaking = 0 }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="cottageWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3c2618" />
        <stop offset="100%" stopColor="#5c3822" />
      </linearGradient>
      <radialGradient id="hearthGlow" cx="50%" cy="55%" r="52%">
        <stop offset="0%" stopColor="#ffca72" stopOpacity={0.55 + 0.08 * Math.sin(t * 7.2)} />
        <stop offset="100%" stopColor="#ff8c34" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#cottageWall)" />
    {/* Timber Ceiling Beams */}
    <rect x={0} y={0} width={1280} height={68} fill="#26160e" />
    <rect x={160} y={68} width={34} height={540} fill="#2c1a10" />
    <rect x={1086} y={68} width={34} height={540} fill="#2c1a10" />
    {/* Warm Glowing Window */}
    <rect x={545} y={135} width={190} height={190} rx={8} fill="#26384e" stroke="#24160e" strokeWidth={12} />
    <line x1={640} y1={135} x2={640} y2={325} stroke="#24160e" strokeWidth={8} />
    <line x1={545} y1={230} x2={735} y2={230} stroke="#24160e" strokeWidth={8} />
    {/* Cozy Hearth Glow */}
    <circle cx={290} cy={460} r={240} fill="url(#hearthGlow)" />
    <rect x={215} y={400} width={150} height={210} rx={12} fill="#1f1410" stroke="#3c2618" strokeWidth={10} />
    <ellipse cx={290} cy={555} rx={36} ry={28 + Math.sin(t * 9) * 5} fill="#ff9838" opacity={0.88} />
    {/* Wooden Floor */}
    <rect x={0} y={602} width={1280} height={118} fill="#2c1a10" />
    <line x1={0} y1={602} x2={1280} y2={602} stroke="#4e301e" strokeWidth={3} />

    {/* Snow White */}
    <FullBodyRig
      x={640}
      groundY={628}
      facing={-1}
      view={snowView}
      t={t}
      action="talk"
      scale={0.98}
      speaking={snowSpeaking}
      skin={SKIN_SNOW_WHITE}
    />

    {/* Dwarfs gathered warmly on both sides */}
    {showDwarfs && (
      <>
        <FullBodyRig x={435} groundY={628} facing={1} view="three_quarter" t={t} action="talk" scale={0.96} skin={SKIN_DWARF_A} />
        <FullBodyRig x={820} groundY={628} facing={-1} view="three_quarter" t={t + 0.8} action="idle" scale={0.96} skin={SKIN_DWARF_B} />
        <FullBodyRig x={950} groundY={628} facing={-1} view="three_quarter" t={t + 1.4} action="idle" scale={0.92} skin={SKIN_DWARF_A} />
      </>
    )}
  </svg>
);

// ===== STAGE B: COTTAGE DOORWAY — PEDDLER OFFERS POISONED APPLE =====
export const CottageDoorAppleStageV3: React.FC<{ t: number; peddlerSpeaking?: number }> = ({
  t,
  peddlerSpeaking = 0,
}) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1b2638" />
        <stop offset="55%" stopColor="#58464c" />
        <stop offset="100%" stopColor="#8c6c56" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#duskSky)" />
    {/* Dark Forest Pines */}
    {[90, 220, 1020, 1170].map((px, i) => (
      <polygon key={i} points={`${px - 80},590 ${px},140 ${px + 80},590`} fill="#101c22" />
    ))}
    {/* Cottage Porch Facade */}
    <rect x={300} y={145} width={680} height={460} fill="#4c3020" stroke="#22140c" strokeWidth={5} />
    <polygon points="240,155 640,40 1040,155" fill="#2a1810" stroke="#180e0a" strokeWidth={4} />
    {/* Open Doorway */}
    <rect x={545} y={285} width={190} height={320} fill="#ffcf7c" opacity={0.3} />
    <rect x={545} y={285} width={190} height={320} fill="none" stroke="#20120c" strokeWidth={10} />
    {/* Ground */}
    <rect x={0} y={602} width={1280} height={118} fill="#1f1d18" />

    {/* Disguised Evil Queen offering bright red poisoned apple */}
    <FullBodyRig
      x={455}
      groundY={628}
      facing={1}
      view="three_quarter"
      t={t}
      action="offer"
      scale={1.0}
      speaking={peddlerSpeaking}
      handProp={<circle cx={0} cy={-4} r={11} fill="#d91e30" stroke="#180a0c" strokeWidth={2} />}
      skin={SKIN_PEDDLER}
    />
    {/* Snow White at threshold */}
    <FullBodyRig
      x={725}
      groundY={628}
      facing={-1}
      view="three_quarter"
      t={t}
      action="idle"
      scale={0.98}
      skin={SKIN_SNOW_WHITE}
    />
  </svg>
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
        {/* Stem & Green Leaf */}
        <path d="M 0,-132 Q 12,-195 36,-205" fill="none" stroke="#4c2c1c" strokeWidth={12} strokeLinecap="round" />
        <path d="M 10,-168 Q 78,-212 104,-146 Q 48,-128 10,-168 Z" fill="#3a8a44" stroke="#18321c" strokeWidth={4} />
        {/* Left White Pure Half */}
        <path d="M 0,-135 C -125,-155 -175,-20 -130,90 C -95,165 -25,155 0,138 Z" fill="#f8f2e4" stroke="#2a1c1e" strokeWidth={5} />
        {/* Right Crimson Poisoned Half */}
        <path d="M 0,-135 C 125,-155 175,-20 130,90 C 95,165 25,155 0,138 Z" fill="#c9182b" stroke="#2a0a10" strokeWidth={5} />
        {/* Glossy Highlight */}
        <ellipse cx={72} cy={-45} rx={22} ry={48} transform="rotate(18 72 -45)" fill="#ff8e9e" opacity={0.55} />
      </g>
    </svg>
  );
};

// ===== STAGE C: GLASS COFFIN ON MOUNTAIN SUMMIT (Chapters 3-4) =====
export const GlassCoffinSummitV3: React.FC<{ t: number; showPrince?: boolean; snowAwake?: boolean }> = ({
  t,
  showPrince = true,
  snowAwake = false,
}) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="summitSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#14223a" />
        <stop offset="55%" stopColor="#3c5274" />
        <stop offset="100%" stopColor="#c8b098" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#summitSky)" />
    {/* Distant Snow Peaks */}
    <polygon points="0,720 190,340 390,540 620,280 860,520 1090,320 1280,500 1280,720" fill="#222a40" opacity={0.75} />
    {/* Summit Stone Plateau */}
    <rect x={0} y={565} width={1280} height={155} fill="#262c38" />
    {/* Ornate Gilded Glass Coffin Pedestal */}
    <rect x={475} y={505} width={330} height={68} rx={6} fill="#3a2c24" stroke="#d8b054" strokeWidth={4} />
    <rect x={495} y={425} width={290} height={86} rx={18} fill="#b8ecff" fillOpacity={0.28} stroke="#f2cc6e" strokeWidth={5} />
    {!snowAwake && (
      /* Sleeping Snow White silhouette inside glass coffin */
      <g transform="translate(640, 482)">
        <ellipse cx={-92} cy={-8} rx={22} ry={18} fill="#fff2eb" stroke="#181422" strokeWidth={2} />
        <path d="M -112,-14 C -114,-34 -74,-34 -72,-10 L -88,-6 Z" fill="#0e0c14" />
        <rect x={-72} y={-22} width={66} height={30} rx={8} fill="#20488e" />
        <path d="M -8,-24 L 118,-12 L 118,16 L -8,14 Z" fill="#e8be4a" />
      </g>
    )}
    {snowAwake && (
      <FullBodyRig x={640} groundY={628} facing={-1} view="front" t={t} action="idle" scale={0.98} skin={SKIN_SNOW_WHITE} />
    )}

    {/* Noble Prince standing watchfully (back/3q view for regal storytelling!) */}
    {showPrince && (
      <FullBodyRig
        x={385}
        groundY={628}
        facing={1}
        view="three_quarter"
        t={t}
        action="talk"
        scale={1.04}
        skin={SKIN_PRINCE}
      />
    )}
    {/* Dwarfs flanking right */}
    <FullBodyRig x={895} groundY={628} facing={-1} view="three_quarter" t={t} action="idle" scale={0.95} skin={SKIN_DWARF_A} />
    <FullBodyRig x={990} groundY={628} facing={-1} view="three_quarter" t={t + 0.5} action="idle" scale={0.92} skin={SKIN_DWARF_B} />
  </svg>
);

// ===== STAGE D: EPIC GOLDEN SUNLIGHT WEDDING FINALE (with CrowdLayer!) =====
export const WeddingBanquetFinaleV3: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="goldSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3c2848" />
        <stop offset="48%" stopColor="#c87854" />
        <stop offset="100%" stopColor="#ffdfa0" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#goldSky)" />
    {/* Sunburst Halo */}
    <circle cx={640} cy={300} r={220} fill="#fff2c8" opacity={0.38} style={{ filter: "blur(32px)" }} />
    {/* Grand Sunlit Palace Arches */}
    <rect x={280} y={190} width={720} height={350} fill="#362230" opacity={0.82} />
    <polygon points="260,190 360,65 460,190" fill="#2a1a28" />
    <polygon points="540,190 640,38 740,190" fill="#2a1a28" />
    <polygon points="820,190 920,65 1020,190" fill="#2a1a28" />
    {[340, 480, 620, 760, 900].map((wx, i) => (
      <rect key={i} x={wx} y={260} width={38} height={92} rx={19} fill="#ffe89c" opacity={0.82} />
    ))}
    {/* Red Carpet & Marble Plaza */}
    <rect x={0} y={530} width={1280} height={190} fill="#3a282c" />
    <polygon points="520,530 760,530 880,720 400,720" fill="#a82034" opacity={0.9} />

    {/* EPIC SCALE: Procedural Royal Wedding Guests */}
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

    {/* Royal Couple centered in explicit FRONT view! */}
    <FullBodyRig x={575} groundY={638} facing={1} view="front" t={t} action="idle" scale={1.06} skin={SKIN_PRINCE} />
    <FullBodyRig x={705} groundY={638} facing={-1} view="front" t={t} action="idle" scale={1.0} skin={SKIN_SNOW_WHITE} />
  </svg>
);
