#!/usr/bin/env node
/**
 * 3D Mocap BVH -> 2D Silhouette Skeleton Projection Retargeter
 * (`scripts/bvh-to-2d-retarget.mjs`)
 *
 * Parses ANY standard BVH motion capture file (local `cine3d/assets/motions/*.bvh`,
 * CMU Mocap, or Mixamo BVH), runs full 3D Forward Kinematics (FK), projects bone
 * vectors onto the 2D character side-profile plane, and bakes lightweight 2D joint
 * angle curves (`src/motions/mocap-2d-library.json`) for `<SilhouettePuppet>` & VF02!
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCE_DIRS = [
  "C:\\Users\\imjzq\\Projects\\cine3d\\assets\\motions",
  path.join(ROOT, "assets", "bvh"),
];
const OUT_PATH = path.join(ROOT, "src", "motions", "mocap-2d-library.json");

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const r1 = (n) => Number(Number(n).toFixed(1));

// --- Minimal 3x3 Rotation Matrix Math ---
function matIdentity() {
  return [1, 0, 0, 0, 1, 0, 0, 0, 1];
}
function matMul(a, b) {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}
function matVec(m, v) {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}
function rotX(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}
function rotY(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}
function rotZ(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

// --- Standard BVH Parser ---
function parseBvh(text) {
  const tokens = text.replace(/\{/g, " { ").replace(/\}/g, " } ").trim().split(/\s+/);
  let idx = 0;
  const joints = [];

  function parseNode(parentIdx) {
    const kw = tokens[idx++]; // ROOT | JOINT | End
    let name = tokens[idx++];
    if (kw === "End") {
      // "End Site"
      name = `${joints[parentIdx].name}_End`;
    }
    const nodeIdx = joints.length;
    const node = {
      name,
      parent: parentIdx,
      offset: [0, 0, 0],
      channels: [],
      children: [],
      isEnd: kw === "End",
    };
    joints.push(node);
    if (parentIdx >= 0) joints[parentIdx].children.push(nodeIdx);

    if (tokens[idx] === "{") idx++;
    while (idx < tokens.length && tokens[idx] !== "}") {
      const t = tokens[idx];
      if (t === "OFFSET") {
        node.offset = [Number(tokens[idx + 1]), Number(tokens[idx + 2]), Number(tokens[idx + 3])];
        idx += 4;
      } else if (t === "CHANNELS") {
        const count = Number(tokens[idx + 1]);
        node.channels = tokens.slice(idx + 2, idx + 2 + count);
        idx += 2 + count;
      } else if (t === "JOINT" || t === "End") {
        parseNode(nodeIdx);
      } else {
        idx++;
      }
    }
    if (tokens[idx] === "}") idx++;
    return nodeIdx;
  }

  while (idx < tokens.length && tokens[idx] !== "ROOT") idx++;
  parseNode(-1);

  let frameCount = 0;
  let frameTime = 1 / 24;
  while (idx < tokens.length && tokens[idx] !== "MOTION") idx++;
  if (tokens[idx] === "MOTION") idx++;
  while (idx < tokens.length) {
    if (tokens[idx] === "Frames:") {
      frameCount = Number(tokens[idx + 1]);
      idx += 2;
    } else if (tokens[idx] === "Frame" && tokens[idx + 1] === "Time:") {
      frameTime = Number(tokens[idx + 2]);
      idx += 3;
      break;
    } else {
      idx++;
    }
  }

  const totalChannels = joints.reduce((a, j) => a + j.channels.length, 0);
  const frames = [];
  for (let f = 0; f < frameCount; f++) {
    const vals = [];
    for (let c = 0; c < totalChannels; c++) {
      vals.push(Number(tokens[idx++] || 0));
    }
    frames.push(vals);
  }
  return { joints, frameTime, frames };
}

// Find joint index by regex alias (supports VRM, CMU, Mixamo, cine3d)
function findJoint(joints, regex) {
  return joints.findIndex((j) => !j.isEnd && regex.test(j.name));
}
function findEndOrChild(joints, jIdx) {
  if (jIdx < 0) return -1;
  const kids = joints[jIdx].children;
  return kids.length ? kids[0] : -1;
}

/**
 * Computes 2D SVG rotation angle (in degrees) of a 3D bone vector projected onto
 * the side-profile plane (+Z forward -> +X SVG, +Y up -> -Y SVG).
 * `zeroDir` = "down" (0° = straight down, positive = swing forward/counter-clockwise in SVG? Wait:
 * In SVG `<g rotate(deg)>`, positive deg rotates CLOCKWISE:
 *   - For a limb hanging straight DOWN `(0, +1)` in SVG: rotating +deg swings it BACKWARD (-x),
 *     rotating -deg swings it FORWARD (+x)!
 *   - For torso pointing straight UP `(0, -1)` in SVG: rotating +deg leans FORWARD (+x),
 *     rotating -deg leans BACKWARD (-x)!
 */
function angleFromDown(vec3) {
  // vec3 = [x, y, z] in Y-up, Z-forward 3D space
  // In SVG: dx = +z (forward), dy = -y (down)
  const dx = vec3[2];
  const dy = -vec3[1];
  // Angle clockwise from straight down (0, 1) -> atan2(-dx, dy)
  return Math.atan2(-dx, dy) * RAD2DEG;
}

function angleFromUp(vec3) {
  // In SVG: dx = +z (forward), dy = -y (up is negative)
  // Clockwise from straight up (0, -1) -> atan2(dx, -dy) = atan2(z, y)
  return Math.atan2(vec3[2], vec3[1]) * RAD2DEG;
}

function wrapDeg(d) {
  let a = ((d + 180) % 360 + 360) % 360 - 180;
  return a;
}

function retargetBvhTo2D(bvhText) {
  const { joints, frameTime, frames } = parseBvh(bvhText);
  const jHips = findJoint(joints, /^hips|root$/i);
  const jSpine = findJoint(joints, /spine|chest/i);
  const jHead = findJoint(joints, /head/i);
  const jLUpArm = findJoint(joints, /leftupperarm|leftarm|lshldr/i);
  const jLLoArm = findJoint(joints, /leftlowerarm|leftforearm|lforearm/i);
  const jRUpArm = findJoint(joints, /rightupperarm|rightarm|rshldr/i);
  const jRLoArm = findJoint(joints, /rightlowerarm|rightforearm|rforearm/i);
  const jLUpLeg = findJoint(joints, /leftupperleg|leftupleg|lthigh/i);
  const jLLoLeg = findJoint(joints, /leftlowerleg|leftleg|lshin/i);
  const jRUpLeg = findJoint(joints, /rightupperleg|rightupleg|rthigh/i);
  const jRLoLeg = findJoint(joints, /rightlowerleg|rightleg|rshin/i);

  const jHeadEnd = findEndOrChild(joints, jHead);
  const jLHand = findEndOrChild(joints, jLLoArm);
  const jRHand = findEndOrChild(joints, jRLoArm);
  const jLFoot = findEndOrChild(joints, jLLoLeg);
  const jRFoot = findEndOrChild(joints, jRLoLeg);

  // Auto-detect BVH unit scale (meters vs centimeters, e.g. CMU/Mixamo/royal_kneel) from rest leg length
  const legRestLen =
    jLLoLeg >= 0 && jLFoot >= 0
      ? Math.hypot(...joints[jLLoLeg].offset) + Math.hypot(...joints[jLFoot].offset)
      : 0.84;
  const pxPerUnit = 92 / Math.max(0.1, legRestLen);

  const rawFrames = [];
  let minHipY = Infinity;
  let maxHipY = -Infinity;
  let sumArmY = 0;
  let armSamples = 0;

  for (const vals of frames) {
    const worldPos = new Array(joints.length);
    const worldRot = new Array(joints.length);
    let chOff = 0;

    for (let i = 0; i < joints.length; i++) {
      const j = joints[i];
      let tx = j.offset[0], ty = j.offset[1], tz = j.offset[2];
      let rMat = matIdentity();
      for (const ch of j.channels) {
        const v = vals[chOff++];
        if (ch === "Xposition") tx += v;
        else if (ch === "Yposition") ty += v;
        else if (ch === "Zposition") tz += v;
        else if (ch === "Xrotation") rMat = matMul(rMat, rotX(v * DEG2RAD));
        else if (ch === "Yrotation") rMat = matMul(rMat, rotY(v * DEG2RAD));
        else if (ch === "Zrotation") rMat = matMul(rMat, rotZ(v * DEG2RAD));
      }
      if (j.parent < 0) {
        worldPos[i] = [tx, ty, tz];
        worldRot[i] = rMat;
      } else {
        const pRot = worldRot[j.parent];
        const pPos = worldPos[j.parent];
        const offW = matVec(pRot, [tx, ty, tz]);
        worldPos[i] = [pPos[0] + offW[0], pPos[1] + offW[1], pPos[2] + offW[2]];
        worldRot[i] = matMul(pRot, rMat);
      }
    }

    const hipY = jHips >= 0 ? worldPos[jHips][1] : 0;
    if (hipY < minHipY) minHipY = hipY;
    if (hipY > maxHipY) maxHipY = hipY;
    if (jLUpArm >= 0 && jLLoArm >= 0) {
      sumArmY += worldPos[jLLoArm][1] - worldPos[jLUpArm][1];
      armSamples++;
    }
    rawFrames.push(worldPos);
  }

  // Some procedural BVHs rotate T-pose arms +Z instead of -Z (pointing +Y instead of -Y); auto-correct!
  const invertArmY = armSamples > 0 && sumArmY / armSamples > legRestLen * 0.08;
  const baseHipY = Math.abs(maxHipY) > legRestLen * 0.5 ? maxHipY : 0;

  const outFrames = [];
  for (const worldPos of rawFrames) {
    const vec = (a, b) =>
      a >= 0 && b >= 0
        ? [worldPos[b][0] - worldPos[a][0], worldPos[b][1] - worldPos[a][1], worldPos[b][2] - worldPos[a][2]]
        : [0, -1, 0];
    const armVec = (a, b) => {
      const v = vec(a, b);
      return invertArmY ? [v[0], -v[1], v[2]] : v;
    };

    const torsoAbs = jHips >= 0 && jHead >= 0 ? angleFromUp(vec(jHips, jHead)) : 0;
    const headAbs = jHead >= 0 && jHeadEnd >= 0 ? angleFromUp(vec(jHead, jHeadEnd)) : torsoAbs;
    const headRel = wrapDeg(headAbs - torsoAbs);

    const rUpperAbs = jRUpArm >= 0 && jRLoArm >= 0 ? angleFromDown(armVec(jRUpArm, jRLoArm)) : 0;
    const rLowerAbs = jRLoArm >= 0 && jRHand >= 0 ? angleFromDown(armVec(jRLoArm, jRHand)) : rUpperAbs;
    const rShA = wrapDeg(rUpperAbs - torsoAbs);
    const rElA = wrapDeg(rLowerAbs - rUpperAbs);

    const lUpperAbs = jLUpArm >= 0 && jLLoArm >= 0 ? angleFromDown(armVec(jLUpArm, jLLoArm)) : 0;
    const lLowerAbs = jLLoArm >= 0 && jLHand >= 0 ? angleFromDown(armVec(jLLoArm, jLHand)) : lUpperAbs;
    const lShA = wrapDeg(lUpperAbs - torsoAbs);
    const lElA = wrapDeg(lLowerAbs - lUpperAbs);

    const lLegAbs = jLUpLeg >= 0 && jLLoLeg >= 0 ? angleFromDown(vec(jLUpLeg, jLLoLeg)) : 0;
    const lShinAbs = jLLoLeg >= 0 && jLFoot >= 0 ? angleFromDown(vec(jLLoLeg, jLFoot)) : lLegAbs;
    const lKneeA = wrapDeg(lShinAbs - lLegAbs);

    const rLegAbs = jRUpLeg >= 0 && jRLoLeg >= 0 ? angleFromDown(vec(jRUpLeg, jRLoLeg)) : 0;
    const rShinAbs = jRLoLeg >= 0 && jRFoot >= 0 ? angleFromDown(vec(jRLoLeg, jRFoot)) : rLegAbs;
    const rKneeA = wrapDeg(rShinAbs - rLegAbs);

    const hipY = jHips >= 0 ? worldPos[jHips][1] : 0;
    const bodyY = Math.max(-18, Math.min(48, -(hipY - baseHipY) * pxPerUnit));

    outFrames.push({
      bodyY: r1(bodyY),
      torsoA: r1(torsoAbs),
      headA: r1(headRel),
      rShA: r1(rShA),
      rElA: r1(rElA),
      lShA: r1(lShA),
      lElA: r1(lElA),
      lLegA: r1(lLegAbs),
      lKneeA: r1(lKneeA),
      rLegA: r1(rLegAbs),
      rKneeA: r1(rKneeA),
    });
  }

  return {
    fps: Math.round(1 / Math.max(0.005, frameTime)),
    duration: Number((frames.length * frameTime).toFixed(3)),
    frames: outFrames,
  };
}

// Semantic mapping from BVH clip filenames -> PuppetAction names
const ACTION_ALIASES = {
  walk_cycle: "walk",
  idle_breathe: "idle",
  talk_expressive: "talk",
  command_royal: "command",
  gasp_recoil: "gasp",
  royal_kneel: "kneel",
  plead_mercy: "plead",
  bow_respect: "bow",
  offer_gift: "offer_gift",
  sleep_faint: "sleep_faint",
  wave_greet: "wave_greet",
};

const library = { clips: {}, actionMap: {} };
let count = 0;

for (const dir of SOURCE_DIRS) {
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.toLowerCase().endsWith(".bvh")) continue;
    const name = path.basename(file, ".bvh");
    const bvhText = fs.readFileSync(path.join(dir, file), "utf8");
    const clip = retargetBvhTo2D(bvhText);
    library.clips[name] = clip;
    if (ACTION_ALIASES[name]) {
      library.actionMap[ACTION_ALIASES[name]] = name;
    }
    count++;
    console.log(`  [BVH->2D] ${name} (${clip.frames.length}f @ ${clip.fps}fps) -> sample f12:`, JSON.stringify(clip.frames[Math.min(12, clip.frames.length - 1)]));
  }
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(library), "utf8");
console.log(`\n[BVH->2D] Baked ${count} mocap clips -> ${OUT_PATH} (${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB)`);
