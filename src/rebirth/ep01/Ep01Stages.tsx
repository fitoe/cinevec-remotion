import React from "react";
import { INK_PRIMARY, INK_DARK, PAPER_LIGHT } from "../ComicPuppets";

/**
 * 2026 Modern Hangzhou Office (Night) — #132B52 deep sea blue + #E8C27A warm desk lamp
 */
export const Stage2026OfficeNight: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="sky2026" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#08142C" />
        <stop offset="100%" stopColor="#132B52" />
      </linearGradient>
      <radialGradient id="lamp2026" cx="38%" cy="48%" r="42%">
        <stop offset="0%" stopColor="#E8C27A" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#08142C" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={1280} height={720} fill="url(#sky2026)" />
    {/* Floor-to-ceiling Hangzhou night skyline window */}
    <rect x={80} y={110} width={1120} height={360} fill="#0B1E3D" stroke={INK_PRIMARY} strokeWidth={3} />
    {[140, 260, 390, 520, 660, 810, 950, 1070].map((bx, i) => (
      <g key={bx}>
        <rect x={bx} y={210 + (i % 3) * 35} width={76} height={260} fill="#0E254A" />
        <circle cx={bx + 22} cy={260 + (i % 2) * 30} r={2.5} fill="#E8C27A" opacity={0.55 + Math.sin(t + i) * 0.25} />
        <circle cx={bx + 50} cy={310 + (i % 3) * 20} r={2.2} fill="#7DD3FC" opacity={0.6} />
      </g>
    ))}
    {/* Warm Desk Lamp & Glow */}
    <rect width={1280} height={720} fill="url(#lamp2026)" />
    {/* Desk */}
    <rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke={INK_PRIMARY} strokeWidth={3} />
    {/* Laptop screen */}
    <rect x={720} y={375} width={220} height={130} rx={6} fill="#1E3A66" stroke={INK_DARK} strokeWidth={4} />
    <rect x={734} y={390} width={192} height={100} fill="#0F2647" />
    {/* Simple upward growth chart on laptop */}
    <polyline points="750,470 790,455 835,438 875,416 910,398" fill="none" stroke="#38BDF8" strokeWidth={3} />
    {/* Coffee mug */}
    <rect x={630} y={472} width={34} height={33} rx={4} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2.5} />
  </g>
);

/**
 * 1987 Vintage Barbershop Interior — #C8B078 ochre monochrome
 */
export const Stage1987Barbershop: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1280} height={720} fill="#A3926D" />
    <rect x={80} y={110} width={1120} height={470} fill="#B8A67F" stroke={INK_PRIMARY} strokeWidth={3} />
    {/* Large vintage wall mirror */}
    <rect x={220} y={180} width={440} height={240} fill="#C9D1CC" stroke={INK_PRIMARY} strokeWidth={4} />
    <polygon points="220,180 390,180 220,390" fill="#FFFFFF" opacity={0.28} />
    {/* Retro perm style posters on right */}
    {[760, 910].map((px, i) => (
      <g key={px} transform={`translate(${px}, 200)`}>
        <rect width={110} height={140} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2.5} />
        <circle cx={55} cy={62} r={28} fill={i === 0 ? "#8B7B5C" : "#7A6A4E"} stroke={INK_PRIMARY} strokeWidth={2} />
        <line x1={18} y1={112} x2={92} y2={112} stroke={INK_PRIMARY} strokeWidth={2} />
      </g>
    ))}
    {/* Counter */}
    <rect x={160} y={470} width={960} height={170} fill="#7B6E52" stroke={INK_PRIMARY} strokeWidth={3} />
    {/* Dust motes */}
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={((i * 290 + t * 18) % 1080) + 100} cy={220 + (i % 2) * 140} r={2} fill="#FFF7DF" opacity={0.45} />
    ))}
  </g>
);

/**
 * 1987 Hospital Corridor — #9BA8A2 retro cool green-gray
 */
export const Stage1987Hospital: React.FC<{ t: number }> = () => (
  <g>
    <rect width={1280} height={720} fill="#6F7D77" />
    <rect x={60} y={100} width={1160} height={310} fill="#B8C4BE" stroke={INK_PRIMARY} strokeWidth={2.5} />
    {/* Iconic 1980s half-height green hospital wall paint */}
    <rect x={60} y={360} width={1160} height={240} fill="#6B877B" stroke={INK_PRIMARY} strokeWidth={2.5} />
    {/* Ward Door */}
    <rect x={850} y={180} width={190} height={370} fill="#8FA39A" stroke={INK_PRIMARY} strokeWidth={3} />
    <rect x={885} y={220} width={120} height={110} fill="#BFD0C8" stroke={INK_PRIMARY} strokeWidth={2} />
    {/* Red Cross emblem */}
    <rect x={292} y={220} width={16} height={54} fill="#B83B3B" />
    <rect x={273} y={239} width={54} height={16} fill="#B83B3B" />
    {/* Wooden waiting bench */}
    <rect x={160} y={505} width={540} height={28} fill="#7A5E3E" stroke={INK_PRIMARY} strokeWidth={2.5} />
    <rect x={180} y={533} width={20} height={72} fill="#5C462D" stroke={INK_PRIMARY} strokeWidth={2} />
    <rect x={660} y={533} width={20} height={72} fill="#5C462D" stroke={INK_PRIMARY} strokeWidth={2} />
  </g>
);

/**
 * 1994 Southern City Street — #D99B43 warm amber monochrome
 */
export const Stage1994Street: React.FC<{ t: number }> = ({ t }) => {
  const busX = ((t * 110) % 1680) - 340;
  return (
    <g>
      <rect width={1280} height={720} fill="#C4924A" />
      {/* 1994 bustling storefronts */}
      {[60, 320, 620, 940].map((sx, i) => (
        <g key={sx}>
          <rect x={sx} y={170 + (i % 2) * 30} width={250} height={360} fill={i % 2 === 0 ? "#8F6F42" : "#7D613A"} stroke={INK_PRIMARY} strokeWidth={2.4} />
          <rect x={sx + 18} y={240} width={214} height={44} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />
        </g>
      ))}
      {/* Passing 1994 bus */}
      <g transform={`translate(${busX}, 410)`} stroke={INK_PRIMARY} strokeWidth={2.5}>
        <rect width={280} height={115} rx={10} fill="#E0CFAF" />
        <rect x={0} y={66} width={280} height={22} fill="#B84A39" />
        {[24, 92, 160, 224].map((wx) => <rect key={wx} x={wx} y={18} width={48} height={36} fill="#5D7482" />)}
        <circle cx={60} cy={115} r={20} fill={INK_DARK} />
        <circle cx={220} cy={115} r={20} fill={INK_DARK} />
      </g>
      {/* Asphalt road */}
      <rect x={0} y={530} width={1280} height={190} fill="#5E5242" stroke={INK_PRIMARY} strokeWidth={2.5} />
    </g>
  );
};

/**
 * 1994 Home Dinner Table — #D99B43 warm tungsten family room
 */
export const Stage1994Dinner: React.FC<{ t: number }> = () => (
  <g>
    <rect width={1280} height={720} fill="#4D3B26" />
    <rect x={80} y={100} width={1120} height={460} fill="#785B39" stroke={INK_PRIMARY} strokeWidth={2.5} />
    {/* Warm ceiling bulb glow */}
    <defs>
      <radialGradient id="bulb1994" cx="50%" cy="16%" r="58%">
        <stop offset="0%" stopColor="#FFE1A3" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#4D3B26" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={1280} height={720} fill="url(#bulb1994)" />
    {/* Vintage CRT TV on left cabinet */}
    <rect x={140} y={295} width={130} height={95} rx={6} fill="#2A2E35" stroke={INK_DARK} strokeWidth={3} />
    <rect x={152} y={307} width={88} height={70} rx={4} fill="#5B788E" />
    {/* Wooden dinner table */}
    <rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke={INK_PRIMARY} strokeWidth={3} />
    {/* Enamel tea mug */}
    <rect x={490} y={468} width={34} height={37} rx={3} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2.2} />
  </g>
);

/**
 * 1994 Teahouse Booth — #C89246 amber business meeting
 */
export const Stage1994Teahouse: React.FC<{ t: number }> = () => (
  <g>
    <rect width={1280} height={720} fill="#3E2E1D" />
    {/* Lattice wooden screen behind */}
    <rect x={120} y={120} width={1040} height={440} fill="#6E5130" stroke={INK_PRIMARY} strokeWidth={3} />
    {[240, 400, 560, 720, 880, 1040].map((lx) => (
      <line key={lx} x1={lx} y1={120} x2={lx} y2={560} stroke="#3E2E1D" strokeWidth={5} />
    ))}
    {/* Tea table */}
    <rect x={200} y={505} width={880} height={155} fill="#4F3820" stroke={INK_PRIMARY} strokeWidth={3} />
    {/* Ceramic teapot */}
    <ellipse cx={640} cy={485} rx={28} ry={20} fill="#9D4E38" stroke={INK_PRIMARY} strokeWidth={2.4} />
  </g>
);

/**
 * 1994 Morning Park — misty warm-gray park bench
 */
export const Stage1994Park: React.FC<{ t: number }> = () => (
  <g>
    <rect width={1280} height={720} fill="#A39570" />
    {/* Distant trees silhouette */}
    {[140, 320, 560, 820, 1080].map((tx, i) => (
      <g key={tx}>
        <rect x={tx - 12} y={280} width={24} height={240} fill="#5C5644" />
        <circle cx={tx} cy={260 + (i % 2) * 20} r={88} fill="#6C7559" stroke={INK_PRIMARY} strokeWidth={2} />
      </g>
    ))}
    {/* Park path */}
    <rect x={0} y={500} width={1280} height={220} fill="#877C64" stroke={INK_PRIMARY} strokeWidth={2.5} />
    {/* Wooden bench */}
    <rect x={360} y={485} width={560} height={34} fill="#6E5233" stroke={INK_PRIMARY} strokeWidth={2.8} />
  </g>
);

/**
 * 1994 Quiet Midnight Hallway — #5C6C7D cool muted blue-gray
 */
export const Stage1994HallwayMidnight: React.FC<{ t: number }> = () => (
  <g>
    <rect width={1280} height={720} fill="#1A2430" />
    <rect x={280} y={120} width={720} height={460} fill="#2A3746" stroke={INK_PRIMARY} strokeWidth={3} />
    {/* Warm light peeking under door crack */}
    <rect x={480} y={468} width={320} height={10} fill="#E8C27A" opacity={0.45} />
    {/* Table with half bowl of cold rice */}
    <rect x={200} y={515} width={880} height={150} fill="#1D2633" stroke={INK_PRIMARY} strokeWidth={3} />
  </g>
);
