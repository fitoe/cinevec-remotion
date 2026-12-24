import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FlatVectorActor, type FlatActorSpec } from "@cinevec/engine";

export const UNIVERSAL_FLAT_DEMO_FRAMES = 72; // 3.0s @ 24fps

const SNOW_WHITE_SPEC: FlatActorSpec = {
  id: "snow_white",
  build: "slim",
  outfit: "bell_gown",
  hasCape: true,
  hasCollar: true,
  hasPuffSleeves: true,
  hasRibbonBow: true,
  colors: {
    skin: "#ffe4d4",
    skinShadow: "#f0c7b0",
    top: "#2858a1",
    topShadow: "#1e437d",
    bottom: "#f5cf58",
    bottomShadow: "#dfb238",
    accent: "#d93244",
    accentShadow: "#a61e30",
    shoe: "#9e642d",
    hair: "#192136",
    hairHighlight: "#354873",
  },
  // AI-generated transparent flat-vector lantern attached directly to her hand bone!
  handPropSlot: {
    url: staticFile("assets/flat_svg/magic_lantern.svg"),
    hand: "right",
    scale: 1.05,
    offsetX: 2,
    offsetY: 42,
  },
};

const SCIFI_EXPLORER_SPEC: FlatActorSpec = {
  id: "scifi_explorer",
  build: "average",
  outfit: "jumpsuit",
  hasCape: false,
  hasCollar: false,
  hasPuffSleeves: false,
  colors: {
    skin: "#ffe4d4",
    skinShadow: "#e8bea8",
    top: "#268c8c",
    topShadow: "#1c6b6b",
    bottom: "#237f82",
    bottomShadow: "#185d60",
    accent: "#f48c36",
    accentShadow: "#cc6c22",
    shoe: "#28364a",
  },
  // AI-generated transparent flat-vector astronaut helmets (front & side!) attached to the Head bone!
  headSlot: {
    frontUrl: staticFile("assets/flat_svg/astro_head_front.svg"),
    sideUrl: staticFile("assets/flat_svg/astro_head_side.svg"),
    scale: 1.02,
    offsetY: -8,
  },
};

/**
 * Cross-Genre Verification Demo (`UniversalFlatDemo`):
 * Proves ONE universal `<FlatVectorActor>` 2D rig + `gen-flat-svg` AI SVG slots can drive
 * completely different genres (Fairytale + Sci-Fi) across `front` and `side` views seamlessly!
 */
export const UniversalFlatActorDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const isSideShot = frame >= 36;

  const walkOffset = isSideShot
    ? interpolate(frame, [36, 71], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f1b38" }}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ufSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1b38" />
            <stop offset="55%" stopColor="#1b345c" />
            <stop offset="100%" stopColor="#2c537a" />
          </linearGradient>
          <radialGradient id="ufMoonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.40" />
            <stop offset="60%" stopColor="#9ed2ff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#9ed2ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Unified Minimalist Flat-Vector Night Sky */}
        <rect width="1280" height="720" fill="url(#ufSky)" />
        <circle cx="640" cy="200" r="190" fill="url(#ufMoonGlow)" />
        <circle cx="640" cy="200" r="82" fill="#fff5c4" />
        <circle cx="618" cy="184" r="14" fill="#f5e29e" opacity="0.55" />

        {/* AI-generated Flat-Vector Sci-Fi Spaceship hovering gently in the night sky! */}
        <g transform={`translate(930, ${(125 + Math.sin(t * 2.2) * 10).toFixed(1)})`}>
          <image
            href={staticFile("assets/flat_svg/scifi_ship.svg")}
            x="0"
            y="0"
            width="175"
            height="175"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>

        {/* Minimalist Layered Forest Hills */}
        <path d="M 0,520 Q 320,445 640,505 T 1280,480 L 1280,720 L 0,720 Z" fill="#172c4c" />
        <path d="M 0,595 Q 380,555 760,592 T 1280,575 L 1280,720 L 0,720 Z" fill="#224c63" />
        <path d="M 0,655 Q 420,625 840,658 T 1280,645 L 1280,720 L 0,720 Z" fill="#193b4f" />

        {/* Character 1 (Fairytale): Snow White holding AI-generated magic_lantern.svg */}
        <FlatVectorActor
          spec={SNOW_WHITE_SPEC}
          x={isSideShot ? 340 + walkOffset : 420}
          y={638}
          scale={1.08}
          view={isSideShot ? "side" : "front"}
          facing={1}
          action={isSideShot ? "walk" : "talk"}
          frame={frame}
        />

        {/* Character 2 (Sci-Fi): Explorer wearing AI-generated front/side astronaut helmet SVG */}
        <FlatVectorActor
          spec={SCIFI_EXPLORER_SPEC}
          x={isSideShot ? 660 + walkOffset : 820}
          y={638}
          scale={1.08}
          view={isSideShot ? "side" : "front"}
          facing={1}
          action={isSideShot ? "walk" : "wave"}
          frame={frame}
        />

        {/* Minimal clean shot label */}
        <g transform="translate(24, 22)">
          <rect width="470" height="32" rx="8" fill="#091224" opacity="0.72" />
          <text x="14" y="21" fill="#e6f1ff" fontSize="13.5" fontFamily="system-ui, sans-serif">
            Universal FlatVectorActor · {isSideShot ? "SIDE VIEW (walk + AI head/prop slots)" : "FRONT VIEW (Fairytale + Sci-Fi same rig)"}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
