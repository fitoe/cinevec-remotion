#!/usr/bin/env node
/**
 * 10th-Lock Full V2 Anatomy, Motion, Framing & Audio Gate (`scripts/rig-anatomy-gate.mjs`)
 *
 * ZERO-SCREENSHOT deterministic code + math + schema linter covering 6 engineering layers:
 *   1. Rig & Kinematics:      [RIG-HSCALE], [GAIT-ARM], [GAIT-KNEE], [GROUND-CONTACT], [ANGLE-WRAP], [MOCAP-PROP]
 *   2. Locomotion & Timing:   [TREADMILL-WALK], [WALK-PHASE], [WALK-SLIDE]
 *   3. Z-Order & Occlusion:   [NO-CUSTOM-PUPPET], [MISSING-ARMS], [HAIR-ZORDER], [DESK-OCCLUSION]
 *   4. Framing & Safety:      [FRAMING-SAFE], [NO-LETTERBOX]
 *   5. Audio-First Integrity: [AUDIO-EXISTS], [SHOT-DURATION-AUDIO]
 *   6. Export Safety:         [SVG-TEXT-EXTERNAL]
 *
 * Usage:
 *   node scripts/rig-anatomy-gate.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENGINE_RIG = "C:\\Users\\imjzq\\Projects\\cinevec-engine\\src\\full-body-rig.tsx";
const VECTOR_RIG = path.join(ROOT, "src", "engine", "rig", "VectorRig.ts");
const VALID_MOCAP_FIELDS = new Set(["bodyY", "torsoA", "headA", "rShA", "rElA", "lShA", "lElA"]);
const LEGACY_PUPPET_ALLOWLIST = new Set(["ComicPuppets.tsx", "Ep01Puppets.tsx"]);

function walkFiles(dir, extRe = /\.(ts|tsx)$/, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, extRe, out);
    else if (extRe.test(ent.name)) out.push(full);
  }
  return out;
}

function solveIK(root, target, l1, l2, bendSign) {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const minDist = Math.abs(l1 - l2) + 2;
  const maxDist = l1 + l2 - 0.5;
  const dist = Math.max(minDist, Math.min(maxDist, rawDist));
  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const angle1 = baseAngle + bendSign * Math.acos(cosA);
  const flexCos = Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - dist * dist) / (2 * l1 * l2)));
  return {
    mid: { x: root.x + Math.cos(angle1) * l1, y: root.y + Math.sin(angle1) * l1 },
    end: { x: root.x + (dx / Math.max(0.001, rawDist)) * dist, y: root.y + (dy / Math.max(0.001, rawDist)) * dist },
    bendDeg: 180 - (Math.acos(flexCos) * 180) / Math.PI,
  };
}

const errors = [];
const warnings = [];
let checksRun = 0;

// ── 1. Rig & Kinematics ────────────────────────────────────────────────
let gaitFootX = 26;
if (fs.existsSync(ENGINE_RIG)) {
  checksRun++;
  const rigSrc = fs.readFileSync(ENGINE_RIG, "utf8");
  const scalesTargets = /scaleTarget\s*\(/.test(rigSrc) || /pose\.(frontHand|backHand)\.x\s*\*\s*hScale/.test(rigSrc);
  if (!scalesTargets) {
    errors.push(`[RIG-HSCALE] full-body-rig.tsx: IK targets are NOT scaled by hScale.`);
  }

  const pelMatch = rigSrc.match(/pelvisY:\s*(-[\d.]+)\s*-\s*Math\.abs\(c\)\s*\*\s*([\d.]+)/);
  const footXMatch = rigSrc.match(/frontFoot:\s*\{\s*x:\s*s\s*\*\s*([\d.]+)/);
  const footYMatch = rigSrc.match(/frontFoot:[\s\S]*?-c\s*\*\s*([\d.]+)/);
  if (pelMatch && footXMatch && footYMatch) {
    const pelBase = Number(pelMatch[1]);
    const pelAmp = Number(pelMatch[2]);
    gaitFootX = Number(footXMatch[1]);
    const footY = Number(footYMatch[1]);
    let maxKneeBend = 0;
    let maxArmBend = 0;
    let maxGroundErr = 0;
    for (const hScale of [0.88, 0.93, 1.0, 1.08]) {
      for (let i = 0; i < 16; i++) {
        const wc = (i / 16) * Math.PI * 2;
        const s = Math.sin(wc);
        const c = Math.cos(wc);
        const pelvis = { x: 0, y: (pelBase - Math.abs(c) * pelAmp) * hScale };
        const leanRad = ((3.5 + Math.abs(s) * 1.0) * Math.PI) / 180;
        const sc = { x: pelvis.x + Math.sin(leanRad) * 74 * hScale, y: pelvis.y - Math.cos(leanRad) * 74 * hScale };
        const fS = { x: sc.x + 9 * hScale, y: sc.y + 4 * hScale };
        const fwd = Math.max(0, -s);
        const back = Math.max(0, s);
        const fH = { x: (10 - s * 20) * hScale, y: (-109 - fwd * 6 + back * 2) * hScale };
        const fF = { x: s * gaitFootX * hScale, y: Math.min(0, -c * footY) * hScale };
        const bF = { x: -s * gaitFootX * hScale, y: Math.min(0, c * footY) * hScale };
        const arm = solveIK(fS, fH, 40 * hScale, 38 * hScale, 1);
        const fLeg = solveIK({ x: 7 * hScale, y: pelvis.y + 4 * hScale }, fF, 58 * hScale, 58 * hScale, -1);
        const bLeg = solveIK({ x: -7 * hScale, y: pelvis.y + 4 * hScale }, bF, 58 * hScale, 58 * hScale, -1);
        maxArmBend = Math.max(maxArmBend, arm.bendDeg);
        maxKneeBend = Math.max(maxKneeBend, fLeg.bendDeg);
        const lowestFootY = Math.max(fLeg.end.y, bLeg.end.y);
        maxGroundErr = Math.max(maxGroundErr, Math.abs(lowestFootY));
      }
    }
    if (maxArmBend > 65) errors.push(`[GAIT-ARM] Max walk elbow bend is ${maxArmBend.toFixed(1)}° (> 65°).`);
    if (maxKneeBend > 65) errors.push(`[GAIT-KNEE] Max walk knee bend is ${maxKneeBend.toFixed(1)}° (> 65°).`);
    if (maxGroundErr > 2.5) errors.push(`[GROUND-CONTACT] Stance foot drifts ${maxGroundErr.toFixed(1)}px off groundY (> 2.5px).`);
  }
}

if (fs.existsSync(VECTOR_RIG)) {
  checksRun++;
  const vSrc = fs.readFileSync(VECTOR_RIG, "utf8");
  if (!/normalizeDeg/.test(vSrc)) {
    errors.push(`[ANGLE-WRAP] src/engine/rig/VectorRig.ts missing normalizeDeg() angle wrapping.`);
  }
}

// ── 2–4. Film & Puppet Source Checks ───────────────────────────────────
const srcFiles = [
  ...walkFiles(path.join(ROOT, "src", "rebirth")),
  ...walkFiles(path.join(ROOT, "src", "rebirth_v2")),
];
for (const file of srcFiles) {
  checksRun++;
  const rel = path.relative(ROOT, file);
  const src = fs.readFileSync(file, "utf8");
  const isFilm = /Film\.tsx$/.test(file);

  // 2a. Treadmill walk, phase reset, and stride-velocity match
  const tagRe = /<(AkunActorLOD|FullBodyRig)\b[\s\S]*?\/>/g;
  let m;
  while ((m = tagRe.exec(src))) {
    const tag = m[0];
    const line = src.slice(0, m.index).split("\n").length;
    if (/\b(fullAction|action)="walk"/.test(tag) && /\bx=\{\s*\d+(?:\.\d+)?\s*\}/.test(tag)) {
      errors.push(`[TREADMILL-WALK] ${rel}:${line}: walk action has static constant x={...}.`);
    }
    if (/\baction=\{[^}]*"walk"/.test(tag) && /\bt=\{t\}/.test(tag)) {
      warnings.push(`[WALK-PHASE] ${rel}:${line}: conditional walk uses raw global t={t} instead of local walk time.`);
    }
    // Stride-to-velocity check for explicit numeric interpolate ranges
    const interp = tag.match(/interpolate\(\s*f\s*,\s*\[\s*\d+\s*,\s*(\d+)\s*\]\s*,\s*\[\s*(-?\d+)\s*,\s*(-?\d+)\s*\]/);
    if (interp && /\b(fullAction|action)="walk"/.test(tag)) {
      const durSec = Number(interp[1]) / 24;
      const dx = Math.abs(Number(interp[3]) - Number(interp[2]));
      const speed = dx / Math.max(0.1, durSec);
      const estStrideSpeed = ((2 * gaitFootX) / (Math.PI / 4.4)) * 1.08;
      if (speed > 0 && Math.abs(speed - estStrideSpeed) / estStrideSpeed > 0.55) {
        warnings.push(`[WALK-SLIDE] ${rel}:${line}: horizontal speed ${speed.toFixed(1)}px/s differs sharply from est. stride ${estStrideSpeed.toFixed(1)}px/s.`);
      }
    }
  }

  // 2b. Invalid Mocap property check
  const mcRe = /\bmc\.([A-Za-z_]\w*)/g;
  while ((m = mcRe.exec(src))) {
    if (!VALID_MOCAP_FIELDS.has(m[1])) {
      const line = src.slice(0, m.index).split("\n").length;
      errors.push(`[MOCAP-PROP] ${rel}:${line}: unknown MocapFrame2D field "mc.${m[1]}".`);
    }
  }

  // 2c. No wavy/noodle arm rule: forbid stacking Math.sin/cos (>=5deg) with mc.*ShA in the SAME transform/line
  const lines = src.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (/Math\.(sin|cos)\([^)]*\)\s*\*\s*[5-9]/.test(lines[i]) && /mc\.(lShA|rShA)/.test(lines[i])) {
      errors.push(`[NO-WAVY-ARM] ${rel}:${i + 1}: stacks high-amplitude Math.sin/cos with mc.lShA/rShA (causes noodle-wave arms).`);
    }
  }

  // 3a. Route 3 enforcement: no new custom *Puppet.tsx
  if (/Puppet/.test(path.basename(file))) {
    if (!LEGACY_PUPPET_ALLOWLIST.has(path.basename(file))) {
      errors.push(`[NO-CUSTOM-PUPPET] ${rel}: Route 3 forbids hand-written *Puppet.tsx. Use ParameterizedHalfBodyRig + JSON skin.`);
    } else if (!/ComicPuppets\.tsx$/.test(rel) && /Shoulders\s*&\s*Torso|Shoulders|Torso/.test(src)) {
      if (!/(Left Arm|Right Arm|arm_left|arm_right|solveTwoBoneIK|Upper arm|Arm\b)/i.test(src)) {
        errors.push(`[MISSING-ARMS] ${rel}: puppet defines torso without left/right arms.`);
      }
    }
  }

  // 3b. Hair z-order check per puppet component
  const chunks = src.split(/(?=export const \w+Puppet)/g);
  for (const chunk of chunks) {
    const hIdx = chunk.indexOf("{/* Head */}");
    if (hIdx < 0) continue;
    const eyesIdx = chunk.indexOf("Eyes", hIdx);
    if (eyesIdx >= 0 && /back.*hair/i.test(chunk.slice(eyesIdx, Math.min(chunk.length, eyesIdx + 260)))) {
      const nameMatch = chunk.match(/export const (\w+)/);
      errors.push(`[HAIR-ZORDER] ${rel} (${nameMatch ? nameMatch[1] : "unknown"}): back-hair appears after Eyes block.`);
    }
  }

  // 3c & 4. Film-level framing, desk occlusion & no-letterbox checks
  if (isFilm) {
    // Letterbox bars (black full-width bars at top/bottom — ignore comments and `=> null` stubs)
    if (/<rect[^>]*width=\{1280\}[^>]*height=\{(?:[1-9]|[1-8]\d|90)\}[^>]*fill=["']#0{3,6}/i.test(src)) {
      errors.push(`[NO-LETTERBOX] ${rel}: contains black letterbox bar overlay (16:9 full-bleed required).`);
    }

    // Per-ShotCamera checks
    const shotRe = /<ShotCamera\b[^>]*framing="(MS|MCU|CU)"[^>]*>([\s\S]*?)<\/ShotCamera>/g;
    while ((m = shotRe.exec(src))) {
      const framing = m[1];
      const body = m[2];
      const line = src.slice(0, m.index).split("\n").length;

      // Desk occlusion check: actors whose x is inside the desk X range must appear BEFORE the desk <rect>
      const deskMatch = body.match(/<rect\s+x=\{(\d+)\}\s+y=\{(\d+)\}\s+width=\{(\d+)\}\s+height=\{\d+\}/);
      if (deskMatch) {
        const dX = Number(deskMatch[1]);
        const dW = Number(deskMatch[3]);
        const deskPos = deskMatch.index;
        const actorRe = /<(AkunActorLOD|SupportActorLOD)\b[^>]*\bx=\{(\d+)\}[^>]*\/>/g;
        let am;
        while ((am = actorRe.exec(body))) {
          const ax = Number(am[2]);
          if (ax >= dX + 20 && ax <= dX + dW - 20 && am.index > deskPos) {
            errors.push(`[DESK-OCCLUSION] ${rel}:${line}: ${am[1]} at x=${ax} sits inside desk [${dX}..${dX + dW}] but renders AFTER desk <rect>.`);
          }
        }
      }

      // Framing vertical safe zone for MS/MCU waist anchor
      if (framing === "MS" || framing === "MCU") {
        const yRe = /<(AkunActorLOD|SupportActorLOD)\b[^>]*\by=\{(\d+)\}[^>]*\/>/g;
        let ym;
        while ((ym = yRe.exec(body))) {
          const ay = Number(ym[2]);
          if (ay < 380 || ay > 610) {
            warnings.push(`[FRAMING-SAFE] ${rel}:${line}: ${ym[1]} anchor y=${ay} outside safe waist range [380..610].`);
          }
        }
      }
    }
  }
}

// ── 5. Audio-First Integrity ───────────────────────────────────────────
const timingFiles = walkFiles(path.join(ROOT, "src", "audio"), /rebirth-.*timings\.json$/);
for (const tf of timingFiles) {
  checksRun++;
  const rel = path.relative(ROOT, tf);
  const data = JSON.parse(fs.readFileSync(tf, "utf8"));
  for (const group of [data.dialogue || {}, data.sfx || {}]) {
    for (const cue of Object.values(group)) {
      if (!cue || !cue.file) continue;
      const diskPath = path.join(ROOT, "public", cue.file);
      if (!fs.existsSync(diskPath)) {
        errors.push(`[AUDIO-EXISTS] ${rel}: missing audio file "${cue.file}" on disk.`);
      }
    }
  }
}

// Check EP1 shot durations >= dialogue frame counts (simple check via timings)
const ep1FilmPath = path.join(ROOT, "src", "rebirth", "ep01", "RebirthEp01Film.tsx");
if (fs.existsSync(ep1FilmPath)) {
  checksRun++;
  const fSrc = fs.readFileSync(ep1FilmPath, "utf8");
  const dursBlock = fSrc.match(/EP01_SHOT_DURS\s*=\s*\{([\s\S]*?)\};/);
  if (dursBlock && !/dl\.\w+\.frames\s*\+/.test(dursBlock[1])) {
    warnings.push(`[SHOT-DURATION-AUDIO] RebirthEp01Film.tsx: shot durations do not appear derived from audio frames.`);
  }
}

// ── 6. Export Safety: warn on raw Chinese <text> inside SSR import-svg strings ──
const exportScripts = walkFiles(path.join(ROOT, "scripts"), /^export-rebirth-.*\.mjs$/);
for (const es of exportScripts) {
  checksRun++;
  const rel = path.relative(ROOT, es);
  const eSrc = fs.readFileSync(es, "utf8");
  const renderBlock = eSrc.match(/export const renderers[\s\S]*?\n\};/);
  if (renderBlock && /<text[^>]*>[\s\S]*?[\u4e00-\u9fa5]/.test(renderBlock[0])) {
    warnings.push(`[SVG-TEXT-EXTERNAL] ${rel}: SSR SVG renderer contains raw Chinese <text> (prefer native VF02 text layers).`);
  }
}

// ── Report ─────────────────────────────────────────────────────────────
for (const w of warnings) console.warn(`  WARN  ${w}`);
for (const e of errors) console.error(`  FAIL  ${e}`);

if (errors.length > 0) {
  console.error(`\n[RIG-ANATOMY-GATE V2] FAILED (${errors.length} errors, ${warnings.length} warnings, ${checksRun} checks)`);
  process.exit(1);
}
console.log(`[RIG-ANATOMY-GATE V2] PASSED ✅ (${checksRun} checks, 0 errors, ${warnings.length} warnings)`);
