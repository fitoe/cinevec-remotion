import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const FLAT_VECTOR_DEMO_FRAMES = 96; // 4.0s @ 24fps

export type FlatAction = "wave" | "walk_side" | "talk_closeup";

/**
 * Minimalist Flat-Vector Storybook Background (Kurzgesagt / Cartoon Saloon style).
 * 100% pure SVG geometric & Bezier shapes — zero noisy bitmaps, infinitely sharp at any resolution.
 */
const FlatVectorForestStage: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / 24;
  const fireflies = [
    { x: 185, y: 410, r: 4.5, ph: 0.2 },
    { x: 340, y: 295, r: 3.5, ph: 1.4 },
    { x: 510, y: 460, r: 5.0, ph: 2.3 },
    { x: 745, y: 340, r: 3.8, ph: 0.9 },
    { x: 1090, y: 430, r: 4.2, ph: 3.1 },
    { x: 260, y: 540, r: 3.2, ph: 4.2 },
    { x: 960, y: 260, r: 3.4, ph: 2.8 },
  ];

  return (
    <g id="flat-vector-bg">
      <defs>
        <linearGradient id="fvSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f1b38" />
          <stop offset="55%" stopColor="#1b345c" />
          <stop offset="100%" stopColor="#2c537a" />
        </linearGradient>
        <radialGradient id="fvMoonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.42" />
          <stop offset="55%" stopColor="#9ed2ff" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#9ed2ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fvWindowGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd166" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ff9f1c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect width="1280" height="720" fill="url(#fvSky)" />

      {/* Minimalist Flat Vector Stars */}
      {[
        [140, 88, 2.2], [290, 125, 1.8], [470, 74, 2.5], [790, 92, 2.0],
        [940, 130, 1.7], [1120, 82, 2.4], [1030, 185, 1.6], [220, 190, 1.5],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#e8f3ff" opacity={0.55 + 0.35 * Math.sin(t * 2 + i)} />
      ))}

      {/* Flat Vector Full Moon + Concentric Halo */}
      <circle cx="620" cy="210" r="195" fill="url(#fvMoonGlow)" />
      <circle cx="620" cy="210" r="88" fill="#fff5c4" />
      <circle cx="598" cy="192" r="16" fill="#f5e29e" opacity="0.55" />
      <circle cx="648" cy="232" r="11" fill="#f5e29e" opacity="0.45" />
      <circle cx="634" cy="176" r="7" fill="#f5e29e" opacity="0.45" />

      {/* Depth Plane 1: Far Rolling Mountains & Pine Silhouettes */}
      <path d="M 0,515 Q 240,425 490,485 T 980,465 T 1280,495 L 1280,720 L 0,720 Z" fill="#172c4c" />
      {[80, 185, 310, 420, 520, 760, 1080, 1190].map((tx, i) => {
        const h = 155 + (i % 3) * 42;
        const base = 520;
        return (
          <polygon
            key={i}
            points={`${tx},${base - h} ${tx - 46},${base} ${tx + 46},${base}`}
            fill="#142642"
          />
        );
      })}

      {/* Depth Plane 2: Midground Pine Forest */}
      <path d="M 0,575 Q 320,520 640,562 T 1280,545 L 1280,720 L 0,720 Z" fill="#1d3c57" />
      {[40, 145, 255, 1135, 1235].map((tx, i) => {
        const h = 230 + (i % 2) * 55;
        const base = 585;
        return (
          <g key={i}>
            <polygon points={`${tx},${base - h} ${tx - 58},${base - 60} ${tx + 58},${base - 60}`} fill="#16324a" />
            <polygon points={`${tx},${base - h + 55} ${tx - 70},${base} ${tx + 70},${base}`} fill="#16324a" />
          </g>
        );
      })}

      {/* Minimalist Flat-Vector Fairytale Cottage (Right-Center) */}
      <g transform="translate(820, 315)">
        {/* Warm window light halo */}
        <circle cx="110" cy="165" r="145" fill="url(#fvWindowGlow)" />
        {/* Chimney */}
        <rect x="158" y="20" width="32" height="78" rx="4" fill="#2d3b52" />
        <rect x="152" y="16" width="44" height="12" rx="3" fill="#3f516e" />
        {/* Cottage Main Body (Clean 2-tone wall) */}
        <rect x="30" y="110" width="168" height="175" rx="6" fill="#2b3d59" />
        <rect x="150" y="110" width="48" height="175" rx="4" fill="#202e46" />
        {/* Timber beams */}
        <rect x="30" y="182" width="168" height="10" fill="#1b263b" />
        <rect x="86" y="110" width="9" height="175" fill="#1b263b" />
        <rect x="148" y="110" width="9" height="175" fill="#1b263b" />
        {/* Steep Storybook Roof */}
        <polygon points="114,22 6,122 222,122" fill="#1d2840" />
        <polygon points="114,22 152,122 222,122" fill="#141c2e" />
        {/* Attic Arch Window */}
        <path d="M 94,104 A 20,20 0 0,1 134,104 Z" fill="#ffd166" />
        {/* Main Glowing Window */}
        <rect x="52" y="128" width="76" height="44" rx="4" fill="#ffb703" />
        <rect x="58" y="134" width="64" height="32" rx="2" fill="#ffe184" />
        <rect x="88" y="128" width="5" height="44" fill="#1b263b" />
        <rect x="52" y="148" width="76" height="5" fill="#1b263b" />
        {/* Warm Wooden Door */}
        <path d="M 96,285 L 96,218 A 22,22 0 0,1 140,218 L 140,285 Z" fill="#c97a3a" />
        <path d="M 118,200 A 22,22 0 0,1 140,218 L 140,285 L 118,285 Z" fill="#a8622a" />
        <circle cx="106" cy="248" r="3.2" fill="#ffe184" />
      </g>

      {/* Depth Plane 3: Clean Curved Forest Clearing Hill */}
      <path d="M 0,608 Q 360,565 720,602 T 1280,585 L 1280,720 L 0,720 Z" fill="#224c63" />
      <path d="M 0,655 Q 420,625 840,658 T 1280,645 L 1280,720 L 0,720 Z" fill="#193b4f" />
      {/* Warm Golden Path leading to Cottage Door */}
      <path d="M 908,600 Q 860,645 780,720 L 895,720 Q 945,655 955,600 Z" fill="#4f6d6b" opacity="0.55" />

      {/* Minimalist Flat Vector Bushes */}
      <g fill="#1c4454">
        <circle cx="715" cy="612" r="38" />
        <circle cx="755" cy="605" r="46" />
        <circle cx="798" cy="616" r="34" />
      </g>
      <g fill="#265b6e">
        <circle cx="745" cy="612" r="28" />
        <circle cx="780" cy="620" r="22" />
      </g>

      {/* Floating Flat-Vector Fireflies */}
      {fireflies.map((f, i) => {
        const fx = f.x + Math.sin(t * 1.4 + f.ph) * 18;
        const fy = f.y + Math.cos(t * 1.1 + f.ph) * 12;
        const op = 0.45 + 0.5 * Math.abs(Math.sin(t * 2.2 + f.ph));
        return (
          <g key={i} opacity={op}>
            <circle cx={fx} cy={fy} r={f.r * 2.8} fill="#ffe169" opacity="0.24" />
            <circle cx={fx} cy={fy} r={f.r} fill="#fff3b0" />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Minimalist Flat-Vector Snow White (~22 clean geometric + Bezier shapes, lineless tonal shading!).
 * Supports crisp 2D articulated rigging (`wave`, `walk_side`, `talk_closeup`) + lip-sync + blink.
 */
const FlatVectorSnowWhite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  action: FlatAction;
  frame: number;
}> = ({ x, y, scale = 1.0, action, frame }) => {
  const t = frame / 24;
  const isSide = action === "walk_side";
  const walkPhase = t * 6.2;
  const s = Math.sin(walkPhase);
  const c = Math.cos(walkPhase);

  const bobY = action === "walk_side" ? -Math.abs(c) * 10 : Math.sin(t * 2.4) * 3;
  const torsoLean = action === "walk_side" ? 7 : Math.sin(t * 1.8) * 1.5;
  const headTilt = action === "wave" ? -6 + Math.sin(t * 3) * 3 : action === "talk_closeup" ? -4 : 3;

  // Articulated limb angles
  const lLegDeg = action === "walk_side" ? s * 28 : -3;
  const rLegDeg = action === "walk_side" ? -s * 28 : 4;
  const lArmDeg = action === "walk_side" ? -s * 30 : action === "talk_closeup" ? 18 : 16;
  const rArmDeg =
    action === "wave"
      ? -132 + Math.sin(t * 7.5) * 14
      : action === "walk_side"
      ? s * 30
      : -46 + Math.sin(t * 4.5) * 8;
  const rForearmDeg = action === "wave" ? -24 + Math.sin(t * 7.5) * 18 : action === "talk_closeup" ? -52 : 12;

  // Lip-sync & natural blink
  const mouthOpen = action === "talk_closeup" ? 0.55 + 0.45 * Math.abs(Math.sin(t * 9.5)) : action === "wave" ? 0.35 : 0;
  const blink = (t % 3.2) > 3.06;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Crisp Flat Ground Contact Shadow (anchored strictly at y = 0!) */}
      <ellipse cx="0" cy="0" rx={isSide ? 56 : 64} ry="11" fill="#0b1d2e" opacity="0.52" />

      <g transform={`translate(0, ${bobY.toFixed(2)})`}>
        {/* 1. Flowing Flat-Vector Red Cape (behind body, lags gently behind motion) */}
        <g transform={`translate(0, -188) rotate(${(torsoLean * 0.6 - (isSide ? 12 + s * 4 : 0)).toFixed(2)})`}>
          <path
            d={
              isSide
                ? "M -10,0 C -48,45 -72,115 -68,168 L -12,162 C -4,110 -2,52 6,0 Z"
                : "M -32,0 C -58,55 -76,120 -72,168 L 72,168 C 76,120 58,55 32,0 Z"
            }
            fill="#c92a3e"
          />
          {/* Tonal shadow half of cape */}
          <path
            d={
              isSide
                ? "M -10,0 C -48,45 -72,115 -68,168 L -42,165 C -46,112 -28,52 -4,0 Z"
                : "M 0,0 L 32,0 C 58,55 76,120 72,168 L 0,168 Z"
            }
            fill="#a61e30"
          />
        </g>

        {/* 2. Articulated Legs & Flats (grounded cleanly at y = 0) */}
        <g transform={`translate(${isSide ? -4 : -18}, -72) rotate(${lLegDeg.toFixed(1)})`}>
          <path d="M -7,0 L -6,60 A 6,6 0 0,0 6,60 L 7,0 Z" fill="#f0c7b0" />
          <path d={isSide ? "M -8,56 L 18,56 A 9,9 0 0,1 18,72 L -10,72 Z" : "M -12,58 A 14,9 0 0,1 14,58 L 14,70 L -12,70 Z"} fill="#8f5b28" />
        </g>
        <g transform={`translate(${isSide ? 4 : 18}, -72) rotate(${rLegDeg.toFixed(1)})`}>
          <path d="M -7,0 L -6,60 A 6,6 0 0,0 6,60 L 7,0 Z" fill="#fce0cf" />
          <path d={isSide ? "M -8,56 L 18,56 A 9,9 0 0,1 18,72 L -10,72 Z" : "M -14,58 A 14,9 0 0,1 12,58 L 12,70 L -14,70 Z"} fill="#b57636" />
        </g>

        {/* 3. Back Arm (drawn behind torso in side view) */}
        <g transform={`translate(${isSide ? -4 : -34}, -180) rotate(${lArmDeg.toFixed(1)})`}>
          {/* Puff sleeve */}
          <ellipse cx="0" cy="10" rx="16" ry="18" fill="#214a8a" />
          {/* Tapered flat-vector arm */}
          <path d="M -7,18 L -5,72 A 6,6 0 0,0 7,72 L 9,18 Z" fill="#f2cbb4" />
          <circle cx="1" cy="76" r="8" fill="#f2cbb4" />
        </g>

        {/* 4. Torso + Bell Princess Gown (Clean Geometric + Bezier Silhouette) */}
        <g transform={`translate(0, -135) rotate(${torsoLean.toFixed(1)})`}>
          {/* Flared Yellow Storybook Skirt */}
          <path
            d={
              isSide
                ? "M -18,0 L 20,0 C 48,42 58,92 56,120 Q 0,132 -54,120 C -52,85 -40,40 -18,0 Z"
                : "M -24,0 L 24,0 C 56,42 74,92 72,120 Q 0,134 -72,120 C -74,92 -56,42 -24,0 Z"
            }
            fill="#f5cf58"
          />
          {/* Crisp Flat Geometric Skirt Shadow Fold (Kurzgesagt style!) */}
          <path
            d={
              isSide
                ? "M 2,0 L 20,0 C 48,42 58,92 56,120 Q 28,128 6,124 C 14,88 12,42 2,0 Z"
                : "M 6,0 L 24,0 C 56,42 74,92 72,120 Q 38,130 12,126 C 20,86 16,42 6,0 Z"
            }
            fill="#dfb238"
          />
          {/* Subtle Warm Skirt Highlight Fold */}
          <path
            d={
              isSide
                ? "M -18,0 L -6,0 C -18,42 -28,88 -26,122 L -54,120 C -52,85 -40,40 -18,0 Z"
                : "M -24,0 L -10,0 C -26,42 -42,88 -42,124 L -72,120 C -74,92 -56,42 -24,0 Z"
            }
            fill="#ffe07d"
            opacity="0.65"
          />
          {/* Scarlet Waist Ribbon */}
          <rect x={isSide ? -20 : -26} y="-5" width={isSide ? 40 : 52} height="9" rx="4.5" fill="#d93244" />

          {/* Royal Blue Bodice */}
          <path
            d={
              isSide
                ? "M -22,-54 L 22,-54 L 18,0 L -18,0 Z"
                : "M -30,-54 L 30,-54 L 24,0 L -24,0 Z"
            }
            fill="#2858a1"
          />
          {/* Bodice Tonal Shadow Half */}
          <path
            d={
              isSide
                ? "M 4,-54 L 22,-54 L 18,0 L 4,0 Z"
                : "M 6,-54 L 30,-54 L 24,0 L 6,0 Z"
            }
            fill="#1e437d"
          />

          {/* Crisp White Storybook Stand Collar */}
          <path
            d={
              isSide
                ? "M -24,-54 L -32,-70 L -4,-54 Z"
                : "M -32,-54 L -38,-72 L -10,-54 Z M 32,-54 L 38,-72 L 10,-54 Z"
            }
            fill="#fff9ec"
          />

          {/* Slender Neck */}
          <rect x="-8" y="-72" width="16" height="22" rx="7" fill="#f2cbb4" />

          {/* 5. Minimalist Flat-Vector Head & Expressive Face */}
          <g transform={`translate(0, -104) rotate(${headTilt.toFixed(1)})`}>
            {/* Back Bob Hair Silhouette */}
            <path
              d={
                isSide
                  ? "M -42,-4 C -48,-46 -12,-64 26,-52 C 44,-44 46,-18 36,10 C 28,28 -18,38 -36,24 C -46,16 -46,8 -42,-4 Z"
                  : "M -52,-4 C -54,-50 -24,-66 0,-66 C 24,-66 54,-50 52,-4 C 54,22 40,36 22,34 L -22,34 C -40,36 -54,22 -52,-4 Z"
              }
              fill="#192136"
            />
            {/* Clean Crescent Hair Highlight */}
            <path
              d="M -28,-46 Q 0,-56 26,-44 Q 0,-48 -28,-46 Z"
              fill="#354873"
              opacity="0.7"
            />

            {/* Face Shape (Smooth Porcelain Flat Vector Oval) */}
            <path
              d={
                isSide
                  ? "M -18,-36 C 14,-40 38,-22 36,4 C 34,26 14,38 -8,36 C -26,34 -32,14 -30,-8 C -28,-24 -24,-34 -18,-36 Z"
                  : "M -38,-14 C -38,-40 -20,-48 0,-48 C 20,-48 38,-40 38,-14 C 38,16 20,38 0,38 C -20,38 -38,16 -38,-14 Z"
              }
              fill="#ffe4d4"
            />
            {/* Subtle Flat Tonal Cheek/Jaw Shadow */}
            <path
              d={
                isSide
                  ? "M -18,-36 C -24,-34 -28,-24 -30,-8 C -32,14 -26,34 -8,36 C 6,37 16,33 22,26 C 2,30 -16,22 -18,-4 Z"
                  : "M 18,-42 C 32,-34 38,-22 38,-14 C 38,16 20,38 0,38 C 12,32 24,14 24,-12 C 24,-28 22,-36 18,-42 Z"
              }
              fill="#f3ccb8"
              opacity="0.55"
            />

            {/* Swept Jet-Black Bangs */}
            <path
              d={
                isSide
                  ? "M -36,-22 C -26,-56 20,-62 40,-34 C 24,-38 8,-34 -4,-20 C -14,-10 -24,-6 -36,-22 Z"
                  : "M -42,-16 C -42,-54 -14,-64 0,-64 C 14,-64 42,-54 42,-16 C 26,-32 10,-36 0,-26 C -10,-36 -26,-32 -42,-16 Z"
              }
              fill="#192136"
            />

            {/* Iconic Scarlet Ribbon Headband & Flat Geometric Bow */}
            <path d="M -38,-36 Q 0,-58 38,-36 Q 36,-46 0,-62 Q -36,-46 -38,-36 Z" fill="#e03648" />
            <g transform="translate(0, -56)">
              <path d="M 0,0 L -24,-12 C -28,-2 -24,8 -16,10 L 0,2 Z" fill="#e03648" />
              <path d="M 0,0 L 24,-12 C 28,-2 24,8 16,10 L 0,2 Z" fill="#c42537" />
              <circle cx="0" cy="1" r="6.5" fill="#ff5468" />
            </g>

            {/* Clean Minimalist Eyes, Brows, Blush & Mouth */}
            {isSide ? (
              <g>
                {/* Side profile eye */}
                {blink ? (
                  <path d="M 14,-2 Q 21,2 27,-2" fill="none" stroke="#1b2033" strokeWidth="2.8" strokeLinecap="round" />
                ) : (
                  <g>
                    <ellipse cx="21" cy="-2" rx="4.5" ry="6.2" fill="#1b2033" />
                    <circle cx="22.8" cy="-4.2" r="1.8" fill="#ffffff" />
                  </g>
                )}
                <path d="M 14,-13 Q 21,-17 28,-13" fill="none" stroke="#1b2033" strokeWidth="2.2" strokeLinecap="round" />
                <ellipse cx="14" cy="10" rx="7" ry="4" fill="#f79bb0" opacity="0.55" />
                <path d="M 24,18 Q 30,22 34,17" fill="none" stroke="#c94b5e" strokeWidth="2.6" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                {/* Front/3-4 minimalist almond eyes (NO creepy big white circles!) */}
                {blink ? (
                  <>
                    <path d="M -22,-2 Q -15,3 -8,-2" fill="none" stroke="#1b2033" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M 8,-2 Q 15,3 22,-2" fill="none" stroke="#1b2033" strokeWidth="2.8" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <ellipse cx="-15" cy="-2" rx="5.2" ry="6.8" fill="#1b2033" />
                    <circle cx="-13.2" cy="-4.5" r="2.0" fill="#ffffff" />
                    <ellipse cx="15" cy="-2" rx="5.2" ry="6.8" fill="#1b2033" />
                    <circle cx="16.8" cy="-4.5" r="2.0" fill="#ffffff" />
                  </>
                )}
                {/* Soft curved eyebrows */}
                <path d="M -23,-14 Q -15,-19 -7,-14" fill="none" stroke="#1b2033" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 7,-14 Q 15,-19 23,-14" fill="none" stroke="#1b2033" strokeWidth="2.2" strokeLinecap="round" />
                {/* Soft flat rosy cheeks */}
                <ellipse cx="-24" cy="10" rx="8" ry="4.5" fill="#f79bb0" opacity="0.55" />
                <ellipse cx="24" cy="10" rx="8" ry="4.5" fill="#f79bb0" opacity="0.55" />
                {/* Clean smiling or talking mouth */}
                {mouthOpen > 0.2 ? (
                  <g>
                    <ellipse cx="0" cy="18" rx="8.5" ry={3.5 + mouthOpen * 6.5} fill="#c93b52" />
                    <path d="M -5,21 Q 0,24 5,21" fill="#ff8fa3" />
                  </g>
                ) : (
                  <path d="M -8,17 Q 0,24 8,17" fill="none" stroke="#c94b5e" strokeWidth="2.8" strokeLinecap="round" />
                )}
              </g>
            )}
          </g>

          {/* 6. Front Articulated Arm (Puff Sleeve + Tapered Forearm + Mitten Hand) */}
          <g transform={`translate(${isSide ? 4 : 34}, -46) rotate(${rArmDeg.toFixed(1)})`}>
            {/* Iconic Blue Puff Sleeve with Scarlet Slash Accent */}
            <ellipse cx="0" cy="8" rx="17" ry="19" fill="#2c5ea8" />
            <path d="M -6,2 Q 0,10 -4,18" fill="none" stroke="#e03648" strokeWidth="4" strokeLinecap="round" />
            <path d="M 5,2 Q 9,10 5,18" fill="none" stroke="#e03648" strokeWidth="4" strokeLinecap="round" />
            {/* Upper Arm */}
            <path d="M -7,18 L -6,48 A 6,6 0 0,0 6,48 L 7,18 Z" fill="#ffe4d4" />
            {/* Articulated Forearm + Hand */}
            <g transform={`translate(0, 48) rotate(${rForearmDeg.toFixed(1)})`}>
              <path d="M -6,0 L -5,36 A 5,5 0 0,0 5,36 L 6,0 Z" fill="#ffe4d4" />
              <ellipse cx="0" cy="40" rx="8" ry="9" fill="#ffe4d4" />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

/**
 * Minimalist Flat-Vector Storybook Demo (`FlatVectorDemo`):
 * - Frame 0..31:  Full scene, 3/4 waving greeting in moonlit flat-vector forest
 * - Frame 32..63: True side-profile walking stride across the clearing
 * - Frame 64..95: Cinematic medium close-up talking with lip-sync
 */
export const FlatVectorStorybookDemo: React.FC = () => {
  const frame = useCurrentFrame();

  const isWalk = frame >= 32 && frame < 64;
  const isCloseUp = frame >= 64;

  const action: FlatAction = isCloseUp ? "talk_closeup" : isWalk ? "walk_side" : "wave";

  // Smooth walk displacement in side-profile shot
  const walkX = interpolate(frame, [32, 63], [320, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const actorX = isCloseUp ? 470 : isWalk ? walkX : 410;
  const actorY = isCloseUp ? 790 : 636;
  const actorScale = isCloseUp ? 2.15 : 1.05;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f1b38" }}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        {/* Slight camera zoom on Close-Up */}
        <g transform={isCloseUp ? "translate(640,360) scale(1.12) translate(-640,-360)" : undefined}>
          <FlatVectorForestStage frame={frame} />
        </g>

        {/* Minimalist Flat-Vector Snow White */}
        <FlatVectorSnowWhite
          x={actorX}
          y={actorY}
          scale={actorScale}
          action={action}
          frame={frame}
        />

        {/* Subtle foreground flat-vector hill edge framing bottom-left */}
        {!isCloseUp && (
          <path d="M 0,688 Q 220,662 460,720 L 0,720 Z" fill="#10293a" opacity="0.82" />
        )}
      </svg>
    </AbsoluteFill>
  );
};
