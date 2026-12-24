import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { FlatVectorActor, type FlatActorSpec } from "@cinevec/engine";

export const EVIL_QUEEN_SHEET_FRAMES = 72; // 3.0s @ 24fps

const EVIL_QUEEN_SPEC: FlatActorSpec = {
  id: "evil_queen",
  build: "slim",
  outfit: "robe",
  hasCape: true,
  hasCollar: true,
  hasPuffSleeves: false,
  hasRibbonBow: false,
  colors: {
    skin: "#f7dfd4",
    skinShadow: "#dfc0b2",
    top: "#3b1d5e",
    topShadow: "#271140",
    bottom: "#1d122d",
    bottomShadow: "#120a1e",
    accent: "#7a1638",
    accentShadow: "#520d25",
    shoe: "#241630",
    shoeShadow: "#140b1d",
    hair: "#1a1324",
    hairHighlight: "#493263",
  },
  headSlot: {
    frontUrl: staticFile("assets/flat_svg/evil_queen/queen_head_front.svg"),
    sideUrl: staticFile("assets/flat_svg/evil_queen/queen_head_side.svg"),
    scale: 0.92,
    offsetY: -8,
  },
  handPropSlot: {
    url: staticFile("assets/flat_svg/evil_queen/poison_apple.svg"),
    hand: "right",
    scale: 0.50,
    offsetX: 0,
    offsetY: 16,
  },
};

const EVIL_QUEEN_NO_PROP: FlatActorSpec = {
  ...EVIL_QUEEN_SPEC,
  handPropSlot: undefined,
};

/**
 * Evil Queen Asset Showcase (`EvilQueenAssetSheet`):
 *   - Frame 0..35:  Standalone AI Flat-Vector Assets + 4-Angle `<FlatVectorActor>` Turnaround Sheet
 *   - Frame 36..71: Gothic Mirror Chamber Scene (Evil Queen + Poison Apple + Glowing Magic Mirror)
 */
export const EvilQueenAssetSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const isScene = frame >= 36;

  if (isScene) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#110a1e" }}>
        <svg viewBox="0 0 1280 720" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="eqWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120b21" />
              <stop offset="55%" stopColor="#24153d" />
              <stop offset="100%" stopColor="#180f2a" />
            </linearGradient>
            <radialGradient id="eqMirrorGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#42e8ff" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#1b6fa8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#1b6fa8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="eqCandle" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd166" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Minimalist Flat-Vector Gothic Castle Chamber */}
          <rect width="1280" height="720" fill="url(#eqWall)" />

          {/* Tall Gothic Arches (gentle contrast so the queen & mirror pop cleanly) */}
          <path d="M 110,600 L 110,165 Q 240,40 370,165 L 370,600 Z" fill="#1e1236" stroke="#39245e" strokeWidth="3" />
          <path d="M 510,600 L 510,115 Q 640,-10 770,115 L 770,600 Z" fill="#1e1236" stroke="#39245e" strokeWidth="3" />
          <path d="M 910,600 L 910,165 Q 1040,40 1170,165 L 1170,600 Z" fill="#1e1236" stroke="#39245e" strokeWidth="3" />

          {/* Flat-Vector Pillars */}
          <rect x="380" y="0" width="46" height="600" fill="#362159" />
          <rect x="410" y="0" width="16" height="600" fill="#211438" />
          <rect x="854" y="0" width="46" height="600" fill="#362159" />
          <rect x="884" y="0" width="16" height="600" fill="#211438" />

          {/* Stone Chamber Floor */}
          <rect x="0" y="595" width="1280" height="125" fill="#1c1230" />
          <polygon points="480,595 800,595 960,720 320,720" fill="#6b1838" opacity="0.78" />
          <line x1="0" y1="595" x2="1280" y2="595" stroke="#452b70" strokeWidth="2.5" />

          {/* Warm Flat-Vector Torch Sconces */}
          {[240, 1040].map((cx, i) => (
            <g key={i} transform={`translate(${cx}, 290)`}>
              <circle cx="0" cy="-16" r="56" fill="url(#eqCandle)" opacity={0.85 + 0.15 * Math.sin(t * 7 + i)} />
              <rect x="-6" y="0" width="12" height="32" rx="3" fill="#4f3768" />
              <path d="M 0,-28 C -10,-12 -8,-2 0,0 C 8,-2 10,-12 0,-28 Z" fill="#ffb703" />
              <path d="M 0,-18 C -5,-9 -4,-2 0,0 C 4,-2 5,-9 0,-18 Z" fill="#fff3b0" />
            </g>
          ))}

          {/* Floating AI Flat-Vector Magic Mirror */}
          <circle cx="820" cy="330" r="195" fill="url(#eqMirrorGlow)" opacity={0.85 + 0.15 * Math.sin(t * 3)} />
          <g transform={`translate(675, ${(125 + Math.sin(t * 1.8) * 6).toFixed(1)})`}>
            <image
              href={staticFile("assets/flat_svg/evil_queen/magic_mirror.svg")}
              x="0"
              y="0"
              width="290"
              height="380"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* `<FlatVectorActor>` Evil Queen confronting the Magic Mirror */}
          <FlatVectorActor
            spec={EVIL_QUEEN_SPEC}
            x={415}
            y={648}
            scale={1.18}
            view="three_quarter"
            facing={1}
            action="talk"
            frame={frame}
          />

          {/* Scene badge */}
          <g transform="translate(24, 20)">
            <rect width="465" height="34" rx="9" fill="#0d0718" opacity="0.78" />
            <text x="16" y="22" fill="#f0e6ff" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">
              恶毒皇后 · 魔镜殿堂实景合成（纯矢量 SVG + FlatVectorActor）
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#140c24" }}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sheetBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b1030" />
            <stop offset="100%" stopColor="#11091f" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#sheetBg)" />

        {/* Header */}
        <text x="36" y="42" fill="#f5ebff" fontSize="22" fontWeight="700" fontFamily="system-ui, sans-serif">
          恶毒皇后（Evil Queen）· @cinevec/engine v15.0 扁平纯矢量素材包
        </text>
        <text x="36" y="66" fill="#bfa6de" fontSize="13.5" fontFamily="system-ui, sans-serif">
          上排：gen-flat-svg 自动生成透明纯矢量 SVG 部件 · 下排：挂载至 FlatVectorActor 通用 2D 骨骼 4 角度
        </text>

        {/* Top Row: 4 Standalone AI-Generated Transparent SVG Asset Cards */}
        {[
          { label: "正面头像 (queen_head_front.svg)", file: "queen_head_front.svg", meta: "120 KB · 215 paths", x: 36 },
          { label: "侧面头像 (queen_head_side.svg)", file: "queen_head_side.svg", meta: "64 KB · 141 paths", x: 344 },
          { label: "毒苹果道具 (poison_apple.svg)", file: "poison_apple.svg", meta: "10 KB · 14 paths", x: 652 },
          { label: "魔镜道具 (magic_mirror.svg)", file: "magic_mirror.svg", meta: "156 KB · 128 paths", x: 960 },
        ].map((card, idx) => (
          <g key={idx} transform={`translate(${card.x}, 86)`}>
            <rect width="284" height="236" rx="14" fill="#23153b" stroke="#53387d" strokeWidth="1.5" />
            <rect x="14" y="14" width="256" height="174" rx="10" fill="#180e2b" />
            <image
              href={staticFile(`assets/flat_svg/evil_queen/${card.file}`)}
              x="28"
              y="22"
              width="228"
              height="158"
              preserveAspectRatio="xMidYMid meet"
            />
            <text x="142" y="206" textAnchor="middle" fill="#f0e6ff" fontSize="12.5" fontWeight="600" fontFamily="system-ui, sans-serif">
              {card.label}
            </text>
            <text x="142" y="224" textAnchor="middle" fill="#9f86c2" fontSize="11.5" fontFamily="system-ui, sans-serif">
              {card.meta}
            </text>
          </g>
        ))}

        {/* Bottom Row: 4-Angle Rigged `<FlatVectorActor>` Turnaround */}
        <rect x="36" y="344" width="1208" height="352" rx="14" fill="#1d1233" stroke="#472f6d" strokeWidth="1.5" />
        <text x="640" y="374" textAnchor="middle" fill="#dcc8f5" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">
          FlatVectorActor 通用骨骼挂载效果（正面持苹果 · 3/4 对话 · 纯侧行走 · 背面披风）
        </text>

        <FlatVectorActor spec={EVIL_QUEEN_SPEC} x={200} y={646} scale={0.86} view="front" action="wave" frame={frame} />
        <FlatVectorActor spec={EVIL_QUEEN_SPEC} x={495} y={646} scale={0.86} view="three_quarter" action="talk" frame={frame} />
        <FlatVectorActor spec={EVIL_QUEEN_NO_PROP} x={790} y={646} scale={0.86} view="side" action="walk" frame={frame} />
        <FlatVectorActor spec={EVIL_QUEEN_NO_PROP} x={1080} y={646} scale={0.86} view="back" action="idle" frame={frame} />

        {[
          ["正面 · Front", 200],
          ["3/4 侧 · Talk", 495],
          ["纯侧面 · Walk", 790],
          ["背面 · Back", 1080],
        ].map(([lbl, lx], i) => (
          <g key={i} transform={`translate(${lx}, 676)`}>
            <rect x="-70" y="-12" width="140" height="22" rx="11" fill="#120922" />
            <text x="0" y="3" textAnchor="middle" fill="#e6d6fa" fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">
              {lbl}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
