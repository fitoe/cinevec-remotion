import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import {
  BrollShot,
  ExpositionMontage,
  CrowdLayer,
  FullBodyRig,
  CinemaOpticsLayer,
} from "@cinevec/engine";

export const STORYTELLING_DEMO_FRAMES = 180; // 3 x 60 frames (7.5s @ 24fps)

const EpicStreetCrowdScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;

  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="retro_1987"
      grain={0.085}
      godRays={0.58}
      lightX={240}
      lightY={50}
      rayColor="#ffe8b8"
      halationColor="#ffd280"
      halation={0.38}
      anamorphicFlare={0.22}
      flareColor="#ffe0a0"
      vignette={0.48}
      bokehCount={14}
    >
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="sky87" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c9b484" />
            <stop offset="65%" stopColor="#e2cfa0" />
            <stop offset="100%" stopColor="#b09c76" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#sky87)" />

        {/* Distant 1987 City Architecture & Power Lines */}
        <g opacity={0.85}>
          {[
            { x: 20, y: 155, w: 220, h: 335 },
            { x: 255, y: 185, w: 260, h: 305 },
            { x: 530, y: 140, w: 240, h: 350 },
            { x: 785, y: 175, w: 250, h: 315 },
            { x: 1050, y: 160, w: 215, h: 330 },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#8b7f68" stroke="#242b38" strokeWidth={2.2} />
              {[0, 1, 2].map((r) =>
                [0, 1, 2].map((c) => (
                  <rect
                    key={`${r}_${c}`}
                    x={b.x + 26 + c * 62}
                    y={b.y + 30 + r * 54}
                    width={36}
                    height={34}
                    fill="#5c564a"
                    stroke="#242b38"
                    strokeWidth={1.6}
                  />
                ))
              )}
            </g>
          ))}
          <path d="M 0,140 Q 640,205 1280,145" fill="none" stroke="#262c36" strokeWidth={1.8} />
          <path d="M 0,165 Q 640,228 1280,168" fill="none" stroke="#262c36" strokeWidth={1.4} />
        </g>

        {/* Broad Avenue */}
        <rect x={0} y={485} width={1280} height={235} fill="#6e6555" />
        <line x1={0} y1={485} x2={1280} y2={485} stroke="#242b38" strokeWidth={2.5} />
        <line x1={0} y1={608} x2={1280} y2={608} stroke="#a49984" strokeWidth={2} strokeDasharray="20 14" />

        {/* MIDGROUND EPIC SCALE: 42 Procedural 1987 Bicycles & Pedestrians */}
        <CrowdLayer
          count={42}
          t={t}
          mode="bicycles_1987"
          groundRange={[502, 588]}
          direction={0}
          speed={72}
        />

        {/* FOREGROUND HEROES: Grounded FullBodyRig (Complete 4 limbs + contact shadow!) */}
        <FullBodyRig
          x={420}
          groundY={655}
          facing={1}
          t={t}
          action="offer"
          scale={1.15}
          speaking={0.8}
          handProp={
            <g transform="rotate(-14)">
              <rect x={0} y={-22} width={32} height={40} rx={2} fill="#f8f4e8" stroke="#1c2432" strokeWidth={2} />
              <line x1={6} y1={-12} x2={24} y2={-12} stroke="#1c2432" strokeWidth={2} />
              <line x1={6} y1={-4} x2={22} y2={-4} stroke="#1c2432" strokeWidth={2} />
            </g>
          }
          skin={{
            name: "akun_hero",
            skinColor: "#f0d4b8",
            hairColor: "#141a28",
            topColor: "#6e7366",
            bottomColor: "#3e4652",
            accentColor: "#e6e0d2",
            shoeColor: "#1c2028",
            garment: "coat",
          }}
        />
        <FullBodyRig
          x={745}
          groundY={655}
          facing={-1}
          t={t}
          action="talk"
          scale={1.08}
          speaking={0.4}
          skin={{
            name: "auntie_hero",
            skinColor: "#edd0b4",
            hairColor: "#171c29",
            topColor: "#9c875e",
            bottomColor: "#4b4238",
            accentColor: "#f2ece0",
            shoeColor: "#241f1c",
            garment: "dress",
            headgear: "bob_hair",
          }}
        />
      </svg>
    </CinemaOpticsLayer>
  );
};

export const CinemaStorytellingDemo: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Shot 1 (0..59): Atmospheric Rain Window B-Roll */}
      <Sequence from={0} durationInFrames={60}>
        <BrollShot preset="rain_window" />
      </Sequence>
      {/* Shot 2 (60..119): Newspaper Exposition Montage with Animated Red Ink Circle */}
      <Sequence from={60} durationInFrames={60}>
        <ExpositionMontage
          mode="newspaper_flash"
          masthead="1987年 春 · 省城晚报"
          headline="美容个体户悄然走红街头"
          subhead="从国营理发厅到街头护肤传单，属于普通人的第一波创业浪潮来了"
        />
      </Sequence>
      {/* Shot 3 (120..179): Epic Crowd Scale (42 Procedural Cyclists/Pedestrians + Foreground FullBodyRig) */}
      <Sequence from={120} durationInFrames={60}>
        <EpicStreetCrowdScene />
      </Sequence>
    </AbsoluteFill>
  );
};
