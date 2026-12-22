import React from "react";

export type StageIdV2 =
  | "ebony_window"
  | "mirror_hall"
  | "deep_forest"
  | "dwarf_cottage"
  | "mountain_sanctuary"
  | "royal_wedding_hall";

export const StageV2: React.FC<{ id: StageIdV2; t: number }> = ({ id, t }) => {
  const shimmer = Math.sin(t * 2.2) * 0.5 + 0.5;

  if (id === "ebony_window") {
    // Bright Crisp Winter Morning Snow + Warm Cream Interior + Carved Ebony Frame
    return (
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="v2_ew" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6faee0" />
            <stop offset="55%" stopColor="#bde0fa" />
            <stop offset="100%" stopColor="#fffaf2" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#v2_ew)" />
        {/* Sunlit Snow Pines & Castle Spires */}
        <path d="M0,510 L170,415 L340,475 L540,365 L730,455 L930,360 L1130,455 L1280,410 L1280,720 L0,720 Z" fill="#89b5db" opacity={0.72} />
        {Array.from({ length: 24 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 117 + t * 24) % 1280}
            cy={(i * 83 + t * 38) % 520}
            r={2.5 + (i % 3)}
            fill="#ffffff"
            opacity={0.75}
          />
        ))}
        {/* Warm Cream Palace Chamber framing the Carved Ebony Window */}
        <path d="M0,0 L1280,0 L1280,720 L0,720 Z M390,90 Q640,12 890,90 L890,510 L390,510 Z" fill="#f2e4cf" fillRule="evenodd" />
        <path d="M390,90 Q640,12 890,90 L890,510 L390,510 Z" fill="none" stroke="#2c222e" strokeWidth={20} />
        <line x1={640} y1={52} x2={640} y2={510} stroke="#2c222e" strokeWidth={11} />
        <line x1={390} y1={275} x2={890} y2={275} stroke="#2c222e" strokeWidth={11} />
        {/* Soft Curtains */}
        <path d="M0,0 L240,0 Q165,280 90,540 L0,580 Z" fill="#c96b7c" opacity={0.85} />
        <path d="M1280,0 L1040,0 Q1115,280 1190,540 L1280,580 Z" fill="#c96b7c" opacity={0.85} />
        {/* White Snow on Ebony Sill + Three Ruby Drops */}
        <path d="M382,506 Q500,478 640,492 Q780,474 898,506 L898,522 L382,522 Z" fill="#ffffff" />
        <circle cx={600} cy={504} r={5.5} fill="#e02440" />
        <circle cx={640} cy={506} r={6.5} fill="#e02440" />
        <circle cx={680} cy={504} r={5.5} fill="#e02440" />
      </svg>
    );
  }

  if (id === "mirror_hall") {
    // Rich Jewel-Toned Lavender & Royal Gold Palace (Dramatic yet Storybook-Bright!)
    return (
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="v2_mh" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3c266b" />
            <stop offset="50%" stopColor="#6c459c" />
            <stop offset="100%" stopColor="#ba759b" />
          </linearGradient>
          <radialGradient id="v2_mg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#7de2ff" />
            <stop offset="100%" stopColor="#2a72bd" />
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#v2_mh)" />
        <circle cx={640} cy={250} r={206} fill="#4b2f80" stroke="#f0c365" strokeWidth={8} />
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse
            key={i}
            cx={640}
            cy={138}
            rx={17}
            ry={62}
            fill={i % 4 === 0 ? "#c084fc" : i % 4 === 1 ? "#7dd3fc" : i % 4 === 2 ? "#fcd34d" : "#f9a8d4"}
            opacity={0.75}
            transform={`rotate(${i * 22.5} 640 250)`}
          />
        ))}
        <rect x={0} y={580} width={1280} height={140} fill="#4d3269" />
        <polygon points="500,580 780,580 960,720 320,720" fill="#b82c4e" />
        <g transform="translate(835, 365)">
          <ellipse cx={0} cy={0} rx={118} ry={186} fill="#8ce8ff" opacity={0.22 + 0.08 * shimmer} />
          <path d="M-86,-162 C-102,-60 -102,80 -80,176 L80,176 C102,80 102,-60 86,-162 Q0,-214 -86,-162 Z" fill="#f0c365" stroke="#36224a" strokeWidth={4} />
          <path d="M-68,-144 C-82,-52 -82,70 -64,158 L64,158 C82,70 82,-52 68,-144 Q0,-188 -68,-144 Z" fill="url(#v2_mg)" />
        </g>
      </svg>
    );
  }

  if (id === "deep_forest") {
    // Sunlit Enchanted Storybook Woodland (Fresh Mint, Emerald & Warm Golden Sunbeams!)
    return (
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="v2_df" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6dc4b8" />
            <stop offset="50%" stopColor="#a9e0be" />
            <stop offset="100%" stopColor="#f5f5c6" />
          </linearGradient>
          <linearGradient id="v2_ray" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stopColor="#fff9cc" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#fff9cc" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#v2_df)" />
        <polygon points="840,0 1040,0 620,680 350,680" fill="url(#v2_ray)" />
        <polygon points="460,0 620,0 260,680 60,680" fill="url(#v2_ray)" opacity={0.7} />
        <path d="M0,550 Q260,445 560,510 T1120,485 T1280,535 L1280,720 L0,720 Z" fill="#5da87a" />
        {/* Warm Storybook Trees */}
        {[120, 380, 910, 1160].map((tx, i) => (
          <g key={tx}>
            <rect x={tx - 20} y={240} width={40} height={360} fill="#7d533c" />
            <circle cx={tx} cy={195} r={115 + (i % 2) * 18} fill="#3e8f61" />
            <circle cx={tx - 55} cy={235} r={78} fill="#52ad76" />
            <circle cx={tx + 55} cy={225} r={82} fill="#469e6a" />
          </g>
        ))}
        <path d="M0,585 Q420,562 640,580 T1280,582 L1280,720 L0,720 Z" fill="#77bd68" />
        <polygon points="520,580 760,580 940,720 340,720" fill="#e8cfa0" />
      </svg>
    );
  }

  if (id === "dwarf_cottage") {
    // Sunny Honey-Gold Meadow & Red-Roofed Fairytale Cottage!
    return (
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="v2_dc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ebcf5" />
            <stop offset="52%" stopColor="#bfe6ff" />
            <stop offset="100%" stopColor="#fff4cf" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#v2_dc)" />
        {/* Seven Soft Pastel Mountains */}
        <path d="M0,555 L110,415 L230,490 L370,385 L510,475 L650,365 L790,468 L930,380 L1080,475 L1210,405 L1280,460 L1280,720 L0,720 Z" fill="#89a8d4" opacity={0.72} />
        <g transform="translate(640, 415)">
          <rect x={85} y={-162} width={38} height={95} fill="#c4745a" />
          <circle cx={106} cy={-186 + Math.sin(t * 1.8) * 8} r={18} fill="#ffffff" opacity={0.75} />
          <path d="M-220,-24 Q0,-200 0,-200 Q0,-200 220,-24 L188,-4 L-188,-4 Z" fill="#d95c48" stroke="#7d2f23" strokeWidth={3} />
          <rect x={-168} y={-10} width={336} height={186} fill="#fff4db" stroke="#b89872" strokeWidth={3} />
          <path d="M-32,176 L-32,74 Q0,38 32,74 L32,176 Z" fill="#9c603e" />
          <rect x={-128} y={44} width={58} height={58} rx={6} fill="#ffe899" stroke="#8a5638" strokeWidth={4} />
          <rect x={70} y={44} width={58} height={58} rx={6} fill="#ffe899" stroke="#8a5638" strokeWidth={4} />
        </g>
        <path d="M0,582 Q640,562 1280,582 L1280,720 L0,720 Z" fill="#7fc96d" />
      </svg>
    );
  }

  if (id === "mountain_sanctuary") {
    // Dreamy Pastel Dawn-Rose & Sky-Blue Floral Sanctuary!
    return (
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="v2_ms" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#89b8f5" />
            <stop offset="45%" stopColor="#f5c6d6" />
            <stop offset="100%" stopColor="#fff6d6" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#v2_ms)" />
        <path d="M160,600 Q160,112 640,92 Q1120,112 1120,600 L1076,600 Q1076,162 640,142 Q204,162 204,600 Z" fill="#4f9966" opacity={0.85} />
        <path d="M0,585 Q640,565 1280,585 L1280,720 L0,720 Z" fill="#8ad177" />
        <g transform="translate(640, 520)">
          <ellipse cx={0} cy={-35} rx={198} ry={64} fill="#ffffff" opacity={0.45} />
          <path d="M-168,66 L-152,0 L152,0 L168,66 Z" fill="#f7f3eb" stroke="#e6ba5c" strokeWidth={3} />
          <rect x={-176} y={-8} width={352} height={12} rx={4} fill="#f0c35b" />
          <polygon points="-148,-8 -124,-64 124,-64 148,-8" fill="#d4f5ff" fillOpacity={0.62} stroke="#ffffff" strokeWidth={3} />
        </g>
      </svg>
    );
  }

  // royal_wedding_hall: Sunlit Ivory, Rose-Gold & Sky-Blue Royal Ballroom!
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="v2_rw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff3d6" />
          <stop offset="55%" stopColor="#fce1c5" />
          <stop offset="100%" stopColor="#f5c5b8" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#v2_rw)" />
      {[290, 640, 990].map((cx) => (
        <path
          key={cx}
          d={`M${cx - 88},540 L${cx - 88},210 Q${cx},90 ${cx + 88},210 L${cx + 88},540 Z`}
          fill="#bce6ff"
          stroke="#e8ba58"
          strokeWidth={10}
        />
      ))}
      <rect x={0} y={580} width={1280} height={140} fill="#f0d9be" />
      <polygon points="480,580 800,580 1000,720 280,720" fill="#e04862" />
    </svg>
  );
};
