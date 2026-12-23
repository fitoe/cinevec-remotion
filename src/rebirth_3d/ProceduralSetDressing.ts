/**
 * Procedural Rich 3D Cinema Set Dressing & CanvasTexture PBR Material Upgrade (`src/rebirth_3d/ProceduralSetDressing.ts`)
 *
 * Transforms bare untextured block stages into detailed, atmospheric Chinese cinema sets:
 *   1. Upgrades existing GLB stage materials with procedural CanvasTextures:
 *      - `stage_2009_clinic`: Tames glaring white `lightbox_glow` into a frosted clinic feature wall ("坤美医疗美容 · 2009"),
 *        adds marble tile floor grid, window Venetian blinds casting nocturnal light slats, scattered refund sheets, tea mug, practical desk lamp.
 *      - `stage_2026_office`: Adds glowing Hangzhou Qianjiang CBD skyscraper windows textures, glowing dual-monitor BI analytics charts,
 *        walnut executive desk wood grain, warm brass desk lamp, espresso cup.
 *      - `stage_1987_street`: Authentic Chinese 1980s vintage hand-painted shop signboards (`红星理发店`, `国营百货商店`, `新华书店`,
 *        `上海服装店`, `便民早点铺`, `人民照相馆`), weathered red-brick facade texture, asphalt road with lane markings & damp reflections,
 *        rotating red-white-blue barber pole, overhead utility wires, parked & moving 1980s Flying-Pigeon 28-inch bicycles, floating golden dust motes!
 *      - `stage_1994_teahouse`: Warm woven tatami/wood plank floor, glowing rice-paper shoji screens with ink bamboo silhouettes,
 *        steaming porcelain teacups, business-plan pages on the tea table, warm hanging lantern point lights.
 *   2. Synthesizes 4 brand-new full 3D stages so ZERO shots ever fall back to an empty black `stageId: null` void:
 *      - `stage_1987_hospital` (Shots 12–13: 1987 public hospital Plastic & Reconstructive Surgery corridor/office, half-green dado wall, eye chart, medical cabinet)
 *      - `stage_1987_rental`   (Shots 14 & 21: Quiet night single-bulb rental room with wooden desk, 1987/1994 wall calendar, enamel mug, warm pools of light)
 *      - `stage_1994_home`     (Shots 18–19 & 23: Warm 1994 Chinese parents' dining room with round wooden table, dishes, thermos flask, vintage CRT TV, framed calligraphy)
 *      - `stage_watch_vortex`  (Shots 02-end, 06, 16, 24: Floating 3D bronze chronometer rings + swirling cyan/gold stardust particle field)
 */
import * as THREE from "three";

export interface DynamicStageUpdaters {
  update: (activeStageId: string | null, tGlobal: number) => void;
}

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function makeWoodTexture(baseHex: string, grainHex: string, repX = 2, repY = 2): THREE.CanvasTexture {
  return makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = grainHex;
      for (let i = 0; i < 140; i++) {
        const y = (i / 140) * h;
        ctx.globalAlpha = 0.12 + (i % 5) * 0.04;
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + Math.sin(i) * 8, w * 0.66, y - Math.cos(i) * 8, w, y + (i % 2 ? 3 : -3));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    repX,
    repY
  );
}

function makeTileTexture(bgHex: string, lineHex: string, repX = 6, repY = 6): THREE.CanvasTexture {
  return makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);
      // Subtle marble vein
      ctx.strokeStyle = lineHex;
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, 40);
      ctx.quadraticCurveTo(120, 110, 230, 195);
      ctx.stroke();
      // Tile border grout
      ctx.globalAlpha = 0.42;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.globalAlpha = 1;
    },
    repX,
    repY
  );
}

function makeBrickTexture(): THREE.CanvasTexture {
  return makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#6e523d";
      ctx.fillRect(0, 0, w, h);
      const rows = 16;
      const cols = 8;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const shade = ((r * 7 + c * 13) % 5) * 6 - 12;
          ctx.fillStyle = `rgb(${128 + shade}, ${86 + shade}, ${62 + shade})`;
          ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
        }
      }
      // Subtle 1980s lime-plaster aging wash at bottom
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(235, 216, 182, 0.18)");
      grad.addColorStop(1, "rgba(60, 48, 36, 0.32)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    3,
    3
  );
}

function makeAsphaltTexture(): THREE.CanvasTexture {
  return makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#2b2d30";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3200; i++) {
        const x = (i * 73) % w;
        const y = (i * 137) % h;
        const v = 34 + (i % 28);
        ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // Faded yellow center dashed lane mark
      ctx.fillStyle = "rgba(226, 192, 108, 0.55)";
      ctx.fillRect(w * 0.485, 40, w * 0.03, 160);
      ctx.fillRect(w * 0.485, 300, w * 0.03, 160);
    },
    1,
    3
  );
}

function makeChineseSignTexture(title: string, sub: string, bgHex: string, fgHex: string, borderHex: string): THREE.CanvasTexture {
  return makeCanvasTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fgHex;
    ctx.font = "bold 64px 'Microsoft YaHei', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, w / 2, h * 0.46);
    ctx.font = "bold 22px 'Microsoft YaHei', sans-serif";
    ctx.globalAlpha = 0.85;
    ctx.fillText(sub, w / 2, h * 0.80);
    ctx.globalAlpha = 1;
  });
}

function buildVintageBicycle(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.35, metalness: 0.75 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, roughness: 0.2, metalness: 0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.85 });

  const rearWheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 10, 28), tireMat);
  rearWheel.position.set(0, 0.36, -0.52);
  rearWheel.rotation.y = Math.PI / 2;
  const rearRim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 8, 24), chromeMat);
  rearRim.position.copy(rearWheel.position);
  rearRim.rotation.y = Math.PI / 2;

  const frontWheel = rearWheel.clone();
  frontWheel.position.set(0, 0.36, 0.52);
  const frontRim = rearRim.clone();
  frontRim.position.copy(frontWheel.position);

  // Diamond tubular frame
  const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 8), frameMat);
  topTube.rotation.x = Math.PI / 2;
  topTube.position.set(0, 0.72, -0.02);

  const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 8), frameMat);
  seatTube.position.set(0, 0.54, -0.28);
  seatTube.rotation.x = -0.22;

  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.68, 8), frameMat);
  downTube.position.set(0, 0.52, 0.14);
  downTube.rotation.x = 0.78;

  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.58, 8), frameMat);
  fork.position.set(0, 0.60, 0.44);
  fork.rotation.x = -0.24;

  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 8), chromeMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 0.90, 0.38);

  const saddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.045, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.7 })
  );
  saddle.position.set(0, 0.82, -0.32);

  g.add(rearWheel, rearRim, frontWheel, frontRim, topTube, seatTube, downTube, fork, handleBar, saddle);
  g.traverse((o: any) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

function makeDustParticles(count: number, span: [number, number, number], colorHex: number, size = 0.032): THREE.Points {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Deterministic Halton-like sequence
    const s1 = ((i * 73 + 19) % 997) / 997 - 0.5;
    const s2 = ((i * 151 + 43) % 991) / 991;
    const s3 = ((i * 223 + 67) % 983) / 983 - 0.5;
    pos[i * 3] = s1 * span[0];
    pos[i * 3 + 1] = 0.25 + s2 * span[1];
    pos[i * 3 + 2] = s3 * span[2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

export function dressAllCinemaStages(
  scene: THREE.Scene,
  stages: Map<string, THREE.Object3D>
): DynamicStageUpdaters {
  const animatedCallbacks: Array<(activeStageId: string | null, t: number) => void> = [];

  // ──────────────────────────────────────────────────────────────────────────
  // 1. Upgrade `stage_2009_clinic` (2am Bankrupt Clinic Reception)
  // ──────────────────────────────────────────────────────────────────────────
  const clinic = stages.get("stage_2009_clinic");
  if (clinic) {
    const clinicLogoTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#101c2e");
      grad.addColorStop(0.5, "#172840");
      grad.addColorStop(1, "#0d1626");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.28)";
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
      ctx.font = "bold 54px 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("坤美医疗美容诊所", w / 2, h * 0.45);
      ctx.font = "24px 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = "rgba(148, 163, 184, 0.48)";
      ctx.fillText("KUNMEI MEDICAL AESTHETICS · EST. 2007", w / 2, h * 0.62);
    });
    const clinicFloorTex = makeTileTexture("#141e2e", "#2b3d59", 7, 7);
    const darkDeskTex = makeWoodTexture("#1e2636", "#0f1520", 2, 1);

    clinic.traverse((o: any) => {
      if (!o.isMesh) return;
      if (o.name === "lightbox_glow") {
        // Replace glaring bright white board behind A-Kun's head with moody frosted clinic feature wall!
        o.material = new THREE.MeshStandardMaterial({
          map: clinicLogoTex,
          emissive: new THREE.Color(0x162c46),
          emissiveMap: clinicLogoTex,
          emissiveIntensity: 0.48,
          roughness: 0.45,
          metalness: 0.2,
        });
      } else if (o.name === "floor") {
        o.material = new THREE.MeshStandardMaterial({ map: clinicFloorTex, roughness: 0.25, metalness: 0.15 });
      } else if (o.name === "desk_top") {
        o.material = new THREE.MeshStandardMaterial({ map: darkDeskTex, roughness: 0.35, metalness: 0.12 });
      } else if (/^fluor_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({
          color: 0xdbeafe,
          emissive: new THREE.Color(0x7dd3fc),
          emissiveIntensity: 1.35,
        });
      }
    });

    // Add scattered refund forms, client folders, porcelain mug & nocturnal desk lamp on `desk_top` (y=0.80, z[-1.05..-0.15])
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
    const redStampPaper = makeCanvasTex(256, 360, (ctx, w, h) => {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#334155";
      for (let i = 0; i < 10; i++) ctx.fillRect(26, 40 + i * 24, w - 52, 4);
      ctx.fillStyle = "#dc2626";
      ctx.font = "bold 36px 'Microsoft YaHei'";
      ctx.fillText("退费申请单", 32, 315);
    });
    const refundMat = new THREE.MeshStandardMaterial({ map: redStampPaper, roughness: 0.85 });
    const sheetOffsets: Array<[number, number, number]> = [
      [-0.48, -0.52, 0.18],
      [-0.32, -0.44, -0.12],
      [-0.62, -0.66, 0.42],
      [0.62, -0.48, -0.25],
      [0.74, -0.65, 0.14],
    ];
    for (let i = 0; i < sheetOffsets.length; i++) {
      const [sx, sz, rot] = sheetOffsets[i];
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.004, 0.29), i % 2 === 0 ? refundMat : paperMat);
      sh.position.set(sx, 0.804 + i * 0.002, sz);
      sh.rotation.y = rot;
      sh.receiveShadow = true;
      clinic.add(sh);
    }

    // Desk banker's lamp on left edge of reception desk (-0.78, 0.80, -0.65)
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb48a3e, roughness: 0.3, metalness: 0.85 });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 16), brassMat);
    lampBase.position.set(-0.78, 0.815, -0.65);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 10), brassMat);
    lampStem.position.set(-0.78, 0.98, -0.65);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.13, 0.11, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x1e3a5f,
        emissive: new THREE.Color(0x38bdf8),
        emissiveIntensity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    lampShade.position.set(-0.74, 1.14, -0.62);
    const clinicPractical = new THREE.PointLight(0x93c5fd, 0.85, 3.2);
    clinicPractical.position.set(-0.72, 1.06, -0.58);
    clinic.add(lampBase, lampStem, lampShade, clinicPractical);

    // Venetian window blinds on right wall (x=+3.65) casting cool moonlight stripes
    const blindMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.35,
    });
    for (let i = 0; i < 14; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 2.2), blindMat);
      slat.position.set(3.65, 1.1 + i * 0.12, -1.2);
      slat.rotation.z = 0.35;
      clinic.add(slat);
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 2. Upgrade `stage_2026_office` (Hangzhou High-Rise CEO Night Office)
  // ──────────────────────────────────────────────────────────────────────────
  const office2026 = stages.get("stage_2026_office");
  if (office2026) {
    const skylineWinTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = "#081224";
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 34; r++) {
        for (let c = 0; c < 12; c++) {
          const lit = ((r * 17 + c * 31) % 7) > 1;
          if (!lit) continue;
          const warm = (r + c) % 3 === 0;
          ctx.fillStyle = warm ? "#fde68a" : "#7dd3fc";
          ctx.globalAlpha = 0.45 + ((r * c) % 5) * 0.1;
          ctx.fillRect(10 + c * 20, 14 + r * 14, 12, 8);
        }
      }
      ctx.globalAlpha = 1;
    });
    const monitorScreenTex = makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#071526";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(30, 240);
      ctx.lineTo(130, 210);
      ctx.lineTo(230, 225);
      ctx.lineTo(340, 140);
      ctx.lineTo(470, 80);
      ctx.stroke();
      ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
      for (let i = 0; i < 8; i++) {
        const bh = 40 + ((i * 37) % 130);
        ctx.fillRect(40 + i * 56, 280 - bh, 34, bh);
      }
    });
    const walnutTex = makeWoodTexture("#2b1d14", "#170e09", 2, 1);
    const darkSlateFloor = makeTileTexture("#0f172a", "#1e293b", 6, 6);

    office2026.traverse((o: any) => {
      if (!o.isMesh) return;
      if (/^skyline_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({
          map: skylineWinTex,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: skylineWinTex,
          emissiveIntensity: 1.15,
          roughness: 0.4,
        });
      } else if (/^mon_(0\.45|-0\.25)$/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({
          map: monitorScreenTex,
          emissive: new THREE.Color(0x7dd3fc),
          emissiveMap: monitorScreenTex,
          emissiveIntensity: 0.95,
          roughness: 0.2,
        });
      } else if (o.name === "exec_desk" || o.name === "exec_return") {
        o.material = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.28, metalness: 0.15 });
      } else if (o.name === "floor") {
        o.material = new THREE.MeshStandardMaterial({ map: darkSlateFloor, roughness: 0.22, metalness: 0.25 });
      } else if (o.name === "window_glass") {
        o.material = new THREE.MeshStandardMaterial({
          color: 0x0f243d,
          transparent: true,
          opacity: 0.18,
          roughness: 0.08,
          metalness: 0.9,
        });
      }
    });

    // Warm architectural desk lamp & porcelain espresso cup (5-star CEO chair is now modeled directly in stage_2026_office.glb!)
    const warmLampLight = new THREE.PointLight(0xffd28a, 1.1, 3.0);
    warmLampLight.position.set(0.88, 1.15, -0.12);
    const lampCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: new THREE.Color(0xfbbf24), emissiveIntensity: 0.8 })
    );
    lampCone.position.set(0.88, 1.18, -0.12);
    const lampRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.40, 10),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 })
    );
    lampRod.position.set(0.92, 0.98, -0.12);
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.036, 0.095, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
    );
    mug.position.set(-0.42, 0.848, -0.22);
    office2026.add(warmLampLight, lampCone, lampRod, mug);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 3. Upgrade `stage_1987_street` (1987/1994 Golden-Age Chinese Street)
  // ──────────────────────────────────────────────────────────────────────────
  const street = stages.get("stage_1987_street");
  if (street) {
    const brickTex = makeBrickTexture();
    const asphaltTex = makeAsphaltTexture();
    const sidewalkTex = makeTileTexture("#7c7260", "#574e3f", 4, 16);

    const signConfigs: Record<string, [string, string, string, string, string]> = {
      sign_0_1: ["红星理发店", "国营美发 · 烫发修面", "#8b1e1e", "#fde68a", "#f59e0b"],
      sign_0_0: ["国营百货商店", "日用百货 · 针棉织品", "#1e3a5f", "#f8fafc", "#93c5fd"],
      sign_0_2: ["新华书店", "XINHUA BOOKSTORE", "#f8fafc", "#b91c1c", "#78350f"],
      sign_1_1: ["春风服装店", "的确良 · 上海时装", "#14532d", "#fef08a", "#d97706"],
      sign_1_0: ["便民早点铺", "豆浆油条 · 阳春面", "#78350f", "#fef3c7", "#fbbf24"],
      sign_1_2: ["人民照相馆", "黑白彩扩 · 标准证件", "#312e81", "#e0e7ff", "#fbbf24"],
    };

    street.traverse((o: any) => {
      if (!o.isMesh) return;
      if (/^bldg_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
      } else if (o.name === "road") {
        o.material = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.62, metalness: 0.08 });
      } else if (/^sidewalk_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.78 });
      } else if (o.name in signConfigs) {
        const [t1, t2, bg, fg, bd] = signConfigs[o.name];
        const stex = makeChineseSignTexture(t1, t2, bg, fg, bd);
        o.material = new THREE.MeshStandardMaterial({ map: stex, roughness: 0.45 });
      } else if (/^shop_win_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({
          color: 0x3b2f22,
          emissive: new THREE.Color(0xffca7a),
          emissiveIntensity: 0.35,
          roughness: 0.15,
          metalness: 0.65,
        });
      }
    });

    // Classic rotating red-white-blue barber pole outside `红星理发店` (`x=-3.95, z=-0.5`)
    const poleTex = makeCanvasTex(128, 256, (ctx, w, h) => {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, w, h);
      for (let i = -4; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#dc2626" : "#2563eb";
        ctx.beginPath();
        ctx.moveTo(0, i * 44);
        ctx.lineTo(w, i * 44 + 44);
        ctx.lineTo(w, i * 44 + 66);
        ctx.lineTo(0, i * 44 + 22);
        ctx.closePath();
        ctx.fill();
      }
    }, 1, 2);
    const barberPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.68, 18),
      new THREE.MeshStandardMaterial({ map: poleTex, roughness: 0.25, metalness: 0.2 })
    );
    barberPole.position.set(-3.88, 1.75, -0.45);
    street.add(barberPole);

    // Parked vintage bicycles along sidewalk + 1 moving background bicycle gliding down the street!
    const parkedBike1 = buildVintageBicycle();
    parkedBike1.position.set(-2.95, 0.08, -2.1);
    parkedBike1.rotation.y = 0.22;
    const parkedBike2 = buildVintageBicycle();
    parkedBike2.position.set(2.95, 0.08, -2.6);
    parkedBike2.rotation.y = -0.35;
    const movingBike = buildVintageBicycle();
    movingBike.position.set(-1.4, 0.08, -5.5);
    street.add(parkedBike1, parkedBike2, movingBike);

    // Overhead utility wires & wooden poles for nostalgic depth silhouette
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x1c1917 });
    for (const wx of [-2.85, -2.72]) {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 14, 6), wireMat);
      wire.rotation.x = Math.PI / 2;
      wire.position.set(wx, 4.35, 0);
      street.add(wire);
    }

    // Floating warm morning dust motes in sunlight
    const streetMotes = makeDustParticles(140, [8.5, 3.8, 10.0], 0xffe8a3, 0.036);
    street.add(streetMotes);

    animatedCallbacks.push((activeId, t) => {
      if (activeId !== "stage_1987_street") return;
      barberPole.rotation.y = t * 2.2;
      // Moving background bicycle glides smoothly far behind main actors (`z = -3.6`)
      const bikeZ = -6.0 + ((t * 1.35) % 12.0);
      movingBike.position.set(1.85, 0.08, bikeZ);
      movingBike.rotation.y = 0;
      streetMotes.rotation.y = Math.sin(t * 0.08) * 0.06;
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 4. Upgrade `stage_1994_teahouse` (Warm 1994 Jiangnan Wooden Teahouse)
  // ──────────────────────────────────────────────────────────────────────────
  const teahouse = stages.get("stage_1994_teahouse");
  if (teahouse) {
    const richTeakTex = makeWoodTexture("#522a14", "#2e1508", 3, 3);
    const floorPlankTex = makeWoodTexture("#3d2212", "#221107", 5, 5);
    const shojiBambooTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ffdfa8");
      g.addColorStop(1, "#e09f52");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Soft ink-wash bamboo stalks silhouette behind paper screen
      ctx.strokeStyle = "rgba(62, 40, 20, 0.22)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(75, h);
      ctx.quadraticCurveTo(92, h * 0.5, 84, 20);
      ctx.moveTo(175, h);
      ctx.quadraticCurveTo(160, h * 0.5, 178, 50);
      ctx.stroke();
    });

    teahouse.traverse((o: any) => {
      if (!o.isMesh) return;
      if (/^(tea_table|stool_top|screen_frame|lattice_)/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({ map: richTeakTex, roughness: 0.35, metalness: 0.08 });
      } else if (o.name === "floor") {
        o.material = new THREE.MeshStandardMaterial({ map: floorPlankTex, roughness: 0.42, metalness: 0.06 });
      } else if (/^screen_paper_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({
          map: shojiBambooTex,
          emissive: new THREE.Color(0xffb454),
          emissiveMap: shojiBambooTex,
          emissiveIntensity: 0.65,
          roughness: 0.6,
        });
      } else if (/^lantern_glow_/.test(o.name)) {
        o.material = new THREE.MeshStandardMaterial({
          color: 0xffedd5,
          emissive: new THREE.Color(0xf59e0b),
          emissiveIntensity: 1.4,
        });
      }
    });

    // Add porcelain teacups & open business plan sheets on `tea_table_top` (y=0.78, z=-0.30)
    const celadonMat = new THREE.MeshStandardMaterial({ color: 0xcbd5c0, roughness: 0.2, metalness: 0.1 });
    for (const [cx, cz] of [
      [-0.34, -0.25],
      [0.36, -0.28],
      [-0.12, -0.58],
    ]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.055, 14), celadonMat);
      cup.position.set(cx, 0.808, cz);
      cup.castShadow = true;
      teahouse.add(cup);
    }
    const planSheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.006, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
    );
    planSheet.position.set(-0.28, 0.784, -0.45);
    planSheet.rotation.y = 0.25;
    const warmLanternPt = new THREE.PointLight(0xffb347, 1.15, 5.5);
    warmLanternPt.position.set(0, 2.2, -0.3);
    teahouse.add(planSheet, warmLanternPt);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 5. NEW Dedicated Stage: `stage_1987_hospital` (Shots 12–13: 1987 Public Hospital Plastic Surgery Dept)
  // ──────────────────────────────────────────────────────────────────────────
  {
    const hosp = new THREE.Group();
    hosp.name = "stage_1987_hospital";
    const dadoWallTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      // Classic 1980s Chinese hospital half-white / half-sage-green oil-painted dado wall with red pinstripe
      ctx.fillStyle = "#ecebe4";
      ctx.fillRect(0, 0, w, h * 0.54);
      ctx.fillStyle = "#6f8c78";
      ctx.fillRect(0, h * 0.54, w, h * 0.46);
      ctx.fillStyle = "#2f4f3e";
      ctx.fillRect(0, h * 0.535, w, 8);
    }, 3, 1);
    const terrazzoTex = makeTileTexture("#9ca39b", "#6b726a", 8, 8);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.08, 7),
      new THREE.MeshStandardMaterial({ map: terrazzoTex, roughness: 0.35 })
    );
    floor.position.set(0, -0.04, 0);
    floor.receiveShadow = true;

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3.6, 0.15),
      new THREE.MeshStandardMaterial({ map: dadoWallTex, roughness: 0.65 })
    );
    backWall.position.set(0, 1.8, -1.65);
    backWall.receiveShadow = true;

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 3.6, 7),
      new THREE.MeshStandardMaterial({ map: dadoWallTex, roughness: 0.65 })
    );
    leftWall.position.set(-3.6, 1.8, 0);

    // Hospital department door & enamel sign ("整形修复外科门诊")
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 2.25, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xd6d3c9, roughness: 0.6 })
    );
    doorFrame.position.set(-1.55, 1.12, -1.55);
    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.85, 0.10),
      new THREE.MeshStandardMaterial({ color: 0x9ec5be, emissive: new THREE.Color(0xcffafe), emissiveIntensity: 0.35, roughness: 0.2 })
    );
    doorGlass.position.set(-1.55, 1.58, -1.54);

    const deptSignTex = makeChineseSignTexture("修复重建外科", "门诊室 · 闲人免进", "#f8fafc", "#1e3a2f", "#b91c1c");
    const deptSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.30, 0.04),
      new THREE.MeshStandardMaterial({ map: deptSignTex, roughness: 0.4 })
    );
    deptSign.position.set(0.05, 2.15, -1.55);

    // Anatomy / surgical chart & wooden consultation bench on right background
    const chartTex = makeCanvasTex(256, 360, (ctx, w, h) => {
      ctx.fillStyle = "#f5f0e1";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#991b1b";
      ctx.font = "bold 26px 'Microsoft YaHei'";
      ctx.fillText("颌面烧伤修复图谱", 26, 62);
      ctx.strokeStyle = "#475569";
      ctx.beginPath();
      ctx.arc(w / 2, 195, 68, 0, Math.PI * 2);
      ctx.stroke();
    });
    const chart = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.94, 0.02),
      new THREE.MeshStandardMaterial({ map: chartTex, roughness: 0.8 })
    );
    chart.position.set(1.45, 1.78, -1.55);

    // Wooden waiting bench against back wall
    const benchWood = new THREE.MeshStandardMaterial({ map: makeWoodTexture("#6b4423", "#3e2410"), roughness: 0.55 });
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.42), benchWood);
    benchSeat.position.set(1.45, 0.46, -1.25);
    const benchBack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.05), benchWood);
    benchBack.position.set(1.45, 0.78, -1.44);

    hosp.add(floor, backWall, leftWall, doorFrame, doorGlass, deptSign, chart, benchSeat, benchBack);
    hosp.visible = false;
    scene.add(hosp);
    stages.set("stage_1987_hospital", hosp);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 6. NEW Dedicated Stage: `stage_1987_rental` (Shots 14 & 21: Quiet Night Single-Bulb Rental Study)
  // ──────────────────────────────────────────────────────────────────────────
  {
    const rental = new THREE.Group();
    rental.name = "stage_1987_rental";
    const plasterTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#3a3026";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 2 ? "rgba(255,235,200,0.03)" : "rgba(20,14,10,0.06)";
        ctx.fillRect((i * 89) % w, (i * 131) % h, 18, 12);
      }
    });
    const woodFloor = makeWoodTexture("#2c1d12", "#180f09", 4, 4);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(6, 0.08, 6),
      new THREE.MeshStandardMaterial({ map: woodFloor, roughness: 0.65 })
    );
    floor.position.set(0, -0.04, 0);
    floor.receiveShadow = true;

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(6, 3.4, 0.15),
      new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.85 })
    );
    backWall.position.set(0, 1.7, -1.85);
    backWall.receiveShadow = true;

    // Moonlit wooden-frame window on back-left wall
    const winGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.25, 0.05),
      new THREE.MeshStandardMaterial({
        color: 0x1e3a5f,
        emissive: new THREE.Color(0x38bdf8),
        emissiveIntensity: 0.35,
        roughness: 0.3,
      })
    );
    winGlow.position.set(-1.15, 1.75, -1.76);
    const winCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.08), new THREE.MeshStandardMaterial({ color: 0x29180d }));
    winCrossH.position.set(-1.15, 1.75, -1.74);
    const winCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.08), new THREE.MeshStandardMaterial({ color: 0x29180d }));
    winCrossV.position.set(-1.15, 1.75, -1.74);

    // Tear-off Chinese wall calendar on back-right wall
    const calTex = makeCanvasTex(256, 340, (ctx, w, h) => {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, w, 90);
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 34px 'Microsoft YaHei'";
      ctx.textAlign = "center";
      ctx.fillText("吉祥如意", w / 2, 58);
      ctx.fillStyle = "#dc2626";
      ctx.font = "bold 92px sans-serif";
      ctx.fillText("18", w / 2, 225);
    });
    const calendar = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.56, 0.02),
      new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.8 })
    );
    calendar.position.set(0.85, 1.78, -1.76);

    // Vintage wooden study desk at `z=0.08, y=0.75` + wooden study chair at `(0, 0.46, -0.48)` so seated A-Kun sits on real wood!
    const deskMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture("#4a2d18", "#2b180b"), roughness: 0.5 });
    const studySeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), deskMat);
    studySeat.position.set(0, 0.46, -0.48);
    const studyBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.05), deskMat);
    studyBack.position.set(0, 0.72, -0.68);
    rental.add(studySeat, studyBack);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.06, 0.62), deskMat);
    deskTop.position.set(0, 0.75, 0.08);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    for (const [lx, lz] of [
      [-0.55, -0.18],
      [0.55, -0.18],
      [-0.55, 0.34],
      [0.55, 0.34],
    ]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), deskMat);
      leg.position.set(lx, 0.37, lz);
      rental.add(leg);
    }

    // Classic white-and-red Chinese enamel mug ("为人民服务" era style) + open notebook pages
    const enamelMug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.043, 0.10, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    enamelMug.position.set(0.36, 0.83, 0.08);
    const redRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.005, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4 })
    );
    redRim.rotation.x = Math.PI / 2;
    redRim.position.set(0.36, 0.88, 0.08);

    const openNotes = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.012, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 })
    );
    openNotes.position.set(-0.05, 0.786, 0.05);

    // Warm hanging tungsten filament bulb overhead (`y=2.05`)
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.1, 6), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    cord.position.set(0.12, 2.55, 0.05);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: new THREE.Color(0xfbbf24), emissiveIntensity: 2.2 })
    );
    bulb.position.set(0.12, 1.98, 0.05);
    const bulbLight = new THREE.PointLight(0xffb84d, 1.6, 4.5);
    bulbLight.position.set(0.12, 1.92, 0.05);

    rental.add(floor, backWall, winGlow, winCrossH, winCrossV, calendar, deskTop, enamelMug, redRim, openNotes, cord, bulb, bulbLight);
    rental.visible = false;
    scene.add(rental);
    stages.set("stage_1987_rental", rental);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 7. NEW Dedicated Stage: `stage_1994_home` (Shots 18–19 & 23: Warm 1994 Parents' Dining Room)
  // ──────────────────────────────────────────────────────────────────────────
  {
    const home = new THREE.Group();
    home.name = "stage_1994_home";
    const warmWallTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#6e553e";
      ctx.fillRect(0, 0, w, h * 0.68);
      // Warm wood wainscoting dado
      ctx.fillStyle = "#472916";
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    });
    const terraFloor = makeTileTexture("#5c3a24", "#3b2213", 6, 6);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(7, 0.08, 6.5),
      new THREE.MeshStandardMaterial({ map: terraFloor, roughness: 0.45 })
    );
    floor.position.set(0, -0.04, 0);
    floor.receiveShadow = true;

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(7, 3.5, 0.15),
      new THREE.MeshStandardMaterial({ map: warmWallTex, roughness: 0.75 })
    );
    backWall.position.set(0, 1.75, -2.35);
    backWall.receiveShadow = true;

    // Framed Chinese calligraphy ("家和万事兴") on back wall + sideboard cabinet with 1990s CRT TV & red thermos
    const calligTex = makeChineseSignTexture("家和万事兴", "甲戌年春", "#f5ebd6", "#1c1917", "#5c2d16");
    const callig = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.46, 0.04),
      new THREE.MeshStandardMaterial({ map: calligTex, roughness: 0.55 })
    );
    callig.position.set(0, 2.05, -2.25);

    const sideboardMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture("#542e18", "#2d160a"), roughness: 0.45 });
    const sideboard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.82, 0.48), sideboardMat);
    sideboard.position.set(-1.55, 0.41, -1.98);
    const crtBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.44, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5 })
    );
    crtBox.position.set(-1.55, 1.04, -1.96);
    const crtScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.32, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: new THREE.Color(0x38bdf8), emissiveIntensity: 0.35 })
    );
    crtScreen.position.set(-1.55, 1.05, -1.74);

    // Classic red floral Chinese hot-water thermos flask
    const thermos = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.07, 0.34, 16),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.25 })
    );
    thermos.position.set(-1.02, 0.99, -1.95);

    // Round wooden family dining table at `(0, 0.75, -0.35)` (radius `0.68` so actors at `x=±1.15` & `z=-1.38` sit cleanly outside it!)
    const diningMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture("#69381c", "#3d1e0c"), roughness: 0.36 });
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.06, 28), diningMat);
    tableTop.position.set(0, 0.74, -0.35);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    const tablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.72, 16), diningMat);
    tablePed.position.set(0, 0.36, -0.35);

    // Three wooden dining chairs positioned under A-Kun (-1.05, -0.30), Father (1.05, -0.42), and Mother (0.18, -1.28)!
    for (const [cx, cz, ry] of [
      [-1.05, -0.30, 1.35],
      [1.05, -0.42, -1.25],
      [0.18, -1.28, -0.15],
    ] as Array<[number, number, number]>) {
      const chG = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), diningMat);
      seat.position.set(0, 0.46, 0);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.50, 0.05), diningMat);
      back.position.set(0, 0.73, -0.20);
      chG.add(seat, back);
      chG.position.set(cx, 0, cz);
      chG.rotation.y = ry;
      home.add(chG);
    }

    // Home-cooked dishes, ceramic bowls & handwritten note on dining table
    const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
    for (const [dx, dz, col] of [
      [-0.22, -0.25, 0xd97706],
      [0.20, -0.45, 0x15803d],
      [0.02, -0.15, 0xb45309],
    ] as Array<[number, number, number]>) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.026, 18), porcelainMat);
      plate.position.set(dx, 0.783, dz);
      const food = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
      );
      food.scale.set(1, 0.32, 1);
      food.position.set(dx, 0.798, dz);
      home.add(plate, food);
    }

    // Mother's warm note sheet resting on the dining table (for Shot 23 silent breath!)
    const notePaper = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.005, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
    );
    notePaper.position.set(0.18, 0.774, 0.02);
    notePaper.rotation.y = -0.22;

    const pendantLight = new THREE.PointLight(0xffc278, 1.45, 5.5);
    pendantLight.position.set(0, 2.1, -0.35);

    home.add(floor, backWall, callig, sideboard, crtBox, crtScreen, thermos, tableTop, tablePed, notePaper, pendantLight);
    home.visible = false;
    scene.add(home);
    stages.set("stage_1994_home", home);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 8. NEW Dedicated Stage: `stage_watch_vortex` (Shots 02-end, 06, 16, 24: Time-Leap Chronometer Space)
  // ──────────────────────────────────────────────────────────────────────────
  {
    const vortex = new THREE.Group();
    vortex.name = "stage_watch_vortex";

    const brassRingMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.2,
    });
    const cyanRingMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 1.3,
      metalness: 0.6,
      roughness: 0.2,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.008, 12, 64), brassRingMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.006, 12, 64), cyanRingMat);
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.005, 10, 64), brassRingMat);
    ring1.position.set(0, 0.12, -0.15);
    ring2.position.set(0, 0.12, -0.35);
    ring3.position.set(0, 0.12, -0.65);

    const cyanDust = makeDustParticles(240, [3.2, 2.2, 3.2], 0x38bdf8, 0.026);
    cyanDust.position.y = -0.8;
    const goldDust = makeDustParticles(120, [2.8, 1.8, 2.8], 0xfbbf24, 0.022);
    goldDust.position.y = -0.7;

    vortex.add(ring1, ring2, ring3, cyanDust, goldDust);
    vortex.visible = false;
    scene.add(vortex);
    stages.set("stage_watch_vortex", vortex);

    animatedCallbacks.push((activeId, t) => {
      if (activeId !== "stage_watch_vortex") return;
      ring1.rotation.set(0.35 + Math.sin(t * 0.7) * 0.2, t * 0.45, t * 0.25);
      ring2.rotation.set(-0.25, -t * 0.35, t * 0.4);
      ring3.rotation.set(0.15, t * 0.2, -t * 0.3);
      cyanDust.rotation.y = t * 0.32;
      goldDust.rotation.y = -t * 0.24;
    });
  }

  return {
    update: (activeStageId, tGlobal) => {
      for (const fn of animatedCallbacks) fn(activeStageId, tGlobal);
    },
  };
}
