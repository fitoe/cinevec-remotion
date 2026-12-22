import React from "react";
import { INK_PRIMARY, INK_DARK, PAPER_LIGHT, SKIN_BASE, SKIN_SHADOW } from "./ComicPuppets";
import { ComicMouth } from "../engine/rig/LipSync";

/**
 * Hero ECU 1: Bronze Pocket Watch (fixed crack at bottom-right lid + restrained cyan glow + 3 tick pulses + Title Card)
 */
export const EcuPocketWatch: React.FC<{ t: number; showTitle?: boolean }> = ({ t, showTitle = true }) => {
  // Lid opens smoothly, then 3 metallic tick pulses at t=0.4, 0.9, 1.4, then title reveal
  const openProg = Math.min(1, Math.max(0, t * 1.4));
  const tick1 = Math.max(0, 1 - Math.abs(t - 0.55) * 4.5);
  const tick2 = Math.max(0, 1 - Math.abs(t - 1.05) * 4.5);
  const tick3 = Math.max(0, 1 - Math.abs(t - 1.55) * 4.5);
  const pulse = Math.max(tick1, tick2, tick3);
  const titleAlpha = showTitle ? Math.min(1, Math.max(0, (t - 2.35) / 0.8)) : 0;

  return (
    <g>
      <defs>
        <radialGradient id="watchCyanGlow" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.55 + pulse * 0.35} />
          <stop offset="45%" stopColor="#0EA5E9" stopOpacity={0.22 + pulse * 0.2} />
          <stop offset="100%" stopColor="#091120" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bronzeMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B8925A" />
          <stop offset="50%" stopColor="#8C6A3E" />
          <stop offset="100%" stopColor="#5C4323" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1280} height={720} fill="#091326" />
      <rect x={0} y={0} width={1280} height={720} fill="url(#watchCyanGlow)" />

      {/* Three rhythmic pulse rings on metallic ticks */}
      {[0.55, 1.05, 1.55].map((tt, idx) => {
        const dt = t - tt;
        if (dt < 0 || dt > 1.1) return null;
        return (
          <circle
            key={idx}
            cx={640}
            cy={375}
            r={130 + dt * 290}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={3.5 * (1 - dt / 1.1)}
            opacity={0.75 * (1 - dt / 1.1)}
          />
        );
      })}

      {/* Pocket Watch Body */}
      <g transform={`translate(640, 380) scale(${1 - titleAlpha * 0.14})`} opacity={1 - titleAlpha * 0.82}>
        {/* Crown & loop */}
        <rect x={-16} y={-162} width={32} height={28} rx={4} fill="url(#bronzeMetal)" stroke={INK_DARK} strokeWidth={3} />
        <circle cx={0} cy={-182} r={22} fill="none" stroke="#8C6A3E" strokeWidth={7} />
        <circle cx={0} cy={-182} r={22} fill="none" stroke={INK_DARK} strokeWidth={2.5} />

        {/* Outer Bronze Case */}
        <circle cx={0} cy={0} r={140} fill="url(#bronzeMetal)" stroke={INK_DARK} strokeWidth={4} />
        <circle cx={0} cy={0} r={120} fill="#0E1C36" stroke={INK_DARK} strokeWidth={3} />

        {/* Glowing Dial Face */}
        <circle cx={0} cy={0} r={112} fill="#12274A" stroke="#38BDF8" strokeWidth={2} opacity={0.95} />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={-96}
            x2={0}
            y2={deg % 90 === 0 ? -80 : -88}
            stroke="#7DD3FC"
            strokeWidth={deg % 90 === 0 ? 3.5 : 2}
            transform={`rotate(${deg})`}
          />
        ))}
        {/* Rewinding Watch Hands */}
        <line x1={0} y1={0} x2={0} y2={-62} stroke="#E0F2FE" strokeWidth={4.5} transform={`rotate(${-t * 160})`} />
        <line x1={0} y1={0} x2={0} y2={-86} stroke="#38BDF8" strokeWidth={2.8} transform={`rotate(${-t * 420})`} />
        <circle cx={0} cy={0} r={7} fill="#E0F2FE" />

        {/* Articulated Hinged Lid (with fixed crack on bottom-right) */}
        <g transform={`translate(-134, 0) scale(${1 - openProg * 0.72}, 1) translate(134, 0)`}>
          <circle cx={0} cy={0} r={136} fill="url(#bronzeMetal)" stroke={INK_DARK} strokeWidth={3.5} opacity={0.96} />
          <circle cx={0} cy={0} r={108} fill="none" stroke="#5C4323" strokeWidth={2} />
          {/* FIXED CONTINUITY CRACK: bottom-right of watch lid */}
          <path d="M 46 54 L 74 78 L 68 96 L 94 106" fill="none" stroke={INK_DARK} strokeWidth={3} />
          <path d="M 74 78 L 96 74" fill="none" stroke={INK_DARK} strokeWidth={2} />
        </g>
      </g>

      {/* Rewind Title Card Reveal */}
      {titleAlpha > 0.02 && (
        <g opacity={titleAlpha}>
          <rect x={0} y={0} width={1280} height={720} fill="#091C42" opacity={0.84 * titleAlpha} />
          <circle cx={960} cy={360} r={260} fill="none" stroke="#38BDF8" strokeWidth={1.2} opacity={0.28} />
          <circle cx={960} cy={360} r={185} fill="none" stroke="#38BDF8" strokeWidth={1.2} opacity={0.22} />
          <text x={150} y={265} fill="#7DD3FC" fontSize={22} fontWeight={600} fontFamily="Microsoft YaHei" letterSpacing={3}>
            五次重生，每次都以为能发财。
          </text>
          <text x={150} y={355} fill="#FFFFFF" fontSize={64} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={4}>
            重生之回到40年前做医美
          </text>
          <rect x={150} y={388} width={120} height={5} fill="#38BDF8" />
          <text x={150} y={435} fill="#B8D4E3" fontSize={20} fontWeight={600} fontFamily="Microsoft YaHei" letterSpacing={5}>
            1987  /  1994  /  1997  /  2002  /  2009  /  2026
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Hero ECU 2: 2009 Black Landline Ringing + Red-Stamped Refund Forms + Cold Teacup
 */
export const EcuLandlineRefunds2009: React.FC<{ t: number }> = ({ t }) => {
  const ringing = t < 2.3;
  const vibX = ringing ? Math.sin(t * 58) * 3.5 : 0;
  const handReach = Math.min(1, Math.max(0, (t - 2.0) / 1.1));

  return (
    <g>
      <defs>
        <radialGradient id="deskSpot2009" cx="52%" cy="48%" r="58%">
          <stop offset="0%" stopColor="#B8D4E3" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0D1827" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1280} height={720} fill="#142235" />
      <rect x={0} y={0} width={1280} height={720} fill="url(#deskSpot2009)" />

      {/* Scattered Refund Application Forms */}
      <g transform="translate(210, 290) rotate(-9)" stroke={INK_PRIMARY} strokeWidth={2.5}>
        <rect x={0} y={0} width={310} height={240} fill={PAPER_LIGHT} />
        <text x={24} y={46} fill={INK_PRIMARY} fontSize={24} fontWeight={800} fontFamily="Microsoft YaHei" stroke="none">
          客户退款申请单
        </text>
        <line x1={24} y1={66} x2={284} y2={66} stroke={INK_PRIMARY} strokeWidth={2} />
        <line x1={24} y1={104} x2={240} y2={104} stroke={INK_PRIMARY} strokeWidth={1.6} opacity={0.65} />
        <line x1={24} y1={138} x2={260} y2={138} stroke={INK_PRIMARY} strokeWidth={1.6} opacity={0.65} />
        {/* Red urgent stamp */}
        <circle cx={232} cy={176} r={34} fill="none" stroke="#B83B3B" strokeWidth={3.5} />
        <text x={232} y={183} textAnchor="middle" fill="#B83B3B" fontSize={18} fontWeight={900} fontFamily="Microsoft YaHei" stroke="none">
          待退款
        </text>
      </g>

      {/* Cold Teacup with Settled Tea Leaves */}
      <g transform="translate(960, 445)" stroke={INK_PRIMARY} strokeWidth={2.6}>
        <ellipse cx={0} cy={38} rx={58} ry={22} fill="#1A2B40" opacity={0.5} stroke="none" />
        <path d="M -46 -58 L 46 -58 L 36 32 Q 0 44 -36 32 Z" fill="#9BB8C9" opacity={0.65} />
        <ellipse cx={0} cy={-38} rx={42} ry={10} fill="#7B6B43" opacity={0.7} />
        {/* Settled leaves at bottom */}
        <ellipse cx={-8} cy={22} rx={12} ry={5} fill="#3B3A26" stroke="none" />
        <ellipse cx={12} cy={26} rx={10} ry={4} fill="#3B3A26" stroke="none" />
        <ellipse cx={0} cy={-58} rx={46} ry={12} fill="none" stroke={INK_PRIMARY} strokeWidth={2.6} />
      </g>

      {/* Black Landline Phone */}
      <g transform={`translate(${640 + vibX}, 385)`} stroke={INK_DARK} strokeWidth={3.2}>
        <path d="M -140 95 L -115 -55 L 115 -55 L 140 95 Z" fill="#1E2530" />
        {/* Keypad */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={-54 + c * 38}
              y={-18 + r * 28}
              width={26}
              height={18}
              rx={3}
              fill="#354152"
              stroke={INK_DARK}
              strokeWidth={1.8}
            />
          ))
        )}
        {/* Handset lifted slightly by handReach */}
        <g transform={`translate(0, ${-68 - handReach * 75}) rotate(${handReach * -14})`}>
          <path
            d="M -160 12 Q -160 -36 -80 -42 L 80 -42 Q 160 -36 160 12 L 128 32 L 92 22 L 88 -4 L -88 -4 L -92 22 L -128 32 Z"
            fill="#141922"
            stroke="#06090F"
            strokeWidth={3}
          />
        </g>

        {/* Comic Ringing Shockwave Arcs */}
        {ringing && (
          <g fill="none" stroke="#B8D4E3" strokeWidth={3.5} opacity={0.85}>
            <path d="M -185 -68 Q -210 -95 -182 -125" />
            <path d="M -205 -58 Q -238 -95 -202 -136" opacity={0.55} />
            <path d="M 185 -68 Q 210 -95 182 -125" />
            <path d="M 205 -58 Q 238 -95 202 -136" opacity={0.55} />
          </g>
        )}
      </g>

      {/* A-Kun's Hand Reaching In */}
      {handReach > 0.02 && (
        <g transform={`translate(${940 - handReach * 270}, ${560 - handReach * 270}) rotate(-18)`} stroke={INK_PRIMARY} strokeWidth={3}>
          <path d="M 0 0 L 220 120 L 175 185 L -35 55 Z" fill="#F2F4F7" />
          <path d="M -25 5 Q -60 -20 -82 8 Q -72 34 -44 48 L -10 42 Z" fill={SKIN_BASE} />
        </g>
      )}
    </g>
  );
};

/**
 * Hero ECU 3: Wall Mirror Reflection — A-Kun's Temples Morphing to Silver-Gray
 */
export const EcuMirrorGraying: React.FC<{ t: number; grayStart?: number; speaking?: boolean }> = ({ t, grayStart = 0.25, speaking = false }) => {
  const grayProg = Math.min(1, Math.max(grayStart, grayStart + t * 0.28));
  const blink = Math.sin(t * 1.1) > 0.94 ? 0.14 : 1;

  return (
    <g>
      <defs>
        <radialGradient id="mirrorColdVignette" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#C8DFEB" stopOpacity="0.18" />
          <stop offset="70%" stopColor="#142336" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#070C14" stopOpacity="0.92" />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={1280} height={720} fill="#1A2C40" />

      {/* Mirror Bevel Frame */}
      <rect x={230} y={108} width={820} height={504} fill="#8DAAB9" stroke={INK_DARK} strokeWidth={8} />
      <rect x={246} y={124} width={788} height={472} fill="#253C52" stroke="#D9ECF5" strokeWidth={2} opacity={0.85} />

      {/* Close-up Face in Mirror (100% same locked square-lean proportions) */}
      <g transform="translate(640, 485) scale(2.55)" strokeLinejoin="round" strokeLinecap="round">
        {/* Rounded Shoulders, Shirt Collar & Loosened Tie */}
        <path d="M -96 50 L -72 -6 Q -62 -18 -36 -18 L 36 -18 Q 62 -18 72 -6 L 96 50 Z" fill="#E8ECEF" stroke={INK_PRIMARY} strokeWidth={1.6} />
        <path d="M -22 -18 L -10 2 L 0 -6 L 10 2 L 22 -18" fill="#F6F7F9" stroke={INK_PRIMARY} strokeWidth={1.4} />
        <path d="M -6 -6 L 6 -6 L 9 50 L -9 50 Z" fill="#1E2D45" stroke={INK_PRIMARY} strokeWidth={1.3} />

        {/* Neck */}
        <path d="M -15 -10 L -14 -30 L 14 -30 L 15 -10 Z" fill={SKIN_SHADOW} stroke={INK_PRIMARY} strokeWidth={1.5} />

        {/* Ears */}
        <ellipse cx={-35} cy={-64} rx={6} ry={11} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={1.5} />
        <ellipse cx={35} cy={-64} rx={6} ry={11} fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={1.5} />

        {/* Square-Lean Face */}
        <path d="M -33 -98 L 33 -98 L 34 -52 L 23 -24 Q 0 -16 -23 -24 L -34 -52 Z" fill={SKIN_BASE} stroke={INK_PRIMARY} strokeWidth={1.8} />
        <path d="M -33 -96 L -12 -96 L -16 -26 L -23 -24 L -34 -52 Z" fill={SKIN_SHADOW} opacity={0.48} />

        {/* Hair */}
        <path
          d="M -36 -72 Q -39 -110 -18 -118 Q 4 -122 26 -114 Q 39 -106 36 -70 Q 30 -90 14 -94 Q -10 -98 -28 -88 Z"
          fill={INK_DARK}
          stroke={INK_PRIMARY}
          strokeWidth={1.6}
        />

        {/* Animated Graying Temples (Fine comic silver ink streaks at temples) */}
        <g opacity={grayProg}>
          <path d="M -34 -72 L -29 -86 M -31 -68 L -25 -82 M -35 -64 L -31 -74" stroke="#E2E8F0" strokeWidth={2.1} fill="none" />
          <path d="M 34 -72 L 29 -86 M 31 -68 L 25 -82 M 35 -64 L 31 -74" stroke="#E2E8F0" strokeWidth={2.1} fill="none" />
        </g>

        {/* Brows & Shocked/Weary Eyes */}
        <path d="M -23 -76 L -7 -79" stroke={INK_DARK} strokeWidth={2.2} fill="none" />
        <path d="M 7 -79 L 23 -76" stroke={INK_DARK} strokeWidth={2.2} fill="none" />
        <g transform={`translate(-15, -67) scale(1, ${blink})`}>
          <ellipse cx={0} cy={0} rx={6.5} ry={3.8} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.2} />
          <circle cx={0} cy={0} r={2.2} fill={INK_DARK} />
        </g>
        <g transform={`translate(15, -67) scale(1, ${blink})`}>
          <ellipse cx={0} cy={0} rx={6.5} ry={3.8} fill={PAPER_LIGHT} stroke={INK_PRIMARY} strokeWidth={1.2} />
          <circle cx={0} cy={0} r={2.2} fill={INK_DARK} />
        </g>
        <path d="M 0 -67 L -2 -49 L 5 -48" fill="none" stroke={INK_PRIMARY} strokeWidth={1.3} />
        <ComicMouth x={0} y={-36} t={t} speaking={speaking} mood="worried" inkColor={INK_PRIMARY} scale={0.92} seed={5} />
      </g>

      {/* Diagonal Glass Glint & Vignette */}
      <polygon points="246,124 470,124 246,430" fill="#E6F4FA" opacity={0.14} />
      <rect x={0} y={0} width={1280} height={720} fill="url(#mirrorColdVignette)" />
    </g>
  );
};

/**
 * Hero ECU 4: 2002 CRT Screen — Native Vector Ad Copy Typing & Backspacing Loop
 */
export const EcuCrtAdCopy2002: React.FC<{ t: number }> = ({ t }) => {
  const s1 = "美丽人生，从此开始。";
  const s2 = "专业整形，改变人生。";
  let shown = "";
  if (t < 1.1) {
    shown = s1.slice(0, Math.min(s1.length, Math.floor(t * 11)));
  } else if (t < 1.9) {
    const rem = Math.max(0, s1.length - Math.floor((t - 1.1) * 14));
    shown = s1.slice(0, rem);
  } else if (t < 3.0) {
    shown = s2.slice(0, Math.min(s2.length, Math.floor((t - 1.9) * 11)));
  } else if (t < 3.85) {
    const rem = Math.max(0, s2.length - Math.floor((t - 3.0) * 14));
    shown = s2.slice(0, rem);
  } else {
    shown = "";
  }
  const cursorOn = Math.floor(t * 2.6) % 2 === 0;

  return (
    <g>
      <rect x={0} y={0} width={1280} height={720} fill="#081120" />
      {/* Thick Beige/White CRT Bezel */}
      <rect x={150} y={95} width={980} height={530} rx={28} fill="#CFCBC0" stroke={INK_DARK} strokeWidth={6} />
      <rect x={190} y={132} width={900} height={456} rx={14} fill="#14294A" stroke={INK_DARK} strokeWidth={4} />

      {/* 2002 Classic Gray Document Window (absolute coords for clean VF02 + Remotion parity) */}
      <rect x={230} y={165} width={820} height={390} fill="#E6E9EF" stroke={INK_DARK} strokeWidth={3} />
      <rect x={230} y={165} width={820} height={38} fill="#1E4E9C" stroke={INK_DARK} strokeWidth={2} />
      <rect x={1016} y={173} width={22} height={22} fill="#CBD5E1" stroke={INK_DARK} strokeWidth={1.5} />
      <text x={248} y={191} fill="#FFFFFF" fontSize={18} fontWeight={700} fontFamily="Microsoft YaHei">
        广告投放方案_终稿_改6.doc - 文档编辑
      </text>
      <rect x={258} y={221} width={764} height={310} fill="#FFFFFF" stroke="#9BA6B5" strokeWidth={2} />
      <text x={298} y={341} fill="#0E1A33" fontSize={44} fontWeight={800} fontFamily="Microsoft YaHei">
        {shown}
        {cursorOn ? "｜" : ""}
      </text>
      <text x={298} y={413} fill="#64748B" fontSize={18} fontFamily="Microsoft YaHei">
        {t >= 3.85 ? "（空白文档 · 未敲下确定键）" : "2002年春季报纸 / 户外广告主标题草稿"}
      </text>

      {/* Subtle CRT Scanlines + Blue Glow */}
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1={190} y1={142 + i * 19} x2={1090} y2={142 + i * 19} stroke="#0B1930" strokeWidth={1.5} opacity={0.22} />
      ))}
      <rect x={190} y={132} width={900} height={456} rx={14} fill="#2C7BE5" opacity={0.1} />
    </g>
  );
};
