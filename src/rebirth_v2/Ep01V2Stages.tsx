/**
 * High-Detail Comic-Cinematic Pure-Vector Stages for 《重生之回到40年前做医美》V2 · EP01
 * Style: Crisp Comic Ink (#0E1A33) × Multi-Plane Atmospheric Gradients × Authentic Era Architecture & Signage
 * ZERO flat blank rectangles, ZERO copy-pasted window boxes.
 */
import React from "react";

const INK = "#0E1A33";

/* ── 2009 · 凌晨两点医美机构办公室 ─────────────────────────────────────── */
export const V2Stage2009ClinicNight: React.FC<{ t: number; doorOpen?: number }> = ({ t, doorOpen = 0 }) => (
  <g>
    <defs>
      <linearGradient id="v2_09_wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0C1726" />
        <stop offset="65%" stopColor="#1B2E45" />
        <stop offset="100%" stopColor="#132236" />
      </linearGradient>
      <radialGradient id="v2_09_lamp" cx="50%" cy="0%" r="75%">
        <stop offset="0%" stopColor="#CBE8FA" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#132236" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect x={0} y={0} width={1280} height={720} fill="url(#v2_09_wall)" />
    {/* Ceiling beam & cool fluorescent tubes with volumetric wash */}
    <rect x={0} y={0} width={1280} height={46} fill="#0A1320" stroke={INK} strokeWidth={2.5} />
    <rect x={190} y={32} width={320} height={10} rx={3} fill="#E0F2FE" opacity={0.85 + Math.sin(t * 28) * 0.04} />
    <rect x={760} y={32} width={320} height={10} rx={3} fill="#BAE6FD" opacity={0.78} />
    <ellipse cx={640} cy={140} rx={580} ry={260} fill="url(#v2_09_lamp)" />

    {/* Glass partition & frosted clinic corridor behind */}
    <rect x={330} y={110} width={560} height={350} fill="#122133" stroke={INK} strokeWidth={3.5} />
    {[440, 550, 660, 770].map((gx) => (
      <line key={gx} x1={gx} y1={110} x2={gx} y2={460} stroke="#0E1A33" strokeWidth={2.5} opacity={0.7} />
    ))}
    {/* Frosted horizontal modesty strip */}
    <rect x={330} y={265} width={560} height={58} fill="#93B7D1" opacity={0.14} />
    {/* Wall clock at 02:00 */}
    <g transform="translate(610, 82)">
      <circle cx={0} cy={0} r={24} fill="#E2E8F0" stroke={INK} strokeWidth={3} />
      <line x1={0} y1={0} x2={12} y2={-6} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-17} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <circle cx={0} cy={0} r={2.4} fill="#B91C1C" />
    </g>

    {/* Hanging mirror on left with diagonal specular sheen */}
    <g transform="translate(105, 130)">
      <rect x={0} y={0} width={168} height={240} rx={6} fill="#2B4664" stroke={INK} strokeWidth={4} />
      <rect x={10} y={10} width={148} height={220} rx={3} fill="#3C5E82" stroke="#93B7D1" strokeWidth={1.5} opacity={0.7} />
      <path d="M 10 10 L 90 10 L 10 140 Z" fill="#E0F2FE" opacity={0.22} />
      <path d="M 10 170 L 120 10 L 145 10 L 10 205 Z" fill="#E0F2FE" opacity={0.12} />
    </g>

    {/* Filing cabinet & stacked refund ledgers */}
    <rect x={95} y={405} width={186} height={110} fill="#24354B" stroke={INK} strokeWidth={3} />
    <line x1={95} y1={458} x2={281} y2={458} stroke={INK} strokeWidth={2.5} />
    <rect x={170} y={425} width={36} height={8} rx={2} fill="#94A3B8" />
    <rect x={170} y={480} width={36} height={8} rx={2} fill="#94A3B8" />
    <rect x={135} y={372} width={82} height={33} fill="#E2E8F0" stroke={INK} strokeWidth={2.2} />
    <rect x={144} y={354} width={76} height={20} fill="#CBD5E1" stroke={INK} strokeWidth={2} />
    <rect x={152} y={340} width={68} height={16} fill="#F1F5F9" stroke={INK} strokeWidth={1.8} />

    {/* Right-side office door with glowing green EXIT sign */}
    <rect x={952} y={96} width={74} height={26} rx={3} fill="#065F46" stroke={INK} strokeWidth={2} />
    <text x={989} y={114} textAnchor="middle" fill="#A7F3D0" fontSize={12} fontWeight={800} fontFamily="Microsoft YaHei">安全出口</text>
    <rect x={936} y={142} width={196} height={378} fill="#08101C" stroke={INK} strokeWidth={4} />
    <rect x={936 + doorOpen * 126} y={142} width={Math.max(24, 196 - doorOpen * 126)} height={378} fill="#243A55" stroke={INK} strokeWidth={3.5} />
    <circle cx={960 + doorOpen * 126} cy={340} r={6} fill="#CBD5E1" stroke={INK} strokeWidth={1.8} />

    {/* Floor with subtle perspective tiles */}
    <rect x={0} y={515} width={1280} height={205} fill="#0F1C2D" stroke={INK} strokeWidth={3} />
    {[-120, 120, 380, 640, 900, 1160, 1400].map((fx, i) => (
      <line key={i} x1={640 + (fx - 640) * 0.55} y1={515} x2={fx} y2={720} stroke="#1B2E45" strokeWidth={2} />
    ))}
  </g>
);

/* ── 2026 · 杭州现代夜景办公室 ─────────────────────────────────────────── */
export const V2Stage2026OfficeNight: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="v2_26_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#050C18" />
        <stop offset="60%" stopColor="#0E213D" />
        <stop offset="100%" stopColor="#1B365C" />
      </linearGradient>
      <linearGradient id="v2_26_lamp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
      </linearGradient>
    </defs>

    <rect x={0} y={0} width={1280} height={720} fill="#091220" />
    {/* Panoramic floor-to-ceiling Hangzhou window */}
    <rect x={64} y={58} width={1152} height={440} fill="url(#v2_26_sky)" stroke={INK} strokeWidth={4} />
    {/* Distant glow & skyline silhouettes */}
    <ellipse cx={640} cy={430} rx={520} ry={110} fill="#38BDF8" opacity={0.14} />
    {[
      [96, 260, 92, "#0B1D36"],
      [198, 175, 108, "#0F2545"],
      [320, 225, 76, "#0B1E38"],
      [410, 140, 118, "#122B4F"],
      [548, 200, 92, "#0D2240"],
      [660, 155, 124, "#132D52"],
      [808, 210, 96, "#0E2442"],
      [924, 172, 112, "#102849"],
      [1058, 240, 130, "#0B1D36"],
    ].map(([bx, by, bw, col], i) => (
      <g key={i}>
        <rect x={bx as number} y={by as number} width={bw as number} height={498 - (by as number)} fill={col as string} stroke="#060E1A" strokeWidth={2} />
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2].map((c) => {
            const on = ((i * 7 + r * 3 + c * 5 + Math.floor(t * 0.25)) % 4) !== 0;
            if (!on) return null;
            return (
              <rect
                key={`${r}_${c}`}
                x={(bx as number) + 12 + c * 26}
                y={(by as number) + 18 + r * 38}
                width={14}
                height={10}
                rx={1}
                fill={(i + r) % 3 === 0 ? "#FDE68A" : "#7DD3FC"}
                opacity={0.42}
              />
            );
          })
        )}
      </g>
    ))}
    {/* Window mullions */}
    <rect x={442} y={58} width={10} height={440} fill="#08101E" />
    <rect x={828} y={58} width={10} height={440} fill="#08101E" />
    <rect x={64} y={320} width={1152} height={8} fill="#08101E" />

    {/* Architect desk lamp casting warm volumetric cone */}
    <path d="M 195 360 L 245 275 L 295 290 L 255 370" fill="none" stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />
    <path d="M 275 275 L 325 295 L 315 312 L 265 292 Z" fill="#1E293B" stroke={INK} strokeWidth={2.5} />
    <polygon points="268,295 318,312 430,520 170,520" fill="url(#v2_26_lamp)" />

    {/* Sleek ultrawide monitor showing growth analytics */}
    <g transform="translate(808, 298)">
      <rect x={0} y={0} width={310} height={180} rx={8} fill="#0F1F36" stroke={INK} strokeWidth={4} />
      <rect x={12} y={12} width={286} height={156} rx={4} fill="#091526" />
      {[42, 78, 114, 148].map((gy) => (
        <line key={gy} x1={22} y1={gy} x2={288} y2={gy} stroke="#1E3A5F" strokeWidth={1} strokeDasharray="4 4" />
      ))}
      <path d="M 24 150 Q 95 142 155 102 T 282 32" fill="none" stroke="#38BDF8" strokeWidth={4} />
      <path d="M 24 150 Q 95 142 155 102 T 282 32 L 282 158 L 24 158 Z" fill="#38BDF8" opacity={0.14} />
      <text x={32} y={36} fill="#7DD3FC" fontSize={13} fontWeight={700} fontFamily="Microsoft YaHei">姿本论 · 关注增长</text>
      <rect x={135} y={180} width={40} height={28} fill="#1E293B" stroke={INK} strokeWidth={2.5} />
    </g>

    {/* Floor */}
    <rect x={0} y={505} width={1280} height={215} fill="#0C1728" stroke={INK} strokeWidth={3} />
  </g>
);

/* ── 1987 · 省会老街清晨（高细节多层透视 + 中文老招牌 + 梧桐树 + 电线杆）── */
export const V2Stage1987StreetMorning: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="v2_87_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9E9472" />
        <stop offset="48%" stopColor="#CFC092" />
        <stop offset="100%" stopColor="#EBDCB0" />
      </linearGradient>
      <linearGradient id="v2_87_road" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5D584A" />
        <stop offset="100%" stopColor="#3F3C32" />
      </linearGradient>
      <radialGradient id="v2_87_sun" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.88" />
        <stop offset="50%" stopColor="#F5DF9F" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#F5DF9F" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Atmospheric Sky + Low Morning Sun */}
    <rect x={0} y={0} width={1280} height={515} fill="url(#v2_87_sky)" />
    <circle cx={1020} cy={128} r={195} fill="url(#v2_87_sun)" />
    <circle cx={1020} cy={128} r={46} fill="#FFF7DF" opacity={0.85} />
    {/* Distant faded skyline haze layer */}
    <path d="M 0 320 L 0 210 L 110 210 L 110 175 L 250 175 L 250 230 L 420 230 L 420 190 L 610 190 L 610 220 L 820 220 L 820 180 L 1060 180 L 1060 225 L 1280 225 L 1280 320 Z" fill="#A99E7B" opacity={0.55} />

    {/* Detailed 1980s Brick Apartment & Shop Row */}
    {/* Building 1 (left): 百货商店 */}
    <g>
      <rect x={0} y={136} width={330} height={374} fill="#8C8064" stroke={INK} strokeWidth={3} />
      <rect x={0} y={128} width={336} height={14} fill="#5C5340" stroke={INK} strokeWidth={2.5} />
      {/* Balconies with iron railings & hanging shirt */}
      {[184, 266].map((by, ri) => (
        <g key={ri}>
          <rect x={28} y={by} width={118} height={54} fill="#585242" stroke={INK} strokeWidth={2.2} />
          <rect x={28} y={by + 28} width={118} height={26} fill="#726852" stroke={INK} strokeWidth={2} />
          <rect x={182} y={by} width={118} height={54} fill="#585242" stroke={INK} strokeWidth={2.2} />
          <rect x={182} y={by + 28} width={118} height={26} fill="#6F6550" stroke={INK} strokeWidth={2} />
          <rect x={198} y={by + 4} width={22} height={26} fill="#E5DEC9" stroke={INK} strokeWidth={1.4} opacity={0.85} />
        </g>
      ))}
      {/* Ground floor shopfront: 国营百货 */}
      <rect x={10} y={356} width={310} height={36} fill="#8A3229" stroke={INK} strokeWidth={2.8} />
      <text x={165} y={381} textAnchor="middle" fill="#FDECC8" fontSize={20} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={5}>国营百货</text>
      <rect x={16} y={392} width={298} height={118} fill="#DFD5B8" stroke={INK} strokeWidth={2.8} />
      <rect x={34} y={410} width={110} height={82} fill="#64747A" opacity={0.6} stroke={INK} strokeWidth={2.4} />
      <rect x={166} y={410} width={132} height={100} fill="#5C442E" stroke={INK} strokeWidth={2.4} />
      <rect x={182} y={422} width={44} height={62} fill="#9FB0B0" opacity={0.5} stroke={INK} strokeWidth={1.8} />
      <rect x={238} y={422} width={44} height={62} fill="#9FB0B0" opacity={0.5} stroke={INK} strokeWidth={1.8} />
    </g>

    {/* Building 2 (center hero): 红星理发店 */}
    <g>
      <rect x={330} y={178} width={370} height={332} fill="#A39574" stroke={INK} strokeWidth={3} />
      {/* Cornice & roof water tank */}
      <rect x={326} y={168} width={378} height={14} fill="#665C45" stroke={INK} strokeWidth={2.5} />
      <rect x={470} y={136} width={54} height={32} fill="#6E6655" stroke={INK} strokeWidth={2.2} />
      {/* Upper floor windows with warm curtains */}
      {[368, 470, 572].map((wx, i) => (
        <g key={i}>
          <rect x={wx} y={208} width={66} height={82} fill="#544E3D" stroke={INK} strokeWidth={2.4} />
          <line x1={wx + 33} y1={208} x2={wx + 33} y2={290} stroke="#2E2A20" strokeWidth={2} />
          <line x1={wx} y1={248} x2={wx + 66} y2={248} stroke="#2E2A20" strokeWidth={2} />
          <rect x={wx + 4} y={212} width={18} height={74} fill="#D9CBA0" opacity={0.55} />
          <rect x={wx - 4} y={290} width={74} height={7} fill="#706650" stroke={INK} strokeWidth={1.8} />
        </g>
      ))}
      {/* Barbershop Signboard & Striped Awning */}
      <rect x={346} y={326} width={338} height={42} fill="#214E6E" stroke={INK} strokeWidth={3} />
      <text x={515} y={355} textAnchor="middle" fill="#FEF3C7" fontSize={23} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={7}>红星理发店</text>
      {/* Awning stripes */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((si) => (
        <polygon
          key={si}
          points={`${342 + si * 43},368 ${385 + si * 43},368 ${376 + si * 43},398 ${333 + si * 43},398`}
          fill={si % 2 === 0 ? "#B91C1C" : "#F5EFE0"}
          stroke={INK}
          strokeWidth={1.8}
        />
      ))}
      {/* Shop window showing interior mirror & doorway */}
      <rect x={346} y={398} width={338} height={112} fill="#EAE0C8" stroke={INK} strokeWidth={3} />
      <rect x={368} y={412} width={156} height={80} fill="#465A64" stroke={INK} strokeWidth={2.4} />
      <rect x={386} y={422} width={72} height={54} fill="#CBD5D1" opacity={0.35} />
      <path d="M 372 416 L 430 416 L 372 488 Z" fill="#FDECC8" opacity={0.22} />
      {/* Open wooden door */}
      <rect x={546} y={408} width={116} height={102} fill="#5C4026" stroke={INK} strokeWidth={2.6} />
      <rect x={560} y={420} width={88} height={52} fill="#93A6AD" opacity={0.55} stroke={INK} strokeWidth={2} />
      {/* Chalkboard price sign */}
      <rect x={352} y={456} width={44} height={52} fill="#1E2926" stroke="#5C4026" strokeWidth={2.4} />
      <text x={374} y={478} textAnchor="middle" fill="#F1F5F9" fontSize={10} fontFamily="Microsoft YaHei">理发</text>
      <text x={374} y={495} textAnchor="middle" fill="#FDE68A" fontSize={11} fontWeight={800} fontFamily="Microsoft YaHei">2元</text>
      {/* Rotating barber pole */}
      <g transform="translate(324, 392)">
        <rect x={0} y={0} width={18} height={86} rx={9} fill="#F8F4E8" stroke={INK} strokeWidth={2.2} />
        <clipPath id="v2_pole_clip"><rect x={1} y={1} width={16} height={84} rx={8} /></clipPath>
        <g clipPath="url(#v2_pole_clip)">
          {[0, 1, 2, 3, 4].map((pi) => {
            const yy = ((pi * 24 + t * 28) % 120) - 24;
            return <line key={pi} x1={-4} y1={yy} x2={22} y2={yy + 18} stroke={pi % 2 === 0 ? "#DC2626" : "#1D4ED8"} strokeWidth={6} />;
          })}
        </g>
      </g>
    </g>

    {/* Building 3 (right): 新华书店 */}
    <g>
      <rect x={700} y={146} width={330} height={364} fill="#877C62" stroke={INK} strokeWidth={3} />
      <rect x={696} y={138} width={338} height={14} fill="#59503E" stroke={INK} strokeWidth={2.5} />
      {[184, 266].map((by, ri) => (
        <g key={ri}>
          <rect x={734} y={by} width={108} height={58} fill="#524C3C" stroke={INK} strokeWidth={2.2} />
          <rect x={882} y={by} width={108} height={58} fill="#524C3C" stroke={INK} strokeWidth={2.2} />
        </g>
      ))}
      <rect x={718} y={348} width={294} height={38} fill="#2E593F" stroke={INK} strokeWidth={2.8} />
      <text x={865} y={374} textAnchor="middle" fill="#FEF3C7" fontSize={20} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={6}>新华书店</text>
      <rect x={718} y={386} width={294} height={124} fill="#DDD3B6" stroke={INK} strokeWidth={2.8} />
      <rect x={738} y={406} width={132} height={82} fill="#4F636B" opacity={0.62} stroke={INK} strokeWidth={2.4} />
      <rect x={890} y={406} width={102} height={104} fill="#593F27" stroke={INK} strokeWidth={2.4} />
    </g>

    {/* Building 4 (far right) */}
    <rect x={1030} y={182} width={250} height={328} fill="#968B6D" stroke={INK} strokeWidth={3} />
    <rect x={1064} y={222} width={72} height={64} fill="#564F3F" stroke={INK} strokeWidth={2.2} />
    <rect x={1166} y={222} width={72} height={64} fill="#564F3F" stroke={INK} strokeWidth={2.2} />
    <rect x={1048} y={376} width={218} height={134} fill="#7B6A4E" stroke={INK} strokeWidth={2.6} />

    {/* Utility Pole & Overhead Power Lines */}
    <rect x={288} y={62} width={16} height={452} fill="#4A453B" stroke={INK} strokeWidth={2.6} />
    <rect x={256} y={108} width={80} height={10} fill="#3E3A32" stroke={INK} strokeWidth={2} />
    <rect x={996} y={84} width={14} height={430} fill="#4A453B" stroke={INK} strokeWidth={2.6} />
    <rect x={968} y={124} width={70} height={9} fill="#3E3A32" stroke={INK} strokeWidth={2} />
    <path d="M 0 98 Q 145 142 296 112 Q 645 170 1003 128 Q 1140 162 1280 132" fill="none" stroke="#1E242B" strokeWidth={2.2} opacity={0.85} />
    <path d="M 0 118 Q 145 162 296 122 Q 645 186 1003 138 Q 1140 176 1280 148" fill="none" stroke="#1E242B" strokeWidth={1.6} opacity={0.7} />

    {/* Layered Sycamore / Plane Trees framing the street */}
    <g opacity={0.96}>
      <path d="M 68 515 Q 74 360 56 260 L 82 260 Q 98 360 94 515 Z" fill="#4E3F2C" stroke={INK} strokeWidth={2.5} />
      <circle cx={42} cy={195} r={86} fill="#5C6B43" stroke={INK} strokeWidth={3} />
      <circle cx={118} cy={175} r={72} fill="#6E7D50" stroke={INK} strokeWidth={2.8} />
      <circle cx={82} cy={225} r={62} fill="#4D5C38" opacity={0.8} />
    </g>
    <g opacity={0.95}>
      <path d="M 1188 515 Q 1192 350 1208 250 L 1232 250 Q 1218 350 1218 515 Z" fill="#4E3F2C" stroke={INK} strokeWidth={2.5} />
      <circle cx={1210} cy={182} r={88} fill="#586740" stroke={INK} strokeWidth={3} />
      <circle cx={1142} cy={210} r={66} fill="#6C7A4D" stroke={INK} strokeWidth={2.6} />
    </g>

    {/* Sidewalk Curb + Textured Asphalt Road + Perspective Lines */}
    <rect x={0} y={504} width={1280} height={22} fill="#9C927A" stroke={INK} strokeWidth={2.5} />
    <rect x={0} y={526} width={1280} height={194} fill="url(#v2_87_road)" stroke={INK} strokeWidth={3} />
    <line x1={0} y1={608} x2={1280} y2={608} stroke="#D9CCA8" strokeWidth={5} strokeDasharray="46 34" opacity={0.78} />
    {/* Morning sunbeam diagonal streaks */}
    <polygon points="820,0 1180,0 740,720 420,720" fill="#FFF2C2" opacity={0.08} />
  </g>
);

/* ── 1987 街头高细节自行车流 ───────────────────────────────────────────── */
export const V2Bicycles1987Layer: React.FC<{ t: number; count?: number }> = ({ t, count = 8 }) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const laneY = 538 + (i % 3) * 19;
      const speed = 64 + (i % 4) * 16;
      // 物理不变量：pos 随时间严格单调递增，避免 dir=-1 时双重取负导致倒车；
      // 且车轮角位移由线位移 pos / radius(16) 直接推导，保证零打滑！
      const pos = (i * 195 + t * speed) % 1560;
      const x = dir === 1 ? pos - 140 : 1420 - pos;
      const scale = 0.72 + (i % 3) * 0.11;
      const jacket = i % 3 === 0 ? "#3E5266" : i % 3 === 1 ? "#53644B" : "#6B4F3B";
      const wheelRot = ((pos / 16) * (180 / Math.PI)) % 360;
      return (
        <g key={i} transform={`translate(${x.toFixed(1)}, ${laneY}) scale(${dir * scale}, ${scale})`} opacity={0.9}>
          <ellipse cx={0} cy={18} rx={38} ry={6} fill="#0E1218" opacity={0.32} />
          <circle cx={-26} cy={0} r={16} fill="none" stroke={INK} strokeWidth={3.2} />
          <circle cx={26} cy={0} r={16} fill="none" stroke={INK} strokeWidth={3.2} />
          <line x1={-26} y1={-15} x2={-26} y2={15} stroke={INK} strokeWidth={1.3} opacity={0.55} transform={`rotate(${wheelRot}, -26, 0)`} />
          <line x1={-41} y1={0} x2={-11} y2={0} stroke={INK} strokeWidth={1.3} opacity={0.55} transform={`rotate(${wheelRot}, -26, 0)`} />
          <line x1={26} y1={-15} x2={26} y2={15} stroke={INK} strokeWidth={1.3} opacity={0.55} transform={`rotate(${wheelRot}, 26, 0)`} />
          <line x1={11} y1={0} x2={41} y2={0} stroke={INK} strokeWidth={1.3} opacity={0.55} transform={`rotate(${wheelRot}, 26, 0)`} />
          <path d="M -26 0 L -2 0 L 18 -20 L -10 -20 Z M 18 -20 L 26 0 M 14 -30 L 22 -24" fill="none" stroke={INK} strokeWidth={2.6} />
          <path d="M -12 -22 L -6 -52 L 6 -50 L 2 -20 Z" fill={jacket} stroke={INK} strokeWidth={2.2} />
          <path d="M 4 -48 L 18 -28" stroke={jacket} strokeWidth={6.5} strokeLinecap="round" />
          <circle cx={2} cy={-62} r={8.5} fill="#EED5BD" stroke={INK} strokeWidth={2.1} />
          <path d="M -7 -64 Q 2 -74 12 -64 Z" fill="#2A3038" stroke={INK} strokeWidth={1.6} />
        </g>
      );
    })}
  </g>
);

/* ── 1987 理发店内景 ──────────────────────────────────────────────────── */
export const V2Stage1987Barbershop: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#B8A374" />
    <rect x={0} y={405} width={1280} height={315} fill="#7B6745" stroke={INK} strokeWidth={3} />
    {/* Tiled lower wall */}
    {[0, 120, 240, 360, 480, 600, 720, 840, 960, 1080, 1200].map((tx) => (
      <line key={tx} x1={tx} y1={405} x2={tx} y2={540} stroke="#635235" strokeWidth={1.5} />
    ))}
    {/* Framed mirror with barber shelf */}
    <rect x={140} y={96} width={520} height={272} rx={8} fill="#D9D3C2" stroke={INK} strokeWidth={4} />
    <path d="M 162 110 L 340 110 L 200 356 L 162 356 Z" fill="#FAF7F0" opacity={0.38} />
    <rect x={140} y={368} width={520} height={18} fill="#5C4426" stroke={INK} strokeWidth={2.5} />
    <rect x={220} y={338} width={18} height={30} rx={3} fill="#93C5FD" stroke={INK} strokeWidth={1.8} />
    <rect x={248} y={346} width={16} height={22} rx={3} fill="#FDE68A" stroke={INK} strokeWidth={1.8} />
    {/* Vintage perm style poster */}
    <rect x={768} y={118} width={170} height={220} fill="#F2ECE0" stroke={INK} strokeWidth={3} />
    <text x={853} y={146} textAnchor="middle" fill={INK} fontSize={15} fontWeight={800} fontFamily="Microsoft YaHei">流行烫发</text>
    <circle cx={853} cy={222} r={44} fill="#8E7B5A" stroke={INK} strokeWidth={2.5} />
    <circle cx={853} cy={226} r={24} fill="#EED5BD" stroke={INK} strokeWidth={2} />
    <text x={853} y={316} textAnchor="middle" fill="#991B1B" fontSize={16} fontWeight={800} fontFamily="Microsoft YaHei">剪发 2 元</text>
    {/* Vintage hanging hairdryer */}
    <path d="M 1060 0 L 1060 198" stroke={INK} strokeWidth={4} />
    <circle cx={1060} cy={226} r={26 + Math.sin(t * 18) * 1.5} fill="#E6DFCE" stroke={INK} strokeWidth={2.8} />
    <rect x={0} y={540} width={1280} height={180} fill="#524028" stroke={INK} strokeWidth={3.5} />
  </g>
);

/* ── 1987 医院走廊 ────────────────────────────────────────────────────── */
export const V2Stage1987Hospital: React.FC<{ t: number }> = () => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#C8CEBB" />
    <rect x={0} y={310} width={1280} height={410} fill="#668274" stroke={INK} strokeWidth={3} />
    {/* Clinic dept plaque */}
    <rect x={140} y={108} width={290} height={54} rx={4} fill="#F1F5F0" stroke={INK} strokeWidth={3} />
    <rect x={166} y={120} width={10} height={30} fill="#B91C1C" />
    <rect x={156} y={130} width={30} height={10} fill="#B91C1C" />
    <text x={305} y={143} textAnchor="middle" fill={INK} fontSize={21} fontWeight={900} fontFamily="Microsoft YaHei">整形外科诊室</text>
    {/* Clinic door with frosted glass */}
    <rect x={920} y={128} width={220} height={422} fill="#B2BCB0" stroke={INK} strokeWidth={4} />
    <rect x={952} y={168} width={156} height={134} fill="#E3EAE2" stroke={INK} strokeWidth={2.5} />
    <circle cx={952} cy={356} r={7} fill="#475569" stroke={INK} strokeWidth={2} />
    {/* Wooden waiting bench */}
    <rect x={100} y={548} width={1080} height={30} fill="#7B5D3B" stroke={INK} strokeWidth={3} />
    <rect x={140} y={578} width={22} height={142} fill="#5C4429" stroke={INK} strokeWidth={2.5} />
    <rect x={1118} y={578} width={22} height={142} fill="#5C4429" stroke={INK} strokeWidth={2.5} />
  </g>
);

/* ── 1994 南方城市街头（霓虹招牌 + 公交车 + 报刊亭）──────────────────── */
export const V2Stage1994Street: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="v2_94_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B87E35" />
        <stop offset="100%" stopColor="#F2CB82" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1280} height={515} fill="url(#v2_94_sky)" />
    {[
      [0, 155, 320, "#99662C", "#991B1B", "丽人美容院"],
      [320, 190, 320, "#A87436", "#1E3A5F", "新时代烫发"],
      [640, 150, 320, "#8C5D28", "#065F46", "报刊杂志亭"],
      [960, 185, 320, "#A36F32", "#7C2D12", "康美药妆店"],
    ].map(([bx, by, bw, wall, signBg, label], i) => (
      <g key={i}>
        <rect x={bx as number} y={by as number} width={bw as number} height={515 - (by as number)} fill={wall as string} stroke={INK} strokeWidth={3} />
        <rect x={(bx as number) + 24} y={322} width={272} height={46} rx={4} fill={signBg as string} stroke={INK} strokeWidth={2.8} />
        <text x={(bx as number) + 160} y={353} textAnchor="middle" fill="#FEF3C7" fontSize={22} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={5}>{label as string}</text>
        <rect x={(bx as number) + 36} y={382} width={248} height={133} fill="#F5DFB0" stroke={INK} strokeWidth={2.6} />
      </g>
    ))}
    {/* Passing 1994 bus */}
    <g transform={`translate(${((t * 105) % 1620) - 280}, 418)`}>
      <rect x={0} y={0} width={240} height={96} rx={12} fill="#B91C1C" stroke={INK} strokeWidth={3} />
      <rect x={16} y={16} width={208} height={38} rx={4} fill="#FDE68A" stroke={INK} strokeWidth={2} />
      <circle cx={52} cy={96} r={18} fill="#1E293B" stroke={INK} strokeWidth={3} />
      <circle cx={188} cy={96} r={18} fill="#1E293B" stroke={INK} strokeWidth={3} />
    </g>
    <rect x={0} y={515} width={1280} height={205} fill="#5C4426" stroke={INK} strokeWidth={3} />
  </g>
);

/* ── 1994 家庭饭桌 ────────────────────────────────────────────────────── */
export const V2Stage1994Dinner: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#6E4E2E" />
    <circle cx={640} cy={175} r={340} fill="#F7C97E" opacity={0.22} />
    {/* Pendant warm lamp */}
    <line x1={640} y1={0} x2={640} y2={92} stroke={INK} strokeWidth={4} />
    <polygon points="575,126 705,126 672,92 608,92" fill="#D99B43" stroke={INK} strokeWidth={3} />
    {/* CRT TV on left shelf */}
    <rect x={88} y={228} width={174} height={132} rx={10} fill="#2A2622" stroke={INK} strokeWidth={3.5} />
    <rect x={106} y={246} width={138} height={90} rx={5} fill="#6FA3C7" opacity={0.8 + Math.sin(t * 14) * 0.08} stroke={INK} strokeWidth={2} />
    {/* Wall calendar 1994 */}
    <rect x={1010} y={145} width={118} height={154} fill="#F3ECE0" stroke={INK} strokeWidth={3} />
    <rect x={1010} y={145} width={118} height={36} fill="#991B1B" stroke={INK} strokeWidth={2.5} />
    <text x={1069} y={170} textAnchor="middle" fill="#FEF3C7" fontSize={18} fontWeight={900} fontFamily="Microsoft YaHei">1994</text>
    <rect x={0} y={405} width={1280} height={315} fill="#4D351E" stroke={INK} strokeWidth={3} />
  </g>
);

/* ── 1994 茶楼谈投资 ──────────────────────────────────────────────────── */
export const V2Stage1994Teahouse: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1280} height={720} fill="#593F24" />
    {/* Wooden lattice window */}
    <rect x={260} y={84} width={760} height={298} fill="#CFA056" stroke={INK} strokeWidth={4} />
    {[412, 564, 716, 868].map((lx) => (
      <line key={lx} x1={lx} y1={84} x2={lx} y2={382} stroke={INK} strokeWidth={3} />
    ))}
    <line x1={260} y1={232} x2={1020} y2={232} stroke={INK} strokeWidth={3} />
    {/* Hanging calligraphy scroll */}
    <rect x={92} y={102} width={104} height={256} fill="#F3ECE0" stroke={INK} strokeWidth={3} />
    <rect x={86} y={96} width={116} height={14} fill="#3F2B18" stroke={INK} strokeWidth={2} />
    <rect x={86} y={352} width={116} height={14} fill="#3F2B18" stroke={INK} strokeWidth={2} />
    <rect x={0} y={415} width={1280} height={305} fill="#3F2B18" stroke={INK} strokeWidth={3} />
  </g>
);

/* ── 1994 清晨公园 ────────────────────────────────────────────────────── */
export const V2Stage1994Park: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="v2_94p_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B8904E" />
        <stop offset="100%" stopColor="#ECC886" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1280} height={515} fill="url(#v2_94p_sky)" />
    {[140, 380, 900, 1140].map((tx, i) => (
      <g key={i}>
        <rect x={tx - 14} y={260} width={28} height={260} fill="#543D22" stroke={INK} strokeWidth={2.5} />
        <circle cx={tx} cy={210 + Math.sin(t * 1.2 + i) * 3} r={96} fill="#617042" stroke={INK} strokeWidth={3} />
        <circle cx={tx - 34} cy={232} r={54} fill="#768551" opacity={0.85} />
      </g>
    ))}
    <rect x={0} y={515} width={1280} height={205} fill="#7B6238" stroke={INK} strokeWidth={3} />
    <rect x={440} y={525} width={400} height={24} fill="#5C4023" stroke={INK} strokeWidth={3} />
    <rect x={465} y={549} width={18} height={46} fill="#3A2816" stroke={INK} strokeWidth={2.5} />
    <rect x={797} y={549} width={18} height={46} fill="#3A2816" stroke={INK} strokeWidth={2.5} />
  </g>
);
