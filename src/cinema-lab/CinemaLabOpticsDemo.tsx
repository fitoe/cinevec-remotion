import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import {
  CinemaOpticsLayer,
  RackFocusPlane,
  evaluateAdvancedCamera,
} from "@cinevec/engine";

export const CINEMA_LAB_FRAMES = 120; // 5.0s @ 24fps

/**
 * Option 1 Prototype: 2D Pure-Vector + CinemaOptics (Rack Focus + God Rays + Halation +
 * Anamorphic Flare + 35mm Film Grain + Dolly Zoom + @remotion/motion-blur 180° Shutter Blur)
 */
const OpticsMirrorScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / 24;

  // Rack Focus: starts focused on Magic Mirror (depth=0.25), smoothly pulls focus to Queen (depth=1.0)
  const focusDepth = interpolate(frame, [0, 32, 68, 120], [0.22, 0.22, 1.0, 1.0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle Hitchcock Dolly-Zoom feel across depth planes
  const cam = evaluateAdvancedCamera({
    frame,
    durationInFrames,
    mode: "dolly_zoom",
    intensity: 0.72,
  });

  const mirrorPulse = 0.85 + 0.15 * Math.sin(t * 2.8);
  const flameFlicker = 0.92 + 0.08 * Math.sin(t * 14.3);
  const armRaise = interpolate(frame, [20, 75], [-6, -24], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const capeSway = Math.sin(t * 2.1) * 5;

  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="noir_gothic"
      grain={0.09}
      godRays={0.72}
      lightX={620}
      lightY={80}
      rayColor="#88d4ff"
      halationColor="#ffbe6b"
      halation={0.55}
      anamorphicFlare={0.48}
      flareColor="#5fd4ff"
      vignette={0.62}
      bokehCount={22}
    >
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <linearGradient id="labWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09071a" />
            <stop offset="52%" stopColor="#1b123a" />
            <stop offset="100%" stopColor="#2e1848" />
          </linearGradient>
          <radialGradient id="labMirrorGlow" cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#d8fbff" />
            <stop offset="35%" stopColor="#46c8ff" />
            <stop offset="78%" stopColor="#0c3a6e" />
            <stop offset="100%" stopColor="#050b1f" />
          </radialGradient>
          <radialGradient id="labCandleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd788" stopOpacity={0.78 * flameFlicker} />
            <stop offset="45%" stopColor="#ff8e3c" stopOpacity={0.22 * flameFlicker} />
            <stop offset="100%" stopColor="#ff8e3c" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="labFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#140c29" />
            <stop offset="100%" stopColor="#06040e" />
          </linearGradient>
        </defs>

        <g transform={`translate(640,360) rotate(${cam.rollDeg.toFixed(2)}) translate(-640,-360)`}>
          {/* DEPTH PLANE 0 (Far Background: Gothic Wall + Stained Glass Rose Window) */}
          <RackFocusPlane
            planeDepth={0.0}
            focusDepth={focusDepth}
            aperture={9.5}
            transform={`translate(640,360) scale(${cam.bgScale.toFixed(4)}) translate(-640,-360)`}
          >
            <rect x={-120} y={-80} width={1520} height={880} fill="url(#labWall)" />
            {/* Gothic Vaulted Arches */}
            <path d="M 80,620 L 80,140 Q 220,20 360,140 L 360,620 Z" fill="#120c29" opacity={0.7} />
            <path d="M 920,620 L 920,140 Q 1060,20 1200,140 L 1200,620 Z" fill="#120c29" opacity={0.7} />
            {/* Stained Glass Rose Window */}
            <g transform="translate(610, 260)" opacity={0.85}>
              <circle r={190} fill="#140e30" stroke="#2c2454" strokeWidth={8} />
              {Array.from({ length: 12 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx={0}
                  cy={-110}
                  rx={16}
                  ry={58}
                  fill={i % 3 === 0 ? "#4f98d8" : i % 3 === 1 ? "#8b5fbf" : "#d49b54"}
                  opacity={0.48}
                  transform={`rotate(${i * 30})`}
                />
              ))}
              <circle r={44} fill="#50b8ff" opacity={0.28} />
            </g>
            {/* Reflective Obsidian Floor */}
            <rect x={-120} y={595} width={1520} height={220} fill="url(#labFloor)" />
          </RackFocusPlane>

          {/* DEPTH PLANE 0.25 (Mid-Back: Enchanted Magic Mirror + Floor Reflection) */}
          <RackFocusPlane
            planeDepth={0.25}
            focusDepth={focusDepth}
            aperture={8.5}
            transform={`translate(640,360) scale(${((cam.bgScale + cam.midScale) * 0.5).toFixed(4)}) translate(-640,-360)`}
          >
            {/* Floor Mirror Reflection */}
            <ellipse cx={910} cy={635} rx={125} ry={22} fill="#3cc4ff" opacity={0.22 * mirrorPulse} />
            {/* Ornate Golden Frame */}
            <path
              d="M 815,175 Q 910,125 1005,175 L 1018,548 L 802,548 Z"
              fill="#0b1024"
              stroke="#f2c464"
              strokeWidth={9}
            />
            <path
              d="M 830,190 Q 910,148 990,190 L 1000,534 L 820,534 Z"
              fill="url(#labMirrorGlow)"
              opacity={mirrorPulse}
            />
            {/* Ethereal Spirit Mist inside Mirror */}
            <ellipse cx={910} cy={355} rx={52} ry={110} fill="#e4fcff" opacity={0.32 * mirrorPulse} />
          </RackFocusPlane>

          {/* DEPTH PLANE 1.0 (Hero Subject: Wicked Queen Sculpted Silhouette with Rim Light) */}
          <RackFocusPlane
            planeDepth={1.0}
            focusDepth={focusDepth}
            aperture={8.5}
            transform={`translate(640,360) scale(${cam.midScale.toFixed(4)}) translate(-640,-360)`}
          >
            {/* Contact Shadow on Floor */}
            <ellipse cx={420} cy={612} rx={92} ry={14} fill="#020108" opacity={0.82} />
            {/* Flowing Cloak with secondary sway */}
            <path
              d={`M 398,392 Q ${335 + capeSway},505 ${278 + capeSway * 1.4},612 L 420,612 L 428,395 Z`}
              fill="#0a0814"
              stroke="#f2b866"
              strokeWidth={2.5}
            />
            {/* Sculpted Gown */}
            <path
              d="M 396,392 L 434,394 L 468,610 L 368,610 Z"
              fill="#070610"
              stroke="#68d2ff"
              strokeWidth={2.4}
            />
            {/* Gesturing Arm toward Mirror */}
            <g transform={`translate(425, 412) rotate(${armRaise.toFixed(1)})`}>
              <path d="M 0,0 L 82,12 L 80,24 L -2,14 Z" fill="#070610" stroke="#76daff" strokeWidth={2.2} />
            </g>
            {/* Head + Regal Profile + Crown */}
            <path
              d="M 392,356 C 392,332 426,332 428,354 L 436,362 L 426,368 C 425,382 404,386 396,380 Z"
              fill="#070610"
              stroke="#76daff"
              strokeWidth={2.2}
            />
            <polygon
              points="388,340 392,306 404,328 414,300 422,328 434,310 432,340"
              fill="#140f1e"
              stroke="#ffd470"
              strokeWidth={2.8}
            />
          </RackFocusPlane>

          {/* DEPTH PLANE 1.55 (Extreme Foreground: Candelabra Silhouette + Warm Halation) */}
          <RackFocusPlane
            planeDepth={1.55}
            focusDepth={focusDepth}
            aperture={6.5}
            transform={`translate(640,360) scale(${cam.fgScale.toFixed(4)}) translate(-640,-360)`}
          >
            <circle cx={175} cy={385} r={165} fill="url(#labCandleGlow)" />
            <path d="M 175,640 L 175,410 M 120,425 Q 175,480 230,425" stroke="#d49c48" strokeWidth={6} fill="none" />
            <rect x={169} y={365} width={12} height={48} rx={3} fill="#fff4d4" />
            <rect x={115} y={388} width={10} height={38} rx={3} fill="#fff4d4" />
            <rect x={225} y={388} width={10} height={38} rx={3} fill="#fff4d4" />
            {/* Flickering Flames */}
            <ellipse cx={175} cy={352} rx={6} ry={14 * flameFlicker} fill="#fff8c8" />
            <ellipse cx={120} cy={376} rx={5} ry={11 * flameFlicker} fill="#ffe08a" />
            <ellipse cx={230} cy={376} rx={5} ry={11 * flameFlicker} fill="#ffe08a" />
          </RackFocusPlane>
        </g>
      </svg>
    </CinemaOpticsLayer>
  );
};

export const CinemaLabOpticsDemo: React.FC = () => {
  return (
    <AbsoluteFill>
      <CameraMotionBlur shutterAngle={180} samples={6}>
        <OpticsMirrorScene />
      </CameraMotionBlur>
    </AbsoluteFill>
  );
};
