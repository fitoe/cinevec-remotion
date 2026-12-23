import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FullBodyRig, type RigView } from "@cinevec/engine";
import { SKIN_EVIL_QUEEN, SKIN_SNOW_WHITE } from "../snow-white-v3/SnowWhiteStagesV3";

export const TURNAROUND_FRAMES = 48;

const VIEWS: Array<{ id: RigView; label: string; x: number }> = [
  { id: "front", label: "FRONT · 正面", x: 200 },
  { id: "three_quarter", label: "3/4 · 半侧", x: 495 },
  { id: "side", label: "SIDE · 正侧", x: 790 },
  { id: "back", label: "BACK · 背面", x: 1085 },
];

export const TurnaroundSheetDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;

  return (
    <AbsoluteFill style={{ backgroundColor: "#141622" }}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        {/* Subtle studio reference grid */}
        <rect width="1280" height="720" fill="#181b2a" />
        <line x1={60} y1={335} x2={1220} y2={335} stroke="#2f354e" strokeWidth={2} />
        <line x1={60} y1={655} x2={1220} y2={655} stroke="#2f354e" strokeWidth={2} />
        {VIEWS.map((v) => (
          <g key={v.id}>
            <line x1={v.x} y1={40} x2={v.x} y2={680} stroke="#262b42" strokeWidth={1.5} strokeDasharray="6 8" />
            <text
              x={v.x}
              y={36}
              textAnchor="middle"
              fill="#a4b2d0"
              fontSize={16}
              fontWeight={700}
              fontFamily='"Microsoft YaHei", sans-serif'
              letterSpacing={2}
            >
              {v.label}
            </text>
          </g>
        ))}

        {/* Row 1: Snow White — 4 explicit views */}
        {VIEWS.map((v) => (
          <FullBodyRig
            key={`sw_${v.id}`}
            x={v.x}
            groundY={335}
            facing={1}
            view={v.id}
            t={t}
            action="idle"
            scale={0.96}
            skin={SKIN_SNOW_WHITE}
          />
        ))}

        {/* Row 2: Evil Queen — 4 explicit views */}
        {VIEWS.map((v) => (
          <FullBodyRig
            key={`eq_${v.id}`}
            x={v.x}
            groundY={655}
            facing={1}
            view={v.id}
            t={t}
            action="idle"
            scale={0.96}
            skin={SKIN_EVIL_QUEEN}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
