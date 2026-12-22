import React from "react";
import { interpolate, Easing } from "remotion";
import { evolvePath } from "@remotion/paths";

export const SnowParticles: React.FC<{ frame: number; count?: number; opacity?: number }> = ({
  frame,
  count = 34,
  opacity = 1,
}) => {
  const t = frame / 24;
  return (
    <g opacity={opacity} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => {
        const seed = i * 47.3;
        const speedX = 14 + (i % 4) * 9;
        const speedY = 26 + (i % 3) * 14;
        const fx = ((seed * 29 + t * speedX) % 1400) - 60;
        const fy = ((seed * 19 + t * speedY) % 780) - 30;
        const r = 1.6 + (i % 4) * 1.15;
        const op = 0.28 + (i % 3) * 0.22;
        return <circle key={i} cx={fx} cy={fy} r={r} fill="#ffffff" opacity={op} />;
      })}
    </g>
  );
};

/** M03: Macro Embroidery Hoop & Silver Needle Sewing Close-Up */
export const EmbroideryNeedleInsert: React.FC<{ progress: number }> = ({ progress }) => {
  const stitch = Math.sin(progress * Math.PI * 3);
  const nx = 640 + stitch * 55;
  const ny = 340 - Math.abs(stitch) * 42;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="emb_bg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#324b6e" />
          <stop offset="100%" stopColor="#090c14" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#emb_bg)" />
      {/* Wooden Embroidery Hoop */}
      <circle cx={640} cy={410} r={210} fill="#e8eff7" stroke="#0d0e15" strokeWidth={24} />
      <circle cx={640} cy={410} r={198} fill="none" stroke="#f4c96b" strokeWidth={2.5} opacity={0.65} />
      {/* Delicate Stitched Floral Motif */}
      <path
        d="M520,425 Q580,355 640,415 T760,395"
        fill="none"
        stroke="#22304d"
        strokeWidth={4}
        strokeDasharray="10,7"
      />
      {/* Slender Silhouette Hand Guiding Silver Needle */}
      <g transform={`translate(${nx}, ${ny}) rotate(${-22 + stitch * 12})`}>
        <line x1={-110} y1={48} x2={95} y2={-42} stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
        <path
          d="M45,-40 Q95,-75 155,-45 Q175,-12 140,18 Q95,28 52,-6 Z"
          fill="#07080e"
          stroke="#dff2ff"
          strokeWidth={1.6}
        />
      </g>
    </svg>
  );
};

/** M05: Three Luminous Ruby Blood Drops Falling onto Snow-Banked Ebony Sill */
export const BloodDropsInsert: React.FC<{ progress: number }> = ({ progress }) => {
  const drops = [
    { start: 0.06, x: 470, r: 24 },
    { start: 0.34, x: 640, r: 30 },
    { start: 0.62, x: 805, r: 26 },
  ];
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="bd_bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#172540" />
          <stop offset="62%" stopColor="#9abbd9" />
          <stop offset="100%" stopColor="#eef6fc" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bd_bg)" />
      <path d="M0,468 Q320,432 640,456 T1280,450 L1280,555 L0,555 Z" fill="#f6fbff" />
      <rect x={0} y={542} width={1280} height={178} fill="#05060b" />
      <line x1={0} y1={544} x2={1280} y2={544} stroke="#36496b" strokeWidth={2} />
      {drops.map((d, idx) => {
        const lp = interpolate(progress, [d.start, d.start + 0.28], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (lp <= 0) return null;
        if (lp < 0.55) {
          const fp = lp / 0.55;
          const dy = 110 + fp * fp * 376;
          return (
            <path
              key={idx}
              d={`M${d.x},${dy - 24} Q${d.x + 12},${dy} ${d.x},${dy + 14} Q${d.x - 12},${dy} ${d.x},${dy - 24} Z`}
              fill="#e61938"
              stroke="#ffa3b2"
              strokeWidth={1.3}
            />
          );
        }
        const bp = (lp - 0.55) / 0.45;
        const rx = d.r * (0.45 + 0.85 * bp);
        const ry = d.r * (0.2 + 0.34 * bp);
        return (
          <g key={idx}>
            <ellipse cx={d.x} cy={492} rx={rx * 1.45} ry={ry * 1.45} fill="#ff2a4b" opacity={0.28} />
            <ellipse cx={d.x} cy={492} rx={rx} ry={ry} fill="#c90e2b" />
            <ellipse cx={d.x - 4} cy={490} rx={rx * 0.44} ry={ry * 0.4} fill="#ff7389" opacity={0.65} />
          </g>
        );
      })}
    </svg>
  );
};

/** M07: Poetic Montage — Pure White Drifting Snow Macro ("Skin as White as Snow") */
export const WhiteSnowMontage: React.FC<{ frame: number; progress: number }> = ({ frame, progress }) => {
  const scale = interpolate(progress, [0, 1], [1.0, 1.14], { easing: Easing.inOut(Easing.cubic) });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="snow_m" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#d5e8fa" />
          <stop offset="100%" stopColor="#587aa3" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#snow_m)" />
      <g transform={`translate(640,360) scale(${scale}) translate(-640,-360)`}>
        {[
          [320, 260, 46],
          [640, 355, 76],
          [950, 290, 52],
          [490, 500, 36],
          [820, 495, 42],
        ].map(([cx, cy, r], i) => (
          <g key={i} transform={`translate(${cx},${cy}) rotate(${frame * (0.4 + i * 0.15)})`} opacity={0.78}>
            {[0, 60, 120].map((deg) => (
              <line
                key={deg}
                x1={-r}
                y1={0}
                x2={r}
                y2={0}
                stroke="#ffffff"
                strokeWidth={3}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx={0} cy={0} r={r * 0.22} fill="#ffffff" />
          </g>
        ))}
      </g>
    </svg>
  );
};

/** M08: Poetic Montage — Three Crimson Rose Blooms on Snow ("Lips as Red as Blood") */
export const CrimsonBloomMontage: React.FC<{ progress: number }> = ({ progress }) => {
  const bloom = interpolate(progress, [0, 1], [0.75, 1.22], { easing: Easing.out(Easing.cubic) });
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="red_m" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#fff8fa" />
          <stop offset="65%" stopColor="#e8eef7" />
          <stop offset="100%" stopColor="#8fa8c7" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#red_m)" />
      <g transform={`translate(640,360) scale(${bloom}) translate(-640,-360)`}>
        {[
          [430, 390, 54],
          [640, 345, 78],
          [850, 395, 60],
        ].map(([cx, cy, r], idx) => (
          <g key={idx} transform={`translate(${cx},${cy})`}>
            <circle cx={0} cy={0} r={r * 1.45} fill="#ff2442" opacity={0.18} />
            <circle cx={0} cy={0} r={r} fill="#c40c28" opacity={0.92} />
            <circle cx={-r * 0.22} cy={-r * 0.18} r={r * 0.45} fill="#ff5470" opacity={0.55} />
          </g>
        ))}
      </g>
    </svg>
  );
};

/** M09: Poetic Montage — Carved Pitch-Black Ebony Wood Grain ("Hair as Black as Ebony") */
export const EbonyFrameMontage: React.FC<{ progress: number }> = ({ progress }) => {
  const pan = interpolate(progress, [0, 1], [-45, 45]);
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="eb_sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2c4a" />
          <stop offset="50%" stopColor="#6b8eb5" />
          <stop offset="100%" stopColor="#dbeaf7" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#eb_sky)" />
      <g transform={`translate(${pan}, 0)`}>
        <path
          d="M220,-40 L480,-40 L480,760 L220,760 Z M760,-40 L1020,-40 L1020,760 L760,760 Z"
          fill="#05060b"
        />
        <path d="M180,310 L1100,310 L1100,410 L180,410 Z" fill="#05060b" />
        {/* Delicate Silver Moonlight Rim Highlight on Ebony Carving */}
        <line x1={480} y1={0} x2={480} y2={720} stroke="#dff2ff" strokeWidth={2.5} opacity={0.7} />
        <line x1={760} y1={0} x2={760} y2={720} stroke="#dff2ff" strokeWidth={2.5} opacity={0.7} />
        <path
          d="M480,310 Q620,165 760,310"
          fill="none"
          stroke="#05060b"
          strokeWidth={34}
        />
        <path
          d="M480,310 Q620,165 760,310"
          fill="none"
          stroke="#dff2ff"
          strokeWidth={2}
          opacity={0.65}
        />
      </g>
    </svg>
  );
};

/** Ch1 ECU S03: Queen's Slender Fingers Clenching Gold-Trimmed Velvet Cloak in Cold Rage */
export const QueenHandClenchInsert: React.FC<{ progress: number; t: number }> = ({ progress, t }) => {
  const clench = Math.min(1, progress * 2.2);
  const trem = Math.sin(t * 28) * 3.5 * clench;
  const fCurl = clench * 34;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="qh_bg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#3c1b66" />
          <stop offset="100%" stopColor="#090512" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#qh_bg)" />
      <path d="M220,720 Q420,420 620,380 Q860,340 1060,720 Z" fill="#0c0717" stroke="#f4c96b" strokeWidth={4} />
      <g transform={`translate(${(640 + trem).toFixed(1)}, ${(375 - clench * 18).toFixed(1)}) scale(1.45)`}>
        <path
          d="M-36,-180 L-24,-30 Q-52,-12 -46,24 Q-32,58 8,54 Q46,48 54,10 Q56,-22 24,-36 L34,-180 Z"
          fill="#05040a"
          stroke="#8ce8ff"
          strokeWidth={1.6}
        />
        <path d={`M-38,14 Q-18,${(36 + fCurl * 0.4).toFixed(1)} 16,28`} fill="none" stroke="#f4c96b" strokeWidth={2.2} />
        <path d={`M-28,34 Q-4,${(54 + fCurl * 0.4).toFixed(1)} 28,42`} fill="none" stroke="#8ce8ff" strokeWidth={1.4} />
      </g>
    </svg>
  );
};

/** Ch1 ECU S08: Huntsman Slowly Drawing Cold Moonlit Silver Dagger */
export const DaggerDrawInsert: React.FC<{ progress: number }> = ({ progress }) => {
  const ease = interpolate(progress, [0, 1], [0, 1], { easing: Easing.inOut(Easing.cubic) });
  const draw = ease * 195;
  const glint = Math.max(0, Math.sin(progress * Math.PI) * 0.92);
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <linearGradient id="dd_bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0b1f2e" />
          <stop offset="100%" stopColor="#285957" />
        </linearGradient>
        <linearGradient id="dd_blade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b5d8eb" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#7ca7bd" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#dd_bg)" />
      <g transform="translate(640, 390) rotate(-28)">
        <rect x={-260} y={-22} width={260} height={44} rx={8} fill="#080c12" stroke="#f4c96b" strokeWidth={2.5} />
        <g transform={`translate(${draw.toFixed(1)}, 0)`}>
          <polygon points="-180,-14 140,-14 210,0 140,14 -180,14" fill="url(#dd_blade)" />
          <line x1={-160} y1={0} x2={195} y2={0} stroke="#ffffff" strokeWidth={2} opacity={0.85} />
          <rect x={135} y={-44} width={16} height={88} rx={4} fill="#f4c96b" stroke="#080a10" strokeWidth={2} />
          <rect x={151} y={-15} width={98} height={30} rx={6} fill="#090c14" stroke="#d6ffe8" strokeWidth={1.5} />
          <path d="M160,-34 Q195,-58 232,-34 Q248,0 232,36 Q195,52 160,32 Z" fill="#06080d" stroke="#d6ffe8" strokeWidth={1.6} />
        </g>
        <g transform={`translate(${(draw - 30).toFixed(1)}, -8)`} opacity={glint}>
          <line x1={-38} y1={0} x2={38} y2={0} stroke="#ffffff" strokeWidth={2.5} />
          <line x1={0} y1={-38} x2={0} y2={38} stroke="#ffffff" strokeWidth={2.5} />
        </g>
      </g>
    </svg>
  );
};

/** Ch1 ECU S13: Carved Obsidian Casket Wrapped in Crimson Velvet Cracking Open */
export const VelvetBoxInsert: React.FC<{ progress: number }> = ({ progress }) => {
  const open = Math.max(0, (progress - 0.25) / 0.75);
  const lidA = -open * 16;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="vb_bg" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#381024" />
          <stop offset="100%" stopColor="#07050c" />
        </radialGradient>
        <radialGradient id="vb_red" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff2e4d" stopOpacity={0.18 + open * 0.72} />
          <stop offset="100%" stopColor="#ff2e4d" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#vb_bg)" />
      <rect x={0} y={485} width={1280} height={235} fill="#0b0812" />
      <line x1={0} y1={485} x2={1280} y2={485} stroke="#4a2c3e" strokeWidth={2} />
      <ellipse cx={640} cy={365} rx={280} ry={95} fill="url(#vb_red)" />
      <g transform="translate(640, 425)">
        <rect x={-210} y={-58} width={420} height={122} rx={8} fill="#0a0610" stroke="#f4c96b" strokeWidth={3} />
        <rect x={-36} y={-58} width={72} height={122} fill="#7a0e22" opacity={0.9} />
        <g transform={`translate(-210, -58) rotate(${lidA.toFixed(1)})`}>
          <path d="M0,0 L420,0 L398,-52 L22,-52 Z" fill="#120818" stroke="#f4c96b" strokeWidth={3} />
          <rect x={196} y={-12} width={28} height={22} rx={3} fill="#f4c96b" />
        </g>
      </g>
      <path
        d="M980,80 Q880,220 820,315 Q802,340 822,352 Q846,356 875,320 Q935,245 1040,115 Z"
        fill="#050409"
        stroke="#f4c96b"
        strokeWidth={1.5}
        transform={`translate(0, ${(-open * 24).toFixed(1)})`}
      />
    </svg>
  );
};

/** Ch1 ECU S02b: Gilded Gothic Magic Mirror Close-Up Revealing Snow White's Silhouette in Cyan Mist */
export const MirrorOracleInsert: React.FC<{ progress: number; t: number }> = ({ progress, t }) => {
  const reveal = interpolate(progress, [0.08, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const swirl = Math.sin(t * 2.6) * 14;
  const pulse = 0.8 + Math.sin(t * 4.2) * 0.2;
  const mist1D = `M-165,80 Q${(-40 + swirl).toFixed(1)},20 45,65 T165,30`;
  const mist2D = `M-155,-45 Q${(35 - swirl).toFixed(1)},-95 145,-35`;
  const haloD = "M -62,-78 A 62,62 0 1,0 62,-78 A 62,62 0 1,0 -62,-78";
  const mist1Ev = evolvePath(Math.min(1, progress * 1.6), mist1D);
  const mist2Ev = evolvePath(Math.min(1, Math.max(0, (progress - 0.1) * 1.6)), mist2D);
  const haloEv = evolvePath(reveal, haloD);
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="mo_bg" cx="50%" cy="48%" r="65%">
          <stop offset="0%" stopColor="#1e1142" />
          <stop offset="65%" stopColor="#0d071d" />
          <stop offset="100%" stopColor="#05030a" />
        </radialGradient>
        <radialGradient id="mo_glass" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#e8ffff" />
          <stop offset="42%" stopColor="#42d4ff" />
          <stop offset="82%" stopColor="#123a6b" />
          <stop offset="100%" stopColor="#081329" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#mo_bg)" />
      <g transform="translate(640, 360)">
        <path
          d="M-210,-280 C-245,-95 -245,115 -195,285 L195,285 C245,115 245,-95 210,-280 Q0,-345 -210,-280 Z"
          fill="#0c0816"
          stroke="#f4c96b"
          strokeWidth={10}
        />
        <path
          d="M-182,-248 C-212,-85 -212,95 -168,248 L168,248 C212,95 212,-85 182,-248 Q0,-304 -182,-248 Z"
          fill="url(#mo_glass)"
          opacity={pulse}
        />
        <path
          d={mist1D}
          fill="none"
          stroke="#d9ffff"
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={mist1Ev.strokeDasharray}
          strokeDashoffset={mist1Ev.strokeDashoffset}
          opacity={0.38}
        />
        <path
          d={mist2D}
          fill="none"
          stroke="#9bf2ff"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={mist2Ev.strokeDasharray}
          strokeDashoffset={mist2Ev.strokeDashoffset}
          opacity={0.32}
        />
        <g opacity={reveal} transform={`translate(0, ${((1 - reveal) * 18).toFixed(1)})`}>
          <circle cx={0} cy={-78} r={34} fill="#0a0c16" stroke="#ffffff" strokeWidth={2.5} />
          <path d="M-26,-92 Q-42,-70 -28,-42 Q-12,-58 0,-60 Q12,-58 28,-42 Q42,-70 26,-92 Q0,-122 -26,-92 Z" fill="#070811" />
          <path d="M-8,-112 L8,-112 L0,-98 Z" fill="#e63946" />
          <path
            d="M-18,-42 L18,-42 L34,26 L76,188 L-76,188 L-34,26 Z"
            fill="#090a12"
            stroke="#e0fbff"
            strokeWidth={2.2}
          />
          <path
            d={haloD}
            fill="none"
            stroke="#ffffff"
            strokeWidth={2.0}
            strokeDasharray={haloEv.strokeDasharray}
            strokeDashoffset={haloEv.strokeDashoffset}
            opacity={0.55 * reveal}
          />
        </g>
      </g>
    </svg>
  );
};

/** Ch1 ECU S04: Regal Queen Silhouette Profile, Golden Crown & Crimson Ember of Envy */
export const QueenCrownEyeInsert: React.FC<{ progress: number; t: number }> = ({ progress, t }) => {
  const push = 1 + progress * 0.14;
  const ember = 0.65 + Math.sin(t * 6.5) * 0.35;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="qce_bg" cx="56%" cy="46%" r="65%">
          <stop offset="0%" stopColor="#3a1458" />
          <stop offset="55%" stopColor="#140824" />
          <stop offset="100%" stopColor="#05030a" />
        </radialGradient>
        <radialGradient id="qce_rim" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff2947" stopOpacity={0.75 * ember} />
          <stop offset="100%" stopColor="#ff2947" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#qce_bg)" />
      <g transform={`translate(640,360) scale(${push.toFixed(4)}) translate(-640,-360)`}>
        {/* Dramatic Cold Cyan Backlight Arc */}
        <circle cx={720} cy={340} r={260} fill="#48d1ff" opacity={0.1} />
        {/* Sculpted Regal Profile Silhouette */}
        <path
          d="M320,740 Q380,540 445,455 Q420,385 452,300 Q492,205 610,205 Q710,205 735,288 L768,342 L732,368 L746,412 L716,442 Q702,510 620,535 L645,740 Z"
          fill="#07050d"
          stroke="#9ae6ff"
          strokeWidth={2.5}
        />
        {/* Ornate Tall Gothic Crown */}
        <path
          d="M462,238 L442,108 L525,188 L595,72 L658,186 L732,116 L712,238 Q587,212 462,238 Z"
          fill="#0a0714"
          stroke="#f4c96b"
          strokeWidth={4}
        />
        <circle cx={595} cy={146} r={10} fill="#e63946" stroke="#f4c96b" strokeWidth={2} />
        {/* Sharp Narrowed Eye & Pulsing Crimson Envy Glint */}
        <path d="M645,326 Q682,308 714,324 Q684,340 645,326 Z" fill="#180b26" stroke="#9ae6ff" strokeWidth={1.6} />
        <circle cx={686} cy={324} r={22} fill="url(#qce_rim)" />
        <circle cx={686} cy={324} r={5.5} fill="#ff4762" opacity={ember} />
      </g>
    </svg>
  );
};

/** Ch1 Poetic Breath Insert: Twisted Forest Canopy & Pale Winter Moon */
export const ForestCanopyMoonInsert: React.FC<{ progress: number; t: number }> = ({ progress, t }) => {
  const drift = progress * 24;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="fcm_sky" cx="54%" cy="42%" r="68%">
          <stop offset="0%" stopColor="#2c6b6f" />
          <stop offset="55%" stopColor="#0f2d3d" />
          <stop offset="100%" stopColor="#06111a" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#fcm_sky)" />
      <g transform={`translate(${(-drift * 0.3).toFixed(1)}, 0)`}>
        <circle cx={690} cy={300} r={148} fill="#d9fff2" opacity={0.14} />
        <circle cx={690} cy={300} r={86} fill="#effef8" opacity={0.85} />
      </g>
      {/* Interlacing Gothic Branches Framing the Moon */}
      <g transform={`translate(${drift.toFixed(1)}, 0)`} fill="#050b10">
        <path d="M-60,720 Q120,440 310,320 Q460,235 620,250 L605,272 Q450,268 335,355 Q195,470 70,720 Z" />
        <path d="M1340,720 Q1140,420 940,280 Q800,190 670,210 L685,232 Q810,225 918,312 Q1075,445 1210,720 Z" />
        <path d="M180,-20 Q290,145 455,215 L440,234 Q270,175 110,-20 Z" />
        <path d="M1110,-20 Q970,145 815,205 L830,224 Q990,165 1180,-20 Z" />
      </g>
      {Array.from({ length: 18 }, (_, i) => {
        const sx = ((i * 197 + t * 28) % 1320) - 20;
        const sy = ((i * 131 + t * 54) % 740) - 10;
        return <circle key={i} cx={sx} cy={sy} r={2.2 + (i % 3)} fill="#eafcff" opacity={0.45} />;
      })}
    </svg>
  );
};

/** Ch1 Metaphor Insert: Crimson Hearth Firelight & Falling Salt Crystals Behind Obsidian Casket */
export const SaltCauldronInsert: React.FC<{ progress: number; t: number }> = ({ progress, t }) => {
  const flicker = 0.78 + Math.sin(t * 7.4) * 0.22;
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="sc_fire" cx="50%" cy="62%" r="58%">
          <stop offset="0%" stopColor="#ff4d3b" stopOpacity={0.7 * flicker} />
          <stop offset="48%" stopColor="#7a1026" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#08040d" stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="#08040d" />
      <rect width="1280" height="720" fill="url(#sc_fire)" />
      {/* Gothic Hearth Arch */}
      <path d="M0,0 L1280,0 L1280,720 L1020,720 Q1000,260 640,210 Q280,260 260,720 L0,720 Z" fill="#07040b" />
      {/* Cauldron & Rising Steam Silhouette */}
      <path d="M470,540 Q470,660 640,660 Q810,660 810,540 L785,495 L495,495 Z" fill="#050308" stroke="#f4c96b" strokeWidth={2.5} />
      {/* Falling Glittering Salt Crystals */}
      {Array.from({ length: 24 }, (_, i) => {
        const sx = 540 + ((i * 47) % 200);
        const sy = 190 + (((i * 39) + progress * 340) % 310);
        return <rect key={i} x={sx} y={sy} width={4} height={4} fill="#fff7e6" opacity={0.75} transform={`rotate(45 ${sx} ${sy})`} />;
      })}
    </svg>
  );
};
