import React from "react";

export type PropIdV2 =
  | "three_blood_drops"
  | "magic_mirror_spirit"
  | "velvet_boar_casket"
  | "silk_laces"
  | "poisoned_comb"
  | "half_red_apple"
  | "gold_glass_coffin"
  | "red_hot_iron_shoes";

export const HeroPropV2: React.FC<{ id: PropIdV2; p: number }> = ({ id, p }) => {
  const glow = 0.72 + 0.28 * Math.sin(p * Math.PI * 2);

  if (id === "three_blood_drops") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#b8ddf7" />
        <path d="M0,115 Q80,102 160,110 T320,108 L320,145 L0,145 Z" fill="#ffffff" />
        <rect x={0} y={140} width={320} height={40} fill="#362a3b" />
        {[105, 160, 215].map((x, i) => (
          <g key={x}>
            <ellipse cx={x} cy={124} rx={16 + i * 2} ry={6} fill="#e02440" />
            <path d={`M${x},36 Q${x + 8},54 ${x},64 Q${x - 8},54 ${x},36 Z`} fill="#f02e4c" transform={`translate(0, ${(p * 42 + i * 10) % 52})`} />
          </g>
        ))}
      </svg>
    );
  }

  if (id === "magic_mirror_spirit") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#efe4fa" />
        <ellipse cx={160} cy={90} rx={44} ry={68} fill="#7ce0ff" stroke="#e6b64c" strokeWidth={6} />
        <path d="M140,70 Q160,46 180,74 Q165,98 145,110 Q168,120 176,138" fill="none" stroke="#ffffff" strokeWidth={3} opacity={glow} />
      </svg>
    );
  }

  if (id === "velvet_boar_casket") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#f5e6e8" />
        <rect x={88} y={76} width={144} height={58} rx={6} fill="#6b4238" stroke="#2b2338" strokeWidth={2.5} />
        <rect x={146} y={76} width={28} height={58} fill="#c92442" />
        <polygon points="88,76 232,76 220,52 100,52" fill="#825347" stroke="#2b2338" strokeWidth={2.2} transform="rotate(-7 88 76)" />
      </svg>
    );
  }

  if (id === "silk_laces") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#fdf2f8" />
        <path d="M24,132 C88,36 152,150 220,52 C256,12 288,76 300,118" fill="none" stroke="#f04673" strokeWidth={11} strokeLinecap="round" />
        <path d="M20,104 C92,156 168,26 244,116 C272,146 292,98 304,64" fill="none" stroke="#38b6eb" strokeWidth={9} strokeLinecap="round" />
        <path d="M32,68 C108,96 178,136 278,42" fill="none" stroke="#f0be4a" strokeWidth={5} strokeDasharray="8,5" />
      </svg>
    );
  }

  if (id === "poisoned_comb") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#e8f7f0" />
        <g transform="translate(160, 88) rotate(-14)">
          <path d="M-86,-22 Q0,-56 86,-22 L76,2 L-76,2 Z" fill="#462d59" stroke="#e6b64c" strokeWidth={3} />
          <circle cx={0} cy={-24} r={8} fill="#38d97c" />
          {Array.from({ length: 13 }, (_, i) => (
            <rect key={i} x={-66 + i * 10.5} y={2} width={4.2} height={46} rx={2} fill="#462d59" />
          ))}
        </g>
      </svg>
    );
  }

  if (id === "half_red_apple") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#fff7e8" />
        <path d="M160,46 C126,38 98,64 102,102 C106,138 134,154 160,148 Z" fill="#fffdf5" stroke="#c9bfa7" strokeWidth={2.5} />
        <path d="M160,46 C194,38 222,64 218,102 C214,138 186,154 160,148 Z" fill="#e62242" stroke="#9e142b" strokeWidth={2.5} />
        <path d="M160,46 Q162,24 172,18" fill="none" stroke="#8a5a3c" strokeWidth={4} strokeLinecap="round" />
        <path d="M164,34 Q188,20 198,34 Q182,44 164,34 Z" fill="#4ec96f" />
      </svg>
    );
  }

  if (id === "gold_glass_coffin") {
    return (
      <svg viewBox="0 0 320 180" width="100%" height="100%">
        <rect width="320" height="180" fill="#edf4ff" />
        <polygon points="48,128 72,72 248,72 272,128" fill="#bceeff" fillOpacity={0.62} stroke="#58a8d4" strokeWidth={2.5} />
        <rect x={40} y={128} width={240} height={14} rx={3} fill="#f0c35b" />
        <text x={160} y={108} textAnchor="middle" fill="#a87919" fontSize={14} fontWeight={700} letterSpacing={3} fontFamily="Georgia, serif">
          SNOW WHITE
        </text>
      </svg>
    );
  }

  // red_hot_iron_shoes: Warm storybook metallic slippers with gentle ember sheen
  return (
    <svg viewBox="0 0 320 180" width="100%" height="100%">
      <rect width="320" height="180" fill="#fceee8" />
      {[106, 204].map((cx, i) => (
        <g key={cx} transform={`translate(${cx}, ${112 - i * 8})`}>
          <path d="M-38,-22 Q-26,8 8,8 Q34,8 44,-6 Q36,20 -8,20 L-36,20 L-42,-16 Z" fill="#6b3438" stroke="#f05a28" strokeWidth={3} />
          <path d="M-24,10 Q8,14 34,2" fill="none" stroke="#ffd166" strokeWidth={2.5} opacity={glow} />
        </g>
      ))}
    </svg>
  );
};
