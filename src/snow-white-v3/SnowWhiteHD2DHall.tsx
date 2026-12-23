import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Stage25D } from "@cinevec/engine";

function makeQueenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 768);

  // Flowing Cloak
  ctx.beginPath();
  ctx.moveTo(250, 240);
  ctx.quadraticCurveTo(125, 480, 42, 740);
  ctx.lineTo(295, 740);
  ctx.lineTo(300, 250);
  ctx.closePath();
  ctx.fillStyle = "#0a0716";
  ctx.fill();
  ctx.strokeStyle = "#f2b866";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Gown
  ctx.beginPath();
  ctx.moveTo(246, 245);
  ctx.lineTo(320, 252);
  ctx.lineTo(382, 740);
  ctx.lineTo(202, 740);
  ctx.closePath();
  ctx.fillStyle = "#070612";
  ctx.fill();
  ctx.strokeStyle = "#68d8ff";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Arms
  ctx.beginPath();
  ctx.moveTo(302, 286);
  ctx.lineTo(448, 252);
  ctx.lineTo(452, 276);
  ctx.lineTo(304, 318);
  ctx.closePath();
  ctx.fillStyle = "#070612";
  ctx.fill();
  ctx.strokeStyle = "#7ce0ff";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Head + Crown
  ctx.beginPath();
  ctx.arc(280, 192, 42, 0, Math.PI * 2);
  ctx.fillStyle = "#070612";
  ctx.fill();
  ctx.strokeStyle = "#7ce0ff";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(238, 162);
  ctx.lineTo(246, 94);
  ctx.lineTo(268, 138);
  ctx.lineTo(286, 80);
  ctx.lineTo(302, 138);
  ctx.lineTo(324, 100);
  ctx.lineTo(320, 162);
  ctx.closePath();
  ctx.fillStyle = "#181024";
  ctx.fill();
  ctx.strokeStyle = "#ffd670";
  ctx.lineWidth = 7;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeRoseWindowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);
  ctx.translate(256, 256);

  ctx.beginPath();
  ctx.arc(0, 0, 232, 0, Math.PI * 2);
  ctx.fillStyle = "#120c2c";
  ctx.fill();
  ctx.strokeStyle = "#3a2e6a";
  ctx.lineWidth = 14;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    ctx.beginPath();
    ctx.ellipse(0, -135, 22, 74, 0, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 3 === 0 ? "rgba(86,184,255,0.72)" : i % 3 === 1 ? "rgba(164,104,232,0.68)" : "rgba(244,180,88,0.68)";
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(130, 224, 255, 0.72)";
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * True 3D Hybrid Hero Shot for Snow White v3:
 * Real Three.js HD-2D Gothic Mirror Hall (orbit_push 3D camera, reflective floor,
 * volumetric light cone, flickering candlelight, glowing mirror, 3D dust motes)
 * composited through @cinevec/engine <CinemaOpticsLayer>.
 */
export const SnowWhiteHD2DHall: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const queenTex = useMemo(() => makeQueenTexture(), []);
  const roseTex = useMemo(() => makeRoseWindowTexture(), []);

  const candleIntensity = 18 + Math.sin(t * 14) * 3.2;
  const mirrorIntensity = 16 + Math.sin(t * 2.6) * 4.5;

  return (
    <Stage25D
      backgroundColor="#070512"
      fogColor="#0b071e"
      fogDensity={0.082}
      camera={{ preset: "orbit_push", fov: 42 }}
      dustCount={46}
      dustColors={["#ffd480", "#78dcff"]}
      optics={{
        lut: "noir_gothic",
        grain: 0.085,
        godRays: 0.62,
        lightX: 620,
        lightY: 85,
        rayColor: "#84d6ff",
        halationColor: "#ffbe6b",
        halation: 0.48,
        anamorphicFlare: 0.46,
        flareColor: "#5cd8ff",
        vignette: 0.56,
        bokehCount: 16,
      }}
    >
      <ambientLight intensity={0.35} color="#3a2a6b" />
      <spotLight position={[0, 7.2, -2.5]} angle={0.58} penumbra={0.85} intensity={58} color="#7ec8ff" castShadow />
      <pointLight position={[-3.0, 2.0, 1.8]} intensity={candleIntensity} distance={10} color="#ffaa4c" />
      <pointLight position={[2.0, 2.0, -0.6]} intensity={mirrorIntensity} distance={12} color="#3ec8ff" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#0e0920" metalness={0.78} roughness={0.22} />
      </mesh>

      <mesh position={[0, 3.2, -5.2]}>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#140d2e" roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.2, -5.05]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial map={roseTex} transparent />
      </mesh>

      <mesh position={[0.1, 2.5, -2.6]} rotation={[0.38, 0, 0]}>
        <coneGeometry args={[2.9, 6.2, 24, 1, true]} />
        <meshBasicMaterial
          color="#6cc4ff"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {[-4.2, 4.2].map((px, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[px, 3.2, -2.8]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 6.8, 0.72]} />
            <meshStandardMaterial color="#1b1238" roughness={0.65} metalness={0.2} />
          </mesh>
          <mesh position={[px * 1.15, 3.2, 1.6]} castShadow receiveShadow>
            <boxGeometry args={[0.8, 6.8, 0.8]} />
            <meshStandardMaterial color="#120b28" roughness={0.7} />
          </mesh>
        </React.Fragment>
      ))}

      <group position={[2.0, 2.05, -1.2]} rotation={[0, -0.34, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.95, 3.55, 0.16]} />
          <meshStandardMaterial color="#d8a244" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[1.68, 3.25]} />
          <meshStandardMaterial
            color="#3ac8ff"
            emissive="#4ad8ff"
            emissiveIntensity={1.65 + Math.sin(t * 2.6) * 0.35}
            roughness={0.12}
            metalness={0.4}
          />
        </mesh>
      </group>

      <mesh position={[-1.15, 1.52 + Math.sin(t * 2.2) * 0.025, 0.95]} rotation={[0, 0.18, 0]} castShadow>
        <planeGeometry args={[2.1, 3.15]} />
        <meshStandardMaterial map={queenTex} transparent alphaTest={0.08} side={THREE.DoubleSide} roughness={0.45} metalness={0.15} />
      </mesh>
    </Stage25D>
  );
};
