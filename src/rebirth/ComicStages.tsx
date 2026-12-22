import React from "react";
import { INK_PRIMARY, INK_DARK, PAPER_LIGHT } from "./ComicPuppets";

/**
 * Stage 1: 2009 Late-Night MedSpa Clinic Office (#B8D4E3 cold fluorescent monochrome)
 */
export const Stage2009ClinicNight: React.FC<{ t: number; doorOpen?: number }> = ({ t, doorOpen = 0 }) => {
  const flicker = 0.88 + Math.sin(t * 38) * 0.04 + (Math.sin(t * 7.3) > 0.92 ? -0.14 : 0);
  return (
    <g>
      <defs>
        <linearGradient id="bg2009" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1A2B" />
          <stop offset="55%" stopColor="#1B3047" />
          <stop offset="100%" stopColor="#0B1320" />
        </linearGradient>
        <radialGradient id="fluorCone2009" cx="50%" cy="12%" r="65%">
          <stop offset="0%" stopColor="#B8D4E3" stopOpacity={0.42 * flicker} />
          <stop offset="55%" stopColor="#6B93AD" stopOpacity={0.14 * flicker} />
          <stop offset="100%" stopColor="#0E1A2B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Layer 1: Deep cold comic backdrop */}
      <rect x={0} y={0} width={1280} height={720} fill="url(#bg2009)" />

      {/* Layer 2: Back wall panels, frosted glass door & corridor spill */}
      <g stroke={INK_DARK} strokeWidth={2.5}>
        <rect x={60} y={110} width={1160} height={470} fill="#182B40" />
        {/* Wall vertical architectural comic lines */}
        {[240, 480, 740, 1020].map((lx) => (
          <line key={lx} x1={lx} y1={110} x2={lx} y2={580} stroke="#0E1A33" strokeWidth={2} opacity={0.65} />
        ))}
        {/* Frosted glass office door on right */}
        <rect x={850} y={170} width={220} height={380} fill={doorOpen > 0.1 ? "#9CBCD0" : "#253D56"} />
        <rect
          x={850 + doorOpen * 120}
          y={170}
          width={220 * (1 - doorOpen * 0.5)}
          height={380}
          fill="#2D4A66"
          stroke={INK_PRIMARY}
          strokeWidth={3}
        />
        <line x1={870} y1={340} x2={1050} y2={340} stroke="#B8D4E3" strokeWidth={2} opacity={0.35} />
        {/* Corridor light spill wedge when door bursts open */}
        {doorOpen > 0.05 && (
          <polygon
            points="850,550 1070,550 960,720 620,720"
            fill="#B8D4E3"
            opacity={0.18 * doorOpen}
          />
        )}
      </g>

      {/* Layer 3: Wall Mirror on left (foreshadowing graying temples) */}
      <g transform="translate(150, 195)">
        <rect x={0} y={0} width={150} height={240} fill="#9CB9CA" stroke={INK_PRIMARY} strokeWidth={4} />
        <polygon points="10,10 80,10 10,140" fill="#E3F0F7" opacity={0.35} />
        <line x1={20} y1={220} x2={135} y2={40} stroke="#E3F0F7" strokeWidth={2} opacity={0.25} />
      </g>

      {/* Layer 4: Overhead Fluorescent Light Tube & Cold Cone VFX */}
      <rect x={440} y={118} width={400} height={14} rx={4} fill="#E6F3FA" opacity={flicker} stroke={INK_PRIMARY} strokeWidth={2} />
      <rect x={0} y={0} width={1280} height={720} fill="url(#fluorCone2009)" />

      {/* Layer 5: Office Desk & Red-Stamped Refund Piles */}
      <g transform="translate(0, 505)">
        <rect x={120} y={0} width={760} height={155} fill="#1E2F44" stroke={INK_PRIMARY} strokeWidth={3} />
        <rect x={120} y={0} width={760} height={18} fill="#2F4661" stroke={INK_PRIMARY} strokeWidth={2.5} />
        {/* Stacked ledgers on left of desk */}
        {[0, 1, 2, 3].map((k) => (
          <rect
            key={k}
            x={160 + (k % 2) * 4}
            y={-18 - k * 14}
            width={110}
            height={14}
            fill={k === 1 ? "#B83B3B" : PAPER_LIGHT}
            stroke={INK_PRIMARY}
            strokeWidth={2}
          />
        ))}
        {/* Scattered refund slips with red stamps */}
        <g transform="translate(490, -10) rotate(-4)">
          <rect x={0} y={0} width={96} height={14} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={2} />
          <circle cx={72} cy={7} r={5} fill="none" stroke="#B83B3B" strokeWidth={2} />
        </g>
      </g>

      {/* Layer 6: Floating Dust Motes VFX */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const dx = ((i * 173 + t * 14) % 1180) + 50;
        const dy = 160 + ((i * 89 + Math.sin(t + i) * 28) % 380);
        return <circle key={i} cx={dx} cy={dy} r={1.8 + (i % 2)} fill="#D9ECF5" opacity={0.38} />;
      })}
    </g>
  );
};

/**
 * Stage 2: 1987 Dusty Morning Provincial Street (#C8B078 warm gray-ochre monochrome)
 */
export const Stage1987StreetMorning: React.FC<{ t: number }> = ({ t }) => {
  const bikeX1 = ((t * 140) % 1560) - 160;
  const bikeX2 = 1420 - ((t * 185 + 420) % 1620);
  const fgBikeX = ((t * 320 + 200) % 1900) - 320;
  const poleSpin = (t * 60) % 24;

  return (
    <g>
      <defs>
        <linearGradient id="sky1987" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D7C496" />
          <stop offset="60%" stopColor="#C8B078" />
          <stop offset="100%" stopColor="#9C875A" />
        </linearGradient>
        <linearGradient id="sunBeam1987" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6DC" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#C8B078" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Layer 1: Dusty ochre sky */}
      <rect x={0} y={0} width={1280} height={720} fill="url(#sky1987)" />

      {/* Layer 2: Far gray-brick 1980s buildings & power lines */}
      <g stroke={INK_PRIMARY} strokeWidth={2.2}>
        <rect x={40} y={145} width={280} height={375} fill="#8E8775" />
        <rect x={340} y={175} width={340} height={345} fill="#9A917D" />
        <rect x={700} y={135} width={260} height={385} fill="#857E6E" />
        <rect x={980} y={180} width={280} height={340} fill="#928A78" />
        {/* Grid windows */}
        {[80, 160, 240, 390, 470, 550, 745, 835, 1025, 1115].map((wx) => (
          <g key={wx}>
            <rect x={wx} y={205} width={44} height={54} fill="#5C584D" />
            <rect x={wx} y={285} width={44} height={54} fill="#5C584D" />
          </g>
        ))}
        {/* Utility pole & sagging power cables */}
        <line x1={325} y1={95} x2={325} y2={520} stroke={INK_DARK} strokeWidth={5} />
        <path d="M 0 130 Q 160 175 325 140 Q 650 185 1280 125" fill="none" stroke={INK_DARK} strokeWidth={1.8} opacity={0.7} />
      </g>

      {/* Layer 3: Midground Vintage Barbershop Storefront */}
      <g transform="translate(760, 290)" stroke={INK_PRIMARY} strokeWidth={2.4}>
        <rect x={0} y={0} width={330} height={230} fill="#B8A98A" />
        {/* Hand-painted signboard (text rendered cleanly in absolute coords below) */}
        <rect x={16} y={14} width={298} height={46} fill="#EDE6D6" />
        {/* Wooden glass door & window */}
        <rect x={28} y={76} width={104} height={154} fill="#6F6757" />
        <rect x={150} y={76} width={150} height={116} fill="#7B7565" />
        {/* Vintage spinning barber pole */}
        <g transform="translate(-26, 62)">
          <rect x={0} y={0} width={20} height={82} rx={8} fill={PAPER_LIGHT} />
          <clipPath id="poleClip">
            <rect x={0} y={0} width={20} height={82} rx={8} />
          </clipPath>
          <g clipPath="url(#poleClip)">
            {[-24, 0, 24, 48, 72].map((sy) => (
              <line
                key={sy}
                x1={-6}
                y1={sy + poleSpin}
                x2={26}
                y2={sy + 18 + poleSpin}
                stroke={sy % 48 === 0 ? "#B83B3B" : "#2D4C7A"}
                strokeWidth={7}
              />
            ))}
          </g>
        </g>
      </g>

      {/* Layer 4: Asphalt Street & Sidewalk */}
      <rect x={0} y={515} width={1280} height={205} fill="#6C665A" stroke={INK_PRIMARY} strokeWidth={2.5} />
      <line x1={0} y1={555} x2={1280} y2={555} stroke="#D5C5A3" strokeWidth={2.5} opacity={0.5} />

      {/* Layer 5: Animated Midground 28-inch Bicycles */}
      {[
        { bx: bikeX1, by: 545, dir: 1, s: 0.72 },
        { bx: bikeX2, by: 565, dir: -1, s: 0.82 },
      ].map((b, idx) => (
        <g key={idx} transform={`translate(${b.bx}, ${b.by}) scale(${b.dir * b.s}, ${b.s})`} stroke={INK_DARK} strokeWidth={3} fill="none">
          <circle cx={-34} cy={0} r={24} />
          <circle cx={34} cy={0} r={24} />
          <path d="M -34 0 L -4 -30 L 26 -30 L 34 0 M -4 -30 L -14 -48 M 26 -30 L 22 -46 L 34 -48" />
          {/* Rider silhouette */}
          <path d="M -10 -46 L 2 -82 L 22 -52" strokeWidth={8} stroke="#2B323D" />
          <circle cx={6} cy={-96} r={12} fill="#2B323D" stroke="none" />
        </g>
      ))}

      {/* Layer 6: Diagonal Morning Sunlight Shaft VFX */}
      <polygon points="0,0 520,0 920,720 260,720" fill="url(#sunBeam1987)" />

      {/* Layer 7: Foreground Blurred Silhouette Bicycle Parallax (with seated cyclist silhouette) */}
      <g transform={`translate(${fgBikeX}, 648) scale(1.25)`} opacity={0.44} stroke={INK_DARK} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Wheels & frame */}
        <circle cx={-36} cy={0} r={26} />
        <circle cx={36} cy={0} r={26} />
        <path d="M -36 0 L -4 -30 L 26 -30 L 36 0 M -4 -30 L -14 -48 M 26 -30 L 22 -48 L 36 -50" />
        {/* Seated rider silhouette: leg, leaning torso, arm gripping handlebar, head */}
        <path d="M -12 -46 L 4 -24 L 0 -2" strokeWidth={8} stroke={INK_DARK} />
        <path d="M -12 -46 L 4 -82 L 26 -50" strokeWidth={10} stroke={INK_DARK} />
        <circle cx={9} cy={-98} r={13} fill={INK_DARK} stroke="none" />
      </g>
    </g>
  );
};

/**
 * Stage 3: 2002 Late-Night Boss Office (#2C7BE5 CRT blue glow × #D4A13E warm desk lamp)
 */
export const Stage2002OfficeCrtNight: React.FC<{ t: number }> = ({ t }) => {
  const crtPulse = 0.86 + Math.sin(t * 14) * 0.06;
  const secAngle = (t * 6) % 360;
  return (
    <g>
      <defs>
        <linearGradient id="bg2002" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09101E" />
          <stop offset="100%" stopColor="#121E33" />
        </linearGradient>
        <radialGradient id="crtGlow2002" cx="64%" cy="56%" r="48%">
          <stop offset="0%" stopColor="#2C7BE5" stopOpacity={0.46 * crtPulse} />
          <stop offset="55%" stopColor="#1B4D96" stopOpacity={0.18 * crtPulse} />
          <stop offset="100%" stopColor="#09101E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lampGlow2002" cx="28%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#D4A13E" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#09101E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Layer 1: Deep midnight backdrop */}
      <rect x={0} y={0} width={1280} height={720} fill="url(#bg2002)" />

      {/* Layer 2: Empty Dark Corridor visible through doorway on left */}
      <g stroke={INK_DARK} strokeWidth={2.5}>
        <rect x={70} y={145} width={220} height={415} fill="#0D1729" />
        <polygon points="70,145 140,210 140,490 70,560" fill="#132238" />
        <rect x={140} y={210} width={150} height={280} fill="#0A1220" />
        {/* Faint distant corridor exit glow */}
        <rect x={188} y={230} width={44} height={14} fill="#2D6A4F" opacity={0.55} />
      </g>

      {/* Layer 3: Wall Medical Anatomy Chart & Ticking Wall Clock */}
      <g transform="translate(360, 165)" stroke={INK_PRIMARY} strokeWidth={2.2}>
        <rect x={0} y={0} width={160} height={210} fill="#D5D2C6" opacity={0.78} />
        <ellipse cx={80} cy={82} rx={36} ry={48} fill="none" stroke="#2D4263" strokeWidth={2} />
        <line x1={80} y1={34} x2={80} y2={130} stroke="#2D4263" strokeWidth={1.4} strokeDasharray="4,4" />
        <line x1={44} y1={82} x2={116} y2={82} stroke="#2D4263" strokeWidth={1.4} strokeDasharray="4,4" />
        <line x1={26} y1={164} x2={134} y2={164} stroke={INK_PRIMARY} strokeWidth={2} />
        <line x1={26} y1={180} x2={110} y2={180} stroke={INK_PRIMARY} strokeWidth={1.6} opacity={0.6} />
      </g>
      <g transform="translate(990, 215)">
        <circle cx={0} cy={0} r={38} fill="#D8DCE3" stroke={INK_PRIMARY} strokeWidth={3.5} />
        <line x1={0} y1={0} x2={0} y2={-22} stroke={INK_DARK} strokeWidth={3} />
        <line x1={0} y1={0} x2={16} y2={6} stroke={INK_DARK} strokeWidth={2.4} />
        <line x1={0} y1={0} x2={0} y2={-28} stroke="#B83B3B" strokeWidth={1.5} transform={`rotate(${secAngle})`} />
      </g>

      {/* Layer 4: Desk + Bulky 2002 White CRT Monitor + Desk Lamp */}
      <rect x={140} y={505} width={1000} height={175} fill="#182334" stroke={INK_PRIMARY} strokeWidth={3} />
      {/* Warm Desk Lamp on left */}
      <g transform="translate(320, 495)" stroke={INK_PRIMARY} strokeWidth={2.6}>
        <ellipse cx={0} cy={8} rx={34} ry={10} fill="#2A3A50" />
        <path d="M 0 4 L -18 -72 L 24 -128" fill="none" strokeWidth={5} stroke="#2A3A50" />
        <polygon points="4,-144 54,-114 38,-96 -4,-120" fill="#D4A13E" />
      </g>
      {/* Bulky 2002 White CRT Monitor on right */}
      <g transform="translate(760, 345)" stroke={INK_PRIMARY} strokeWidth={2.8}>
        <path d="M 0 0 L 180 0 L 210 24 L 210 132 L 180 156 L 0 156 Z" fill="#D4D2C8" />
        <rect x={16} y={18} width={144} height={114} rx={8} fill="#1B5AB8" opacity={crtPulse} />
        <rect x={44} y={156} width={96} height={16} fill="#B8B6AC" />
      </g>

      {/* Layer 5: Wastebasket overflowing with crumpled ad drafts */}
      <g transform="translate(1010, 520)" stroke={INK_PRIMARY} strokeWidth={2.2}>
        <polygon points="-36,0 36,0 28,96 -28,96" fill="#233247" />
        {[
          [-18, -8],
          [4, -14],
          [20, -4],
          [-6, 2],
          [-56, 74],
          [52, 82],
        ].map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r={11} fill={PAPER_LIGHT} />
        ))}
      </g>

      {/* Layer 6: Dual Mood Lighting VFX (CRT Cold Blue + Lamp Warm Amber) */}
      <rect x={0} y={0} width={1280} height={720} fill="url(#crtGlow2002)" />
      <rect x={0} y={0} width={1280} height={720} fill="url(#lampGlow2002)" />
    </g>
  );
};
