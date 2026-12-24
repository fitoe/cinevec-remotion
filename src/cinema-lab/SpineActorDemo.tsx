import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate } from "remotion";
import { AtmosphereFX, CinemaOpticsLayer, SpineActor } from "@cinevec/engine";

export const SPINE_ACTOR_DEMO_FRAMES = 96; // 4.0s @ 24fps

/**
 * Minimal Spine Skeleton Verification Demo (`<SpineActor>`).
 * Composites the official `spineboy-pro` skeleton (`walk` / `run` / `jump`)
 * over the Cloudflare Workers AI generated 16:9 moonlit forest cottage backdrop.
 */
export const SpineActorDemo: React.FC = () => {
  const frame = useCurrentFrame();

  // Character walks smoothly across the cottage clearing from left-center to right-center
  const walkX = interpolate(frame, [0, SPINE_ACTOR_DEMO_FRAMES], [360, 820], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Switch animation mid-clip to verify deterministic scrubbing across animations
  const animation = frame < 48 ? "walk" : "run";

  return (
    <CinemaOpticsLayer
      frame={frame}
      lut="kodak2383"
      grain={0.04}
      godRays={0.22}
      lightX={640}
      lightY={-40}
      rayColor="#cfe8ff"
      halation={0.18}
      anamorphicFlare={0}
      vignette={0.34}
      bokehCount={8}
    >
      <AbsoluteFill style={{ backgroundColor: "#0a1020", overflow: "hidden" }}>
        {/* 16:9 Moonlit Forest Cottage Backdrop (Cloudflare Flux-1-Schnell) */}
        <Img
          src={staticFile("assets/snow_white_ai/bg_forest_cottage_16x9.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Grounded contact shadow moving with the Spine actor */}
        <div
          style={{
            position: "absolute",
            left: walkX - 88,
            top: 632,
            width: 176,
            height: 28,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(4,8,18,0.62) 0%, rgba(4,8,18,0) 72%)",
            pointerEvents: "none",
          }}
        />

        {/* Deterministic frame-locked Spine character */}
        <div
          style={{
            position: "absolute",
            left: walkX - 240,
            top: 196,
            width: 480,
            height: 480,
            pointerEvents: "none",
          }}
        >
          <SpineActor
            skeletonUrl={staticFile("spine/spineboy/spineboy-pro.json")}
            atlasUrl={staticFile("spine/spineboy/spineboy-pma.atlas")}
            animation={animation}
            facing={1}
            scale={0.48}
            speed={1.0}
            loop
            width={480}
            height={480}
            groundPadding={34}
          />
        </div>

        {/* Subtle fireflies atmosphere (SVG overlay) */}
        <svg
          viewBox="0 0 1280 720"
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <AtmosphereFX preset="fireflies" t={frame / 24} count={24} opacity={0.72} />
        </svg>

        {/* Minimal debug HUD badge in top-left corner */}
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 18,
            padding: "6px 12px",
            borderRadius: 6,
            background: "rgba(8, 12, 24, 0.72)",
            border: "1px solid rgba(180, 215, 255, 0.25)",
            color: "#e6f1ff",
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: 13,
            letterSpacing: "0.02em",
          }}
        >
          SpineActor Demo · spineboy-pro · anim: <strong>{animation}</strong> · frame {frame}
        </div>
      </AbsoluteFill>
    </CinemaOpticsLayer>
  );
};
