import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CinemaOpticsLayer, FullBodyRig } from "@cinevec/engine";

export const FULLBODY_RIG_DEMO_FRAMES = 72;

export const FullBodyRigDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const groundY = 615;

  return (
    <AbsoluteFill>
      <CinemaOpticsLayer
        frame={frame}
        lut="retro_1987"
        grain={0.07}
        godRays={0.45}
        lightX={280}
        lightY={60}
        rayColor="#ffe6b0"
        halationColor="#ffd280"
        halation={0.32}
        anamorphicFlare={0.18}
        flareColor="#ffe0a0"
        vignette={0.42}
        bokehCount={10}
      >
        <svg viewBox="0 0 1280 720" width="100%" height="100%">
          {/* Retro 1987 Street Stage */}
          <rect width="1280" height="720" fill="#d8c494" />
          <rect x={40} y={135} width={280} height={385} fill="#8a7e68" stroke="#242b38" strokeWidth={2.5} />
          <rect x={340} y={165} width={350} height={355} fill="#8e836e" stroke="#242b38" strokeWidth={2.5} />
          <rect x={710} y={145} width={290} height={375} fill="#837863" stroke="#242b38" strokeWidth={2.5} />
          <rect x={1020} y={175} width={230} height={345} fill="#8d826c" stroke="#242b38" strokeWidth={2.5} />
          {/* Sidewalk & Road */}
          <rect x={0} y={520} width={1280} height={200} fill="#6f6656" />
          <line x1={0} y1={520} x2={1280} y2={520} stroke="#242b38" strokeWidth={3} />
          <line x1={0} y1={615} x2={1280} y2={615} stroke="#9b917d" strokeWidth={2} strokeDasharray="18 14" />

          {/* Character 1: 阿焜 (offer flyer, facing right — ALL 4 limbs + grounded shoes!) */}
          <FullBodyRig
            x={330}
            groundY={groundY}
            facing={1}
            t={t}
            action="offer"
            scale={1.08}
            speaking={0.85}
            handProp={
              <g transform="rotate(-14)">
                <rect x={0} y={-22} width={32} height={40} rx={2} fill="#f8f4e8" stroke="#1c2432" strokeWidth={2} />
                <line x1={6} y1={-12} x2={24} y2={-12} stroke="#1c2432" strokeWidth={2} />
                <line x1={6} y1={-4} x2={22} y2={-4} stroke="#1c2432" strokeWidth={2} />
                <line x1={6} y1={4} x2={20} y2={4} stroke="#1c2432" strokeWidth={2} />
              </g>
            }
            skin={{
              name: "akun_1987",
              skinColor: "#f0d4b8",
              hairColor: "#141a28",
              topColor: "#6e7366",
              bottomColor: "#3e4652",
              accentColor: "#e6e0d2",
              shoeColor: "#1c2028",
              garment: "coat",
            }}
          />

          {/* Character 2: 买菜大姐 (talk/idle, facing left — ALL 4 limbs + grounded shoes under skirt!) */}
          <FullBodyRig
            x={640}
            groundY={groundY}
            facing={-1}
            t={t}
            action="talk"
            scale={1.02}
            speaking={0.5}
            skin={{
              name: "auntie_1987",
              skinColor: "#edd0b4",
              hairColor: "#171c29",
              topColor: "#9c875e",
              bottomColor: "#4b4238",
              accentColor: "#f2ece0",
              shoeColor: "#241f1c",
              garment: "dress",
              headgear: "bob_hair",
            }}
          />

          {/* Character 3: 路人行进 (walk cycle — dynamic arm/leg stride, grounded!) */}
          <FullBodyRig
            x={960}
            groundY={groundY}
            facing={-1}
            t={t}
            action="walk"
            scale={1.05}
            skin={{
              name: "passerby_1987",
              skinColor: "#ecd1b5",
              hairColor: "#1a1e2b",
              topColor: "#486078",
              bottomColor: "#2d3848",
              accentColor: "#d8dee8",
              shoeColor: "#1a1d24",
              garment: "pants",
            }}
          />
        </svg>
      </CinemaOpticsLayer>
    </AbsoluteFill>
  );
};
