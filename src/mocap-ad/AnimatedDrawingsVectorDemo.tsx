import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { AtmosphereFX, CinemaOpticsLayer } from "@cinevec/engine";
import MOCAP_RAW from "./wave_hello_joints.json";

type Pt = [number, number];
interface MocapFrame {
  root: Pt;
  hip: Pt;
  torso: Pt;
  neck: Pt;
  right_shoulder: Pt;
  right_elbow: Pt;
  right_hand: Pt;
  left_shoulder: Pt;
  left_elbow: Pt;
  left_hand: Pt;
  right_hip: Pt;
  right_knee: Pt;
  right_foot: Pt;
  left_hip: Pt;
  left_knee: Pt;
  left_foot: Pt;
}

const FRAMES = MOCAP_RAW.frames as unknown as MocapFrame[];
export const AD_VECTOR_DEMO_FRAMES = FRAMES.length;

function taperedLimb(a: Pt, b: Pt, c: Pt, rA: number, rB: number, rC: number): string {
  const norm = (p1: Pt, p2: Pt): Pt => {
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const len = Math.max(0.001, Math.hypot(dx, dy));
    return [-dy / len, dx / len];
  };
  const n1 = norm(a, b);
  const n2 = norm(b, c);
  const nmLen = Math.max(0.001, Math.hypot(n1[0] + n2[0], n1[1] + n2[1]));
  const nm: Pt = [(n1[0] + n2[0]) / nmLen, (n1[1] + n2[1]) / nmLen];
  const aL: Pt = [a[0] + n1[0] * rA, a[1] + n1[1] * rA];
  const aR: Pt = [a[0] - n1[0] * rA, a[1] - n1[1] * rA];
  const bL: Pt = [b[0] + nm[0] * rB, b[1] + nm[1] * rB];
  const bR: Pt = [b[0] - nm[0] * rB, b[1] - nm[1] * rB];
  const cL: Pt = [c[0] + n2[0] * rC, c[1] + n2[1] * rC];
  const cR: Pt = [c[0] - n2[0] * rC, c[1] - n2[1] * rC];
  return `M ${aL[0].toFixed(1)},${aL[1].toFixed(1)} Q ${bL[0].toFixed(1)},${bL[1].toFixed(1)} ${cL[0].toFixed(1)},${cL[1].toFixed(1)} A ${rC},${rC} 0 0 1 ${cR[0].toFixed(1)},${cR[1].toFixed(1)} Q ${bR[0].toFixed(1)},${bR[1].toFixed(1)} ${aR[0].toFixed(1)},${aR[1].toFixed(1)} A ${rA},${rA} 0 0 1 ${aL[0].toFixed(1)},${aL[1].toFixed(1)} Z`;
}

/**
 * Pure-Vector Snow White driven 1:1 by Meta AnimatedDrawings' retargeted BVH (`wave_hello.bvh`).
 * Combines Cloudflare 16:9 storybook backdrop + zero-loss scalable pure-vector character rig!
 */
export const AnimatedDrawingsVectorDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const f = FRAMES[Math.min(FRAMES.length - 1, Math.max(0, frame))];
  const scale = 680;
  const cx = 640;
  const rootY = 445;

  // Map AnimatedDrawings normalized Y-up coords -> SVG 1280x720 Y-down coords
  const map = (p: Pt): Pt => [cx + p[0] * scale, rootY - p[1] * scale];

  const hip = map(f.hip);
  const torso = map(f.torso);
  const neck = map(f.neck);
  const rSh = map(f.right_shoulder);
  const rEl = map(f.right_elbow);
  const rHa = map(f.right_hand);
  const lSh = map(f.left_shoulder);
  const lEl = map(f.left_elbow);
  const lHa = map(f.left_hand);
  const rHi = map(f.right_hip);
  const rKn = map(f.right_knee);
  const rFo = map(f.right_foot);
  const lHi = map(f.left_hip);
  const lKn = map(f.left_knee);
  const lFo = map(f.left_foot);

  // Subtle head tilt following neck->torso vector
  const headTilt = (Math.atan2(neck[0] - torso[0], torso[1] - neck[1]) * 180) / Math.PI * 0.6;
  const stroke = "#1e1a28";
  const t = frame / 24;
  const blink = (t % 3.2) > 3.06;

  return (
    <CinemaOpticsLayer frame={frame} lut="kodak2383" grain={0.05} godRays={0.22} lightX={640} lightY={100} vignette={0.42} bokehCount={10} storybookPaper={0.06}>
      <AbsoluteFill>
        {/* Full-bleed 16:9 Cloudflare AI Storybook Background */}
        <Img
          src={staticFile("assets/snow_white_ai/bg_forest_cottage_16x9.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <svg viewBox="0 0 1280 720" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="swSkirtG" x1="0" y1="0" x2="1" y2="0.8">
              <stop offset="0%" stopColor="#ffe86e" />
              <stop offset="55%" stopColor="#f2c938" />
              <stop offset="100%" stopColor="#cfa01c" />
            </linearGradient>
            <linearGradient id="swBodiceG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3566c0" />
              <stop offset="100%" stopColor="#1b346e" />
            </linearGradient>
          </defs>

          {/* Ground Contact Shadow */}
          <ellipse cx={(rFo[0] + lFo[0]) / 2} cy={Math.max(rFo[1], lFo[1]) + 10} rx={78} ry={14} fill="#08121e" opacity={0.48} />

          {/* Legs (seamless tapered pure vector driven by BVH!) */}
          <path d={taperedLimb(rHi, rKn, rFo, 13, 10, 8)} fill="#fde2cc" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
          <path d={taperedLimb(lHi, lKn, lFo, 13, 10, 8)} fill="#fde2cc" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />

          {/* Red Bow Shoes */}
          {[rFo, lFo].map((fo, i) => (
            <g key={i} transform={`translate(${fo[0].toFixed(1)}, ${fo[1].toFixed(1)})`}>
              <ellipse cx={i === 0 ? -4 : 4} cy={6} rx={16} ry={10} fill="#d92638" stroke={stroke} strokeWidth={2} />
              <ellipse cx={i === 0 ? -4 : 4} cy={0} rx={7} ry={4} fill="#ff485c" stroke={stroke} strokeWidth={1.3} />
            </g>
          ))}

          {/* Cel-Shaded Flowing Yellow Skirt following Hip + Knees */}
          <path
            d={`M ${(hip[0] - 26).toFixed(1)},${(hip[1] - 18).toFixed(1)} L ${(hip[0] + 26).toFixed(1)},${(hip[1] - 18).toFixed(1)} Q ${(lKn[0] + 58).toFixed(1)},${(hip[1] + 55).toFixed(1)} ${(lKn[0] + 46).toFixed(1)},${(lKn[1] - 2).toFixed(1)} Q ${hip[0].toFixed(1)},${(Math.max(rKn[1], lKn[1]) + 12).toFixed(1)} ${(rKn[0] - 46).toFixed(1)},${(rKn[1] - 2).toFixed(1)} Q ${(rKn[0] - 58).toFixed(1)},${(hip[1] + 55).toFixed(1)} ${(hip[0] - 26).toFixed(1)},${(hip[1] - 18).toFixed(1)} Z`}
            fill="url(#swSkirtG)"
            stroke={stroke}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />

          {/* Arms (seamless tapered skin + puffed blue royal sleeves driven 1:1 by BVH!) */}
          {[
            { sh: rSh, el: rEl, ha: rHa },
            { sh: lSh, el: lEl, ha: lHa },
          ].map((arm, idx) => (
            <g key={idx}>
              <path d={taperedLimb(arm.sh, arm.el, arm.ha, 9.5, 8, 6.2)} fill="#fde2cc" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
              <circle cx={arm.ha[0]} cy={arm.ha[1]} r={8.2} fill="#fde2cc" stroke={stroke} strokeWidth={1.8} />
              <ellipse cx={arm.sh[0]} cy={arm.sh[1] + 2} rx={21} ry={18} fill="#4680d4" stroke={stroke} strokeWidth={2.2} />
              <ellipse cx={arm.sh[0]} cy={arm.sh[1] + 3} rx={4.5} ry={9} fill="#d92638" opacity={0.85} />
            </g>
          ))}

          {/* Tapered Neck bridging Torso -> Head (zero floating gap!) */}
          <path
            d={`M ${(neck[0] - 11).toFixed(1)},${(neck[1] - 16).toFixed(1)} L ${(neck[0] + 11).toFixed(1)},${(neck[1] - 16).toFixed(1)} L ${(neck[0] + 15).toFixed(1)},${(rSh[1] + 12).toFixed(1)} L ${(neck[0] - 15).toFixed(1)},${(rSh[1] + 12).toFixed(1)} Z`}
            fill="#f4cfb2"
            stroke={stroke}
            strokeWidth={2}
          />

          {/* Fitted Blue Royal Bodice + White Collar */}
          <path
            d={`M ${(rSh[0] + 6).toFixed(1)},${(rSh[1] + 2).toFixed(1)} Q ${neck[0].toFixed(1)},${(neck[1] + 10).toFixed(1)} ${(lSh[0] - 6).toFixed(1)},${(lSh[1] + 2).toFixed(1)} L ${(hip[0] + 26).toFixed(1)},${(hip[1] - 16).toFixed(1)} Q ${hip[0].toFixed(1)},${(hip[1] + 2).toFixed(1)} ${(hip[0] - 26).toFixed(1)},${(hip[1] - 16).toFixed(1)} Z`}
            fill="url(#swBodiceG)"
            stroke={stroke}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path
            d={`M ${(neck[0] - 28).toFixed(1)},${(neck[1] - 6).toFixed(1)} Q ${neck[0].toFixed(1)},${(neck[1] + 22).toFixed(1)} ${(neck[0] + 28).toFixed(1)},${(neck[1] - 6).toFixed(1)} L ${(neck[0] + 36).toFixed(1)},${(neck[1] - 24).toFixed(1)} Q ${neck[0].toFixed(1)},${(neck[1] + 2).toFixed(1)} ${(neck[0] - 36).toFixed(1)},${(neck[1] - 24).toFixed(1)} Z`}
            fill="#f7f9fc"
            stroke={stroke}
            strokeWidth={1.9}
          />

          {/* Exact Original High-Res Illustrated Head mounted onto BVH neck joint (ZERO redrawing!) */}
          <g transform={`translate(${neck[0].toFixed(1)}, ${(neck[1] + 6).toFixed(1)}) rotate(${headTilt.toFixed(1)})`}>
            <image
              href={staticFile("assets/snow_white_ai/head_original.png")}
              x={-114}
              y={-172}
              width={228}
              height={174}
              preserveAspectRatio="xMidYMax meet"
            />
          </g>

          <AtmosphereFX preset="fireflies" t={t} count={20} opacity={0.85} />
        </svg>
      </AbsoluteFill>
    </CinemaOpticsLayer>
  );
};
