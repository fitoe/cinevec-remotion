/**
 * Fresh Macro ECU Props for 《重生之回到40年前做医美》V2 · EP01 (Zero text inside import-svg paths)
 */
import React from "react";

const INK = "#0E1A33";

export const V2EcuLandlineRefunds: React.FC<{ t: number }> = ({ t }) => {
  const shake = Math.sin(t * 42) * (t < 2.2 ? 3 : 0);
  return (
    <g>
      <rect x={0} y={0} width={1280} height={720} fill="#162538" />
      <circle cx={640} cy={360} r={280} fill="#38BDF8" opacity={0.08} />
      {/* Refund papers scattered */}
      <g transform="translate(260, 290) rotate(-9)">
        <rect x={0} y={0} width={220} height={270} fill="#EAE5D8" stroke={INK} strokeWidth={3.5} />
        <line x1={26} y1={52} x2={190} y2={52} stroke="#991B1B" strokeWidth={5} />
        <line x1={26} y1={86} x2={160} y2={86} stroke="#475569" strokeWidth={3} />
        <line x1={26} y1={116} x2={180} y2={116} stroke="#475569" strokeWidth={3} />
      </g>
      {/* Black landline ringing */}
      <g transform={`translate(${640 + shake}, 360)`}>
        <rect x={-110} y={-50} width={220} height={150} rx={16} fill="#1A1F2C" stroke={INK} strokeWidth={4} />
        <rect x={-125} y={-90} width={250} height={46} rx={20} fill="#252B3B" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}_${c}`} x={-48 + c * 36} y={-20 + r * 30} width={24} height={18} rx={3} fill="#475569" />
          ))
        )}
      </g>
      {/* Cold tea glass */}
      <rect x={920} y={320} width={76} height={110} rx={8} fill="#7B93A8" fillOpacity={0.35} stroke={INK} strokeWidth={3.5} />
      <rect x={926} y={385} width={64} height={38} rx={4} fill="#3E4D2D" opacity={0.75} />
    </g>
  );
};

export const V2EcuMirrorGraying: React.FC<{ grayProgress?: number }> = ({ grayProgress = 0.7 }) => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#0F1B2C" />
    <rect x={240} y={70} width={800} height={580} rx={12} fill="#2B425C" stroke={INK} strokeWidth={6} />
    <path d="M 260 90 L 520 90 L 340 630 L 260 630 Z" fill="#B8D4E3" opacity={0.18} />
    {/* Reflection portrait of A-Kun */}
    <g transform="translate(640, 410)">
      <path d="M -110 240 L -95 40 Q 0 10 95 40 L 110 240 Z" fill="#E2E8F0" stroke={INK} strokeWidth={4} />
      <rect x={-32} y={-40} width={64} height={85} fill="#DFBC9D" stroke={INK} strokeWidth={3.5} />
      <path d="M -92 -190 L 92 -190 L 92 -70 Q 0 15 -92 -70 Z" fill="#EED5BD" stroke={INK} strokeWidth={4} />
      {/* Dark hair + graying temples */}
      <path d="M -98 -160 Q -105 -275 0 -285 Q 105 -275 98 -160 Q 50 -215 -50 -215 Z" fill="#141A28" stroke={INK} strokeWidth={4} />
      <path d="M -95 -165 L -76 -180 L -78 -115 L -96 -125 Z" fill="#E2E8F0" opacity={grayProgress} />
      <path d="M 95 -165 L 76 -180 L 78 -115 L 96 -125 Z" fill="#E2E8F0" opacity={grayProgress} />
      {/* Shocked eyes & brows */}
      <line x1={-60} y1={-155} x2={-18} y2={-166} stroke={INK} strokeWidth={5} />
      <line x1={18} y1={-166} x2={60} y2={-155} stroke={INK} strokeWidth={5} />
      <circle cx={-38} cy={-128} r={7} fill={INK} />
      <circle cx={38} cy={-128} r={7} fill={INK} />
      <ellipse cx={0} cy={-64} rx={18} ry={10} fill="#1E293B" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

export const V2EcuPocketWatch: React.FC<{ t: number; years?: boolean }> = ({ t, years = false }) => {
  const pulse = 0.22 + Math.sin(t * 4) * 0.08;
  return (
    <g>
      <rect x={0} y={0} width={1280} height={720} fill="#071222" />
      <circle cx={640} cy={360} r={260} fill="#38BDF8" opacity={pulse} />
      <circle cx={640} cy={360} r={168} fill="#7A5A32" stroke={INK} strokeWidth={6} />
      <circle cx={640} cy={360} r={142} fill="#132945" stroke="#D9A85B" strokeWidth={4} />
      {/* Clock hands spinning */}
      <line x1={640} y1={360} x2={640 + Math.cos(t * 3.5) * 90} y2={360 + Math.sin(t * 3.5) * 90} stroke="#7DD3FC" strokeWidth={5} strokeLinecap="round" />
      <line x1={640} y1={360} x2={640 + Math.cos(t * 0.8) * 58} y2={360 + Math.sin(t * 0.8) * 58} stroke="#E2E8F0" strokeWidth={6} strokeLinecap="round" />
      {/* Crack line lower right */}
      <path d="M 702 426 L 728 456 L 716 472 L 748 494" fill="none" stroke="#E0F2FE" strokeWidth={2.5} opacity={0.85} />
      {years && (
        <text x={640} y={132} textAnchor="middle" fill="#7DD3FC" fontSize={28} fontWeight={800} fontFamily="Microsoft YaHei" letterSpacing={6}>
          1987   1994   1997   2002   2009
        </text>
      )}
    </g>
  );
};

export const V2EcuWechat2026: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#0D192B" />
    <rect x={440} y={76} width={400} height={568} rx={28} fill="#1E293B" stroke={INK} strokeWidth={5} />
    <rect x={464} y={120} width={352} height={476} rx={12} fill="#F1F5F9" stroke={INK} strokeWidth={3} />
    <rect x={486} y={208} width={286} height={68} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
    <rect x={486} y={308} width={296} height={68} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
    <rect x={486} y={408} width={306} height={68} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
  </g>
);

export const V2EcuBrokenPencilChart: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#2B2418" />
    <rect x={210} y={96} width={860} height={520} rx={4} fill="#F3ECE0" stroke={INK} strokeWidth={5} />
    <line x1={270} y1={540} x2={990} y2={540} stroke={INK} strokeWidth={4} />
    <line x1={270} y1={540} x2={270} y2={150} stroke={INK} strokeWidth={4} />
    <path d="M 275 535 Q 520 510 740 370 T 955 190" fill="none" stroke="#1E3A5F" strokeWidth={5} />
    {/* Pencil with snapping tip */}
    <g transform={`translate(955, 190) rotate(${-28 + (t > 2 ? 12 : 0)})`}>
      <rect x={0} y={-10} width={160} height={20} fill="#D99B43" stroke={INK} strokeWidth={2.5} />
      <polygon points="0,-10 -24,0 0,10" fill="#E8D2B0" stroke={INK} strokeWidth={2} />
      <circle cx={t > 2 ? -34 : -24} cy={t > 2 ? 18 : 0} r={4} fill="#1E293B" />
    </g>
  </g>
);

export const V2EcuPolicyDocs1994: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#3D2B19" />
    <rect x={170} y={140} width={340} height={420} fill="#F5EEE0" stroke={INK} strokeWidth={4} />
    <rect x={540} y={110} width={360} height={460} fill="#EFE6D3" stroke={INK} strokeWidth={4} />
    <rect x={930} y={180} width={210} height={340} fill="#E6DAC2" stroke={INK} strokeWidth={4} />
    <line x1={210} y1={220} x2={470} y2={220} stroke="#991B1B" strokeWidth={5} />
    <line x1={580} y1={200} x2={850} y2={200} stroke={INK} strokeWidth={4} />
    <rect x={600} y={240} width={240} height={150} fill="none" stroke="#475569" strokeWidth={3} strokeDasharray="8 6" />
  </g>
);

export const V2EcuFatherNoteColdRice: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#1D160E" />
    {/* Handwritten note */}
    <g transform="translate(260, 210) rotate(-6)">
      <rect x={0} y={0} width={360} height={240} fill="#F3ECE0" stroke={INK} strokeWidth={4} />
    </g>
    {/* Half bowl of cold rice */}
    <path d="M 740 330 Q 860 510 980 330 Z" fill="#F1F5F9" stroke={INK} strokeWidth={4} />
    <ellipse cx={860} cy={330} rx={120} ry={28} fill="#E2E8F0" stroke={INK} strokeWidth={3.5} />
    <line x1={790} y1={310} x2={1010} y2={270} stroke="#78350F" strokeWidth={8} strokeLinecap="round" />
    <line x1={800} y1={324} x2={1020} y2={288} stroke="#92400E" strokeWidth={8} strokeLinecap="round" />
  </g>
);
