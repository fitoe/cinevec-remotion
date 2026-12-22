import React, { useId } from "react";
import { SilhouettePuppet, PuppetAction } from "./Puppets";
import { CinemaCameraState, planeTransform } from "../engine/CinemaCamera";

/** M01: Winter Palace Exterior in Heavy Snowfall */
export const WinterPalaceExterior: React.FC<{ zoom: number; panY: number }> = ({ zoom, panY }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <defs>
      <linearGradient id="wp_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#121e36" />
        <stop offset="52%" stopColor="#3b5a82" />
        <stop offset="88%" stopColor="#a7c7e3" />
        <stop offset="100%" stopColor="#e8f3fc" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#wp_sky)" />
    <g transform={`translate(640,360) scale(${zoom}) translate(-640,${-360 - panY})`}>
      <circle cx={960} cy={175} r={62} fill="#f2f9ff" opacity={0.65} />
      <path
        d="M-80,580 L110,430 L260,515 L440,360 L540,425 L640,185 L740,425 L860,350 L1030,490 L1220,415 L1380,560 L1380,760 L-80,760 Z"
        fill="#162238"
      />
      {/* Glowing Warm Chamber Window High in Central Tower */}
      <path d="M622,360 Q640,336 658,360 L658,412 L622,412 Z" fill="#ffe4a1" opacity={0.92} />
      <path d="M-80,620 Q340,560 640,595 T1360,605 L1360,760 L-80,760 Z" fill="#080b14" />
    </g>
  </svg>
);

/** M02/M04/M06/M10/M11: Ebony Window Royal Chamber */
export const EbonyWindowStage: React.FC<{
  t: number;
  zoom: number;
  focusX: number;
  focusY: number;
  action: PuppetAction;
  warmGlow?: number;
  puppetOpacity?: number;
  nightShift?: number;
}> = ({
  t,
  zoom,
  focusX,
  focusY,
  action,
  warmGlow = 0.32,
  puppetOpacity = 1,
  nightShift = 0,
}) => {
  const camTx = (depth: number) => {
    const z = 1 + (zoom - 1) * (0.45 + 0.55 * depth);
    const tx = 640 - focusX * z * depth - 640 * (1 - depth) * z;
    const ty = 360 - focusY * z * depth - 360 * (1 - depth) * z;
    return `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${z.toFixed(4)})`;
  };
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="ew_s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={nightShift > 0.5 ? "#130b2b" : "#17243d"} />
          <stop offset="48%" stopColor={nightShift > 0.5 ? "#2e195c" : "#44658c"} />
          <stop offset="85%" stopColor={nightShift > 0.5 ? "#5a286e" : "#b8d3eb"} />
          <stop offset="100%" stopColor={nightShift > 0.5 ? "#8c3d6a" : "#edf6fc"} />
        </linearGradient>
        <radialGradient id="ew_warm" cx="38%" cy="68%" r="48%">
          <stop offset="0%" stopColor="#ffd180" stopOpacity={warmGlow} />
          <stop offset="100%" stopColor="#ffd180" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#ew_s)" />
      <g transform={camTx(0.32)}>
        <path
          d="M-120,560 L60,440 L190,510 L350,390 L470,480 L640,420 L820,490 L980,380 L1140,470 L1380,430 L1380,740 L-120,740 Z"
          fill="#263b57"
          opacity={0.62}
        />
      </g>
      <g transform={camTx(0.92)}>
        <path
          d="M-240,-120 L1520,-120 L1520,840 L-240,840 Z M430,85 Q640,20 850,85 L850,495 L430,495 Z"
          fill="#0f121d"
          fillRule="evenodd"
        />
        <path d="M430,85 Q640,20 850,85 L850,495 L430,495 Z" fill="none" stroke="#05060a" strokeWidth={18} />
        <line x1={640} y1={54} x2={640} y2={495} stroke="#06070c" strokeWidth={10} />
        <line x1={430} y1={265} x2={850} y2={265} stroke="#06070c" strokeWidth={10} />
        <path d="M424,492 Q505,468 585,482 Q665,462 745,480 Q805,470 856,492 L856,506 L424,506 Z" fill="#f2f8ff" />
        <rect x={-240} y={582} width={1760} height={220} fill="#080a11" />
        <rect x={-240} y={-120} width={1760} height={960} fill="url(#ew_warm)" />
      </g>
      {puppetOpacity > 0.01 && (
        <g transform={camTx(1.0)}>
          <SilhouettePuppet
            role="mother_queen"
            action={action}
            t={t}
            x={525}
            y={582}
            facingRight
            rimColor="#dff2ff"
            opacity={puppetOpacity}
          />
        </g>
      )}
      <g transform={camTx(1.25)}>
        <path d="M-120,-40 L210,-40 Q125,240 45,450 L-120,520 Z" fill="#06070d" />
        <path d="M1400,-40 L1070,-40 Q1155,240 1235,450 L1400,520 Z" fill="#06070d" />
      </g>
    </svg>
  );
};

/** M12: New Wicked Queen Enters Gothic Rose-Window Mirror Hall */
export const MirrorHallEntrance: React.FC<{ t: number; progress: number }> = ({ t, progress }) => {
  const queenX = 330 + progress * 135;
  const zoom = 0.94 + progress * 0.14;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="mh_s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120a29" />
          <stop offset="48%" stopColor="#2c1759" />
          <stop offset="84%" stopColor="#5a246b" />
          <stop offset="100%" stopColor="#8f3b68" />
        </linearGradient>
        <radialGradient id="mh_m" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#d4fcff" />
          <stop offset="45%" stopColor="#48d1ff" />
          <stop offset="100%" stopColor="#0b1d45" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#mh_s)" />
      <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
        <circle cx={640} cy={255} r={190} fill="#1e113d" stroke="#0c0817" strokeWidth={10} />
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse
            key={i}
            cx={640}
            cy={145}
            rx={20}
            ry={58}
            fill={i % 3 === 0 ? "#8e44ad" : i % 3 === 1 ? "#3498db" : "#e67e22"}
            opacity={0.5}
            transform={`rotate(${i * 30} 640 255)`}
          />
        ))}
        <rect x={-120} y={580} width={1520} height={180} fill="#120b1f" />
        <g transform="translate(820, 365)">
          <path
            d="M-84,-158 C-100,-58 -100,80 -78,175 L78,175 C100,80 100,-58 84,-158 Q0,-208 -84,-158 Z"
            fill="#0d0917"
            stroke="#f4c96b"
            strokeWidth={5}
          />
          <path
            d="M-68,-140 C-82,-52 -82,70 -64,156 L64,156 C82,70 82,-52 68,-140 Q0,-184 -68,-140 Z"
            fill="url(#mh_m)"
            opacity={0.85}
          />
        </g>
        <SilhouettePuppet role="queen" action="walk" t={t} x={queenX} y={582} facingRight rimColor="#8ce8ff" />
      </g>
    </svg>
  );
};

/** Ch1 Stage: Deep Enchanted Forest (Emerald Mist + Golden God-Rays + Fireflies) */
export const DeepForestStage: React.FC<{ t: number; zoom?: number; cam?: CinemaCameraState; children?: React.ReactNode }> = ({
  t,
  zoom = 1,
  cam,
  children,
}) => {
  const uid = useId().replace(/:/g, "");
  const c: CinemaCameraState = cam || { zoom, x: 0, y: 0, rollDeg: 0 };
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id={`df_sky_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b2236" />
          <stop offset="48%" stopColor="#194d5c" />
          <stop offset="85%" stopColor="#488b76" />
          <stop offset="100%" stopColor="#8bc498" />
        </linearGradient>
        <linearGradient id={`df_ray_${uid}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#fff4b8" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#fff4b8" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill={`url(#df_sky_${uid})`} />
      {/* Plane 1 (depth 0.22): Moon & Volumetric Rays */}
      <g transform={planeTransform(c, 0.22)}>
        <circle cx={940} cy={165} r={74} fill="#e8fff5" opacity={0.22} />
        <circle cx={940} cy={165} r={44} fill="#f7fff9" opacity={0.62} />
        <polygon points="840,-40 1040,-40 620,660 360,660" fill={`url(#df_ray_${uid})`} />
        <polygon points="500,-40 640,-40 280,660 90,660" fill={`url(#df_ray_${uid})`} opacity={0.62} />
      </g>
      {/* Plane 2 (depth 0.46): Distant Forest Ridge */}
      <g transform={planeTransform(c, 0.46)}>
        <path
          d="M-240,590 Q120,420 420,520 T1020,490 T1560,560 L1560,760 L-240,760 Z"
          fill="#133842"
          opacity={0.72}
        />
      </g>
      {/* Plane 3 (depth 0.76): Twisted Ancient Trees & Fireflies */}
      <g transform={planeTransform(c, 0.76)}>
        <g fill="#0b1a21">
          <path d="M90,610 Q115,390 75,180 Q30,110 -40,85 L-40,145 Q40,175 62,280 Q82,420 45,610 Z" />
          <path d="M360,600 Q345,410 382,210 Q425,130 500,95 L485,135 Q418,175 400,260 Q385,420 412,600 Z" />
          <path d="M890,600 Q925,380 885,170 Q830,90 760,60 L775,102 Q842,140 865,245 Q888,415 845,600 Z" />
          <path d="M1160,610 Q1130,370 1180,150 Q1225,80 1320,45 L1320,105 Q1220,145 1200,265 Q1180,420 1215,610 Z" />
        </g>
        {[
          [210, 360, 0],
          [420, 280, 1.2],
          [680, 310, 2.4],
          [920, 250, 3.6],
          [1080, 390, 4.8],
        ].map(([fx, fy, ph], i) => (
          <circle
            key={i}
            cx={fx + Math.sin(t * 1.4 + ph) * 18}
            cy={fy + Math.cos(t * 1.1 + ph) * 14}
            r={4.2}
            fill="#fff3a8"
            opacity={0.35 + 0.55 * (Math.sin(t * 2.8 + ph) * 0.5 + 0.5)}
          />
        ))}
      </g>
      {/* Plane 4 (depth 1.0): Focal Ground & Articulated Actors */}
      <g transform={planeTransform(c, 1.0)}>
        <path d="M-240,585 Q320,565 640,580 T1520,585 L1520,780 L-240,780 Z" fill="#091217" />
        {children}
      </g>
      {/* Plane 5 (depth 1.38): Foreground Silhouette Ferns (strongest 2.5D parallax!) */}
      <g transform={planeTransform(c, 1.38)}>
        <path d="M-80,720 Q40,610 145,645 Q90,685 110,720 Z" fill="#05080c" />
        <path d="M1360,720 Q1220,605 1110,650 Q1175,688 1150,720 Z" fill="#05080c" />
      </g>
    </svg>
  );
};

/** Ch1 Finale Stage: Palace Window Overlooking the Moonlit Seven Mountains */
export const MirrorHallHorizonStage: React.FC<{ t: number; zoom?: number; children?: React.ReactNode }> = ({
  t,
  zoom = 1,
  children,
}) => {
  const shimmer = Math.sin(t * 2.4) * 0.5 + 0.5;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="mhh_sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120a29" />
          <stop offset="48%" stopColor="#2c1759" />
          <stop offset="84%" stopColor="#5a246b" />
          <stop offset="100%" stopColor="#8f3b68" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#mhh_sky)" />
      <g transform={`translate(640,360) scale(${zoom}) translate(-640,-360)`}>
        <circle cx={910} cy={180} r={56} fill="#eef6ff" opacity={0.6} />
        <path
          d="M-140,565 L40,420 L175,495 L320,380 L470,470 L610,365 L755,460 L905,355 L1065,455 L1210,375 L1420,515 L1420,760 L-140,760 Z"
          fill="#120c26"
          opacity={0.86}
        />
        <circle cx={905} cy={442} r={16} fill="#ffd97d" opacity={0.22 + 0.16 * shimmer} />
        <circle cx={905} cy={442} r={4.5} fill="#fff4c4" opacity={0.95} />
        <path
          d="M-120,720 L-120,0 L1400,0 L1400,720 L1180,720 L1180,290 Q1180,100 1020,60 Q860,100 860,290 L860,720 L420,720 L420,290 Q420,100 260,60 Q100,100 100,290 L100,720 Z"
          fill="#140c26"
          opacity={0.62}
        />
        <rect x={-120} y={580} width={1520} height={180} fill="#120b1f" />
        {children}
      </g>
    </svg>
  );
};
