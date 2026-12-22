import React from "react";

export type RoleV2 =
  | "mother_queen"
  | "wicked_queen"
  | "peddler_queen"
  | "snow_white"
  | "huntsman"
  | "dwarf"
  | "prince";

export type PoseV2 = "idle" | "grace" | "command" | "offer" | "lantern" | "hero";

interface PuppetV2Props {
  role: RoleV2;
  pose?: PoseV2;
  t: number;
  x: number;
  y: number;
  facingRight?: boolean;
  scale?: number;
  rimColor?: string;
}

/** Warm Storybook Paper-Cut Arm with gentle porcelain skin & colored sleeve */
const StorybookArm: React.FC<{
  x: number;
  y: number;
  shA: number;
  elA: number;
  sleeveColor: string;
  skinColor?: string;
  outline: string;
  back?: boolean;
  puffColor?: string;
  children?: React.ReactNode;
}> = ({ x, y, shA, elA, sleeveColor, skinColor = "#ffe6d5", outline, back = false, puffColor, children }) => (
  <g transform={`translate(${x},${y}) rotate(${shA.toFixed(1)})`} opacity={back ? 0.88 : 1}>
    {puffColor && (
      <ellipse cx={0} cy={8} rx={11.5} ry={13} fill={puffColor} stroke={outline} strokeWidth={1.3} />
    )}
    <path
      d="M-5.5,0 Q-6.5,20 -4,39 L4,39 Q6.2,20 5.2,0 Z"
      fill={sleeveColor}
      stroke={outline}
      strokeWidth={1.2}
    />
    <g transform={`translate(0,37) rotate(${elA.toFixed(1)})`}>
      <path
        d="M-3.6,0 Q-4.2,18 -2.4,35 L2.6,35 Q4.2,18 3.4,0 Z"
        fill={skinColor}
        stroke={outline}
        strokeWidth={1.1}
      />
      <path
        d="M-2.5,34 Q-4.5,42 -1,46 Q2,48 5.5,44 Q7,40 3,34 Z"
        fill={skinColor}
        stroke={outline}
        strokeWidth={1}
      />
      {children}
    </g>
  </g>
);

export const PuppetV2: React.FC<PuppetV2Props> = ({
  role,
  pose = "idle",
  t,
  x,
  y,
  facingRight = true,
  scale = 1,
}) => {
  const dir = facingRight ? 1 : -1;
  const s = Math.sin(t * 2.4);
  const breath = Math.sin(t * 1.9) * 1.8;
  const capeSway = Math.sin(t * 2.1 - 0.6) * 8;

  const roleScale =
    role === "dwarf"
      ? 0.74
      : role === "snow_white"
      ? 0.9
      : role === "peddler_queen"
      ? 0.96
      : role === "wicked_queen" || role === "prince"
      ? 1.05
      : 1.02;
  const sc = scale * roleScale;

  let torsoA = role === "peddler_queen" ? 16 : 0;
  let headA = role === "peddler_queen" ? -8 + s * 2 : s * 2.6;
  let rShA = -24 + s * 5;
  let rElA = -38 + s * 4;
  let lShA = 16 - s * 4;
  let lElA = -26;

  if (pose === "command") {
    torsoA = -4;
    rShA = -84 + s * 7;
    rElA = -18;
    lShA = 20;
    lElA = -34;
  } else if (pose === "grace") {
    torsoA = 3;
    rShA = -42 + s * 6;
    rElA = -54;
    lShA = -16;
    lElA = -46;
  } else if (pose === "offer") {
    torsoA = role === "peddler_queen" ? 20 : 10;
    rShA = -66 + s * 5;
    rElA = -24;
    lShA = 12;
    lElA = -44;
  } else if (pose === "lantern") {
    torsoA = 4;
    rShA = -60 + s * 4;
    rElA = -32;
    lShA = 18;
    lElA = -28;
  } else if (pose === "hero") {
    torsoA = -3;
    rShA = -36 + s * 5;
    rElA = -42;
    lShA = 24;
    lElA = -34;
  }

  // Warm Storybook Ink Outline (soft deep espresso/navy instead of harsh pure black!)
  const ink = "#2b2338";
  const skin = role === "snow_white" ? "#fff2eb" : role === "peddler_queen" ? "#edd2be" : "#ffe6d5";

  const sleeveMap: Record<RoleV2, string> = {
    mother_queen: "#7eb6e6",
    wicked_queen: "#4d2769",
    peddler_queen: "#7a5360",
    snow_white: "#3b6eb8",
    huntsman: "#3e7d5e",
    dwarf: "#c95b3c",
    prince: "#2f64ad",
  };

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${(y + breath).toFixed(1)}) scale(${(dir * sc).toFixed(3)}, ${sc.toFixed(3)})`}
    >
      {/* Soft Warm Ground Shadow */}
      <ellipse cx={0} cy={3} rx={42} ry={7} fill="#8c7a6b" opacity={0.28} />

      {/* Legs for Tunic/Skirt Characters */}
      {(role === "snow_white" || role === "huntsman" || role === "dwarf" || role === "prince") && (
        <g>
          <path
            d={
              role === "dwarf"
                ? "M-16,-62 Q-18,-30 -14,-4 L-22,2 L-2,2 L-4,-62 Z"
                : "M-12,-96 Q-14,-48 -10,-6 L-16,2 L2,2 Q0,-46 2,-96 Z"
            }
            fill={role === "snow_white" ? "#f7e8dc" : role === "prince" ? "#3b4c6e" : "#5c4233"}
            stroke={ink}
            strokeWidth={1.3}
          />
          <path
            d={
              role === "dwarf"
                ? "M4,-62 Q6,-30 12,-4 L24,2 L2,2 L0,-62 Z"
                : "M2,-96 Q4,-48 10,-6 L22,2 L2,2 Q-2,-46 -2,-96 Z"
            }
            fill={role === "snow_white" ? "#fff2eb" : role === "prince" ? "#4b5f87" : "#705240"}
            stroke={ink}
            strokeWidth={1.3}
          />
        </g>
      )}

      <g transform={`rotate(${torsoA.toFixed(1)} 0 -96)`}>
        {/* 1. MOTHER QUEEN — Sky-Blue & Ivory Lace Storybook Gown */}
        {role === "mother_queen" && (
          <g>
            <path
              d={`M-14,-166 Q${(-54 - capeSway).toFixed(1)},-84 ${(-84 - capeSway * 1.2).toFixed(1)},0 L-16,0 Q-14,-82 -4,-164 Z`}
              fill="#a8d4f7"
              stroke={ink}
              strokeWidth={1.3}
            />
            <path
              d="M-15,-166 Q0,-172 15,-166 Q12,-130 10,-108 Q36,-56 54,0 Q26,-8 0,0 Q-26,-8 -52,0 Q-34,-56 -11,-108 Q-12,-130 -15,-166 Z"
              fill="#5d9bd4"
              stroke={ink}
              strokeWidth={1.5}
            />
            <path d="M-10,-108 Q18,-54 24,0 L-24,0 Q-18,-54 -10,-108 Z" fill="#fff8eb" opacity={0.92} />
            <path d="M-11,-110 Q0,-104 11,-110" fill="none" stroke="#f0bd54" strokeWidth={3} />
          </g>
        )}

        {/* 2. WICKED QUEEN — Regal Plum, Burgundy & Gold Trim (Dramatic Contrast, NOT Spooky) */}
        {role === "wicked_queen" && (
          <g>
            <path
              d={`M-12,-174 Q${(-64 - capeSway).toFixed(1)},-92 ${(-106 - capeSway * 1.4).toFixed(1)},2 L-22,2 Q-20,-86 -4,-170 Z`}
              fill="#7c285e"
              stroke={ink}
              strokeWidth={1.5}
            />
            <path
              d="M-26,-192 Q-12,-178 -8,-164 L10,-164 Q2,-180 -14,-202 Z"
              fill="#fff7eb"
              stroke="#e5b34c"
              strokeWidth={1.6}
            />
            <path
              d="M-15,-168 Q0,-174 15,-168 Q11,-132 10,-108 Q26,-52 54,2 Q20,-6 -6,2 Q-30,-4 -54,2 Q-24,-54 -11,-108 Q-12,-132 -15,-168 Z"
              fill="#462263"
              stroke={ink}
              strokeWidth={1.5}
            />
            <polygon points="0,-152 6,-136 0,-120 -6,-136" fill="#e63956" stroke="#f4c96b" strokeWidth={1.2} />
          </g>
        )}

        {/* 3. PEDDLER QUEEN — Warm Burgundy & Taupe Storybook Shawl */}
        {role === "peddler_queen" && (
          <g>
            <path
              d={`M-20,-156 Q${(-54 - capeSway * 0.6).toFixed(1)},-84 ${(-66 - capeSway).toFixed(1)},-4 L-12,-4 Z`}
              fill="#a83c54"
              stroke={ink}
              strokeWidth={1.4}
            />
            <path
              d="M-24,-160 Q2,-166 18,-154 Q26,-88 44,0 L-46,0 Q-38,-82 -24,-160 Z"
              fill="#634552"
              stroke={ink}
              strokeWidth={1.5}
            />
          </g>
        )}

        {/* 4. SNOW WHITE — Iconic Storybook Royal Blue Bodice, Sunny Butter-Yellow Skirt & Ruby Bow! */}
        {role === "snow_white" && (
          <g>
            {/* Sunny Golden-Yellow Bell Skirt */}
            <path
              d="M-11,-106 Q36,-62 48,-24 Q34,-16 22,-24 Q11,-16 0,-24 Q-11,-16 -22,-24 Q-34,-16 -46,-24 Q-34,-62 -11,-106 Z"
              fill="#f7d263"
              stroke={ink}
              strokeWidth={1.5}
            />
            {/* Royal Blue Bodice & White Collar */}
            <path d="M-13,-156 Q0,-162 13,-156 L10,-106 L-10,-106 Z" fill="#3266b3" stroke={ink} strokeWidth={1.4} />
            <path d="M-14,-158 Q0,-148 14,-158" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
            <path d="M-11,-107 Q0,-101 11,-107" fill="none" stroke="#e63956" strokeWidth={3} />
          </g>
        )}

        {/* 5. HUNTSMAN — Warm Forest-Green Tunic, Tan Leather Belt & Cloak */}
        {role === "huntsman" && (
          <g>
            <path d="M-18,-188 Q-54,-128 -24,-62" fill="none" stroke="#9e6b3b" strokeWidth={3.2} />
            <path
              d={`M-14,-166 Q${(-52 - capeSway).toFixed(1)},-104 ${(-68 - capeSway * 1.2).toFixed(1)},-24 L-14,-54 Z`}
              fill="#2e6b53"
              stroke={ink}
              strokeWidth={1.4}
            />
            <path d="M-18,-168 L18,-168 L14,-84 Q0,-78 -16,-84 Z" fill="#468c6a" stroke={ink} strokeWidth={1.5} />
            <line x1={-16} y1={-104} x2={16} y2={-104} stroke="#8c5832" strokeWidth={5} />
            <rect x={-4} y={-108} width={8} height={8} rx={1.5} fill="#f4c96b" />
          </g>
        )}

        {/* 6. DWARF — Warm Terracotta Tunic, Forest Cap & Glowing Gold Lantern */}
        {role === "dwarf" && (
          <g>
            <line x1={-28} y1={-156} x2={26} y2={-78} stroke="#8f633e" strokeWidth={4} />
            <path d="M-42,-142 Q-28,-166 -12,-158" fill="none" stroke="#7d90a8" strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={0} cy={-112} rx={29} ry={46} fill="#c95b3c" stroke={ink} strokeWidth={1.6} />
            <path d="M-27,-106 Q0,-98 27,-106" fill="none" stroke="#4a3123" strokeWidth={6} />
            <rect x={-5} y={-110} width={10} height={10} rx={2} fill="#f4c96b" />
          </g>
        )}

        {/* 7. PRINCE — Bright Royal Sapphire Cape, Ivory Tunic & Gold Epaulettes */}
        {role === "prince" && (
          <g>
            <path
              d={`M-12,-170 Q${(-56 - capeSway).toFixed(1)},-104 ${(-80 - capeSway * 1.3).toFixed(1)},-14 L-16,-58 Z`}
              fill="#d63c4f"
              stroke={ink}
              strokeWidth={1.4}
            />
            <path d="M-17,-170 L17,-170 L14,-86 Q0,-80 -14,-86 Z" fill="#2f64ad" stroke={ink} strokeWidth={1.5} />
            <ellipse cx={8} cy={-166} rx={10} ry={5} fill="#f4c96b" stroke={ink} strokeWidth={1} />
            <line x1={-8} y1={-98} x2={-52} y2={-44} stroke="#f4c96b" strokeWidth={3.5} strokeLinecap="round" />
          </g>
        )}

        <StorybookArm
          x={-5}
          y={role === "dwarf" ? -136 : -154}
          shA={lShA}
          elA={lElA}
          sleeveColor={sleeveMap[role]}
          skinColor={skin}
          outline={ink}
          back
          puffColor={role === "snow_white" ? "#e63956" : undefined}
        />

        <StorybookArm
          x={6}
          y={role === "dwarf" ? -136 : -154}
          shA={rShA}
          elA={rElA}
          sleeveColor={sleeveMap[role]}
          skinColor={skin}
          outline={ink}
          puffColor={role === "snow_white" ? "#e63956" : undefined}
        >
          {role === "peddler_queen" && (
            <g transform="translate(8, 42) rotate(35)">
              <path d="M-16,0 Q0,-22 16,0" fill="none" stroke="#8f5d32" strokeWidth={2.5} />
              <path d="M-18,0 L18,0 L13,20 L-13,20 Z" fill="#c9935b" stroke={ink} strokeWidth={1.4} />
              <circle cx={4} cy={-2} r={6.5} fill="#e62b45" />
            </g>
          )}
          {role === "dwarf" && (
            <g transform="translate(4, 46) rotate(42)">
              <circle cx={0} cy={14} r={22} fill="#ffe07d" opacity={0.42} />
              <rect x={-8} y={4} width={16} height={20} rx={3} fill="#fff5bf" stroke={ink} strokeWidth={1.8} />
              <polygon points="-10,4 10,4 0,-4" fill="#6b4b32" stroke={ink} strokeWidth={1.2} />
            </g>
          )}
        </StorybookArm>

        {/* Charming Storybook Profile Head (Warm Porcelain Skin, Rosy Cheek, Crisp Hair!) */}
        <g transform={`translate(2,${role === "dwarf" ? -156 : -174}) rotate(${headA.toFixed(1)})`}>
          {/* Warm Porcelain Face */}
          <path
            d={
              role === "peddler_queen"
                ? "M-13,-2 Q-16,-24 0,-29 Q14,-28 16,-16 L22,-9 L15,-6 L17,-1 L13,4 Q10,11 2,10 L-10,8 Z"
                : "M-12,-2 Q-16,-25 0,-30 Q14,-29 15,-16 L18,-10 L15,-7 L16,-2 L13,2 Q11,9 3,10 L-9,8 Z"
            }
            fill={skin}
            stroke={ink}
            strokeWidth={1.4}
          />
          {/* Gentle Storybook Eye & Rosy Cheek */}
          <circle cx={10} cy={-14} r={2.3} fill={ink} />
          <circle cx={10.8} cy={-14.8} r={0.8} fill="#ffffff" />
          {(role === "snow_white" || role === "mother_queen" || role === "dwarf") && (
            <ellipse cx={8} cy={-7} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.48} />
          )}

          {role === "mother_queen" && (
            <g>
              <path d="M-15,-18 Q-12,-34 6,-31 Q14,-28 15,-20 Q4,-24 -8,-14 Z" fill="#6e4736" stroke={ink} strokeWidth={1.2} />
              <path
                d={`M-14,-24 Q${(-44 - s * 4).toFixed(1)},8 ${(-56 - s * 6).toFixed(1)},64 Q-26,50 -14,12 Z`}
                fill="#dff0ff"
                opacity={0.72}
                stroke={ink}
                strokeWidth={1}
              />
              <path d="M-11,-27 Q2,-37 13,-26" fill="none" stroke="#f0bd54" strokeWidth={2.6} />
            </g>
          )}

          {role === "wicked_queen" && (
            <g>
              <path d="M-15,-16 Q-12,-32 8,-30 Q14,-27 15,-19 Q4,-23 -10,-12 Z" fill="#241630" stroke={ink} strokeWidth={1.2} />
              <circle cx={-13} cy={-22} r={8.5} fill="#241630" stroke={ink} strokeWidth={1.2} />
              <polygon points="-14,-27 -17,-54 -6,-36 2,-60 10,-36 19,-50 14,-27" fill="#f4c96b" stroke={ink} strokeWidth={1.5} />
              <circle cx={2} cy={-44} r={3.5} fill="#c4274c" />
            </g>
          )}

          {role === "peddler_queen" && (
            <path
              d="M-20,-26 Q-4,-42 18,-26 Q22,-18 14,-16 Q4,-28 -10,-16 Q-24,-4 -24,14 Q-28,-8 -20,-26 Z"
              fill="#7a3248"
              stroke={ink}
              strokeWidth={1.4}
            />
          )}

          {role === "snow_white" && (
            <g>
              {/* Ebony-Black Classic Bob Hair */}
              <path d="M-16,-15 Q-25,0 -14,12 Q-4,15 -3,2 Q-2,-14 14,-22 Q4,-34 -12,-28 Z" fill="#1d1826" stroke={ink} strokeWidth={1.2} />
              {/* Bright Ruby Ribbon Bow */}
              <path d="M-5,-29 L-18,-45 L-2,-36 L10,-46 L5,-29 Z" fill="#e63956" stroke={ink} strokeWidth={1.2} />
            </g>
          )}

          {role === "huntsman" && (
            <g>
              <path d="M-14,-16 Q-10,-30 12,-24 L-12,-6 Z" fill="#593a28" />
              <path d="M-26,-22 Q2,-26 26,-20 L16,-30 Q2,-44 -18,-34 Z" fill="#2e6b53" stroke={ink} strokeWidth={1.4} />
              <path d="M-10,-34 Q-28,-54 -34,-42 Q-20,-34 -12,-30 Z" fill="#f4c96b" stroke={ink} strokeWidth={1} />
            </g>
          )}

          {role === "dwarf" && (
            <g>
              {/* Fluffy Snow-White Storybook Beard */}
              <path d="M16,-3 Q28,12 14,34 Q4,26 0,32 Q-6,20 -4,6 Z" fill="#fffaf0" stroke={ink} strokeWidth={1.3} />
              {/* Cheerful Emerald Dwarf Cap */}
              <path d="M-17,-22 Q-14,-60 12,-52 Q-2,-38 15,-24 Z" fill="#3fa364" stroke={ink} strokeWidth={1.5} />
              <circle cx={12} cy={-52} r={4.5} fill="#f4c96b" />
            </g>
          )}

          {role === "prince" && (
            <g>
              <path d="M-16,-14 Q-14,-34 8,-30 Q15,-26 15,-18 Q4,-23 -8,-10 Z" fill="#4f3322" stroke={ink} strokeWidth={1.2} />
              <path d="M-15,-24 L15,-25 L12,-33 L-13,-32 Z" fill="#f4c96b" stroke={ink} strokeWidth={1.1} />
              <path d="M-10,-32 Q-28,-52 -36,-36 Q-20,-30 -12,-28 Z" fill="#ffffff" stroke={ink} strokeWidth={1} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
