import React from "react";
import { INK_PRIMARY, INK_DARK, PAPER_LIGHT } from "../ComicPuppets";

/**
 * ECU: 2026 Smartphone WeChat Group Complaints (native clean coords)
 */
export const EcuWechat2026: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1280} height={720} fill="#081326" />
    {/* Phone chassis */}
    <rect x={420} y={96} width={440} height={528} rx={36} fill="#1A2436" stroke="#38BDF8" strokeWidth={3} />
    <rect x={446} y={122} width={388} height={476} rx={22} fill="#F1F5F9" stroke={INK_DARK} strokeWidth={2.5} />
    {/* Chat header */}
    <rect x={446} y={122} width={388} height={56} rx={12} fill="#E2E8F0" />
    {/* 3 complaint chat bubbles */}
    {[
      { y: 208, show: t >= 0.1 },
      { y: 310, show: t >= 0.5 },
      { y: 412, show: t >= 0.9 },
    ].map((b, i) =>
      b.show ? (
        <g key={i}>
          <rect x={480} y={b.y} width={310} height={74} rx={14} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
          <circle cx={466} cy={b.y + 24} r={14} fill={i === 0 ? "#475569" : i === 1 ? "#64748B" : "#334155"} />
        </g>
      ) : null
    )}
  </g>
);

/**
 * ECU: 1987 Rented Room — Rising Growth Curve + Snapping Pencil Tip
 */
export const EcuBrokenPencilChart: React.FC<{ t: number }> = ({ t }) => {
  const snap = t > 1.2;
  return (
    <g>
      <rect width={1280} height={720} fill="#362C1E" />
      <rect x={210} y={115} width={860} height={490} fill="#EFE6D2" stroke={INK_PRIMARY} strokeWidth={4} />
      {/* Hand-drawn axes */}
      <line x1={300} y1={520} x2={980} y2={520} stroke={INK_PRIMARY} strokeWidth={3.5} />
      <line x1={300} y1={520} x2={300} y2={175} stroke={INK_PRIMARY} strokeWidth={3.5} />
      {/* Rising growth curve */}
      <path d="M 310 500 Q 520 470 670 360 T 860 205" fill="none" stroke="#1E3A5F" strokeWidth={5} />
      {/* Pencil */}
      <g transform={`translate(860, 205) rotate(${snap ? -18 : -32})`}>
        <rect x={0} y={-8} width={160} height={16} fill="#D99B43" stroke={INK_DARK} strokeWidth={2.5} />
        <polygon points="0,-8 0,8 -22,0" fill="#E8D5C0" stroke={INK_DARK} strokeWidth={2} />
      </g>
      {/* Snapped graphite tip flying off */}
      {snap && (
        <polygon points="832,226 844,232 828,242" fill={INK_DARK} transform={`translate(${(t - 1.2) * -18}, ${(t - 1.2) * 32})`} />
      )}
    </g>
  );
};

/**
 * ECU: 1994 Father's Note + Mother's Half Bowl of Cold Rice (silent emotional beat)
 */
export const EcuFatherNoteColdRice: React.FC<{ t: number }> = () => (
  <g>
    <rect width={1280} height={720} fill="#141C26" />
    <defs>
      <radialGradient id="riceWarm" cx="52%" cy="50%" r="52%">
        <stop offset="0%" stopColor="#E8C27A" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#141C26" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={1280} height={720} fill="url(#riceWarm)" />
    {/* Folded handwritten note on left */}
    <g transform="translate(260, 240) rotate(-6)">
      <rect width={370} height={240} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={3} />
    </g>
    {/* Ceramic bowl with half-filled cold rice + wooden chopsticks */}
    <g transform="translate(830, 390)" stroke={INK_PRIMARY} strokeWidth={3}>
      <path d="M -115 -20 Q 0 -70 115 -20 Q 95 95 0 110 Q -95 95 -115 -20 Z" fill="#E6EEF5" />
      <ellipse cx={0} cy={-20} rx={115} ry={34} fill="#CBD5E1" />
      <ellipse cx={0} cy={-12} rx={92} ry={22} fill="#F8FAFC" />
      {/* Chopsticks */}
      <line x1={-40} y1={-45} x2={150} y2={-85} stroke="#7A5633" strokeWidth={8} />
      <line x1={-32} y1={-34} x2={156} y2={-66} stroke="#5E4023" strokeWidth={8} />
    </g>
  </g>
);
