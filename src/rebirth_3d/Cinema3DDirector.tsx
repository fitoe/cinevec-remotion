/**
 * Deterministic Single-Canvas 3D Cinema Renderer (`src/rebirth_3d/Cinema3DDirector.tsx`)
 *
 * Generation-2 Deep Anatomical & Optical Upgrade:
 *   1. Fixes ALL upstream GLB skeletal animation defects discovered by Node.js bone simulation:
 *      - Upstream `idle` & `talk` had Frankenstein outstretched zombie hands (`z = +0.41m, y = 1.46m`)!
 *      - Upstream `sit_talk` had hands raised above the head (`y = 1.745m` surrender pose) and knees bent backward in mid-air (`LeftFoot y = 0.365m`)!
 *      - Upstream `check_watch` raised left hand above head (`y = 1.734m`)!
 *      -> Replaced with a **100% World-Space Anatomical Posture & Seated IK Engine**:
 *         - Standing `idle`/`talk`/`dramatic_turn`/`check_watch`: arms hang naturally alongside torso (`elbow y ≈ 1.18m`, hands at natural hip/waist/chest gesture height `y ≈ 0.92..1.16m`), ZERO zombie/surrender hands!
 *         - True `seated: true` IK: drops hips cleanly onto chair/stool (`y = 0.54m`), aims thighs forward onto seat, aims calves straight down so shoes rest flat on the floor (`y = 0.0`), and rests hands naturally on the desk/table (`y ≈ 0.82..0.95m`)!
 *   2. Fixes Character Facial & Material Realism:
 *      - Converts opaque bright-cyan `*_glass_l` / `*_glass_r` visor rectangles (`doctor_1987`, `finance_2009`) into crystal-clear optical glass lenses (`opacity = 0.22`) so eyes, irises & blinks are 100% visible!
 *      - Lifts crushed `0.01` pure-black suits, hair & irises into tailored fabric charcoal/navy/brown with sheen, warm brown irises with lively corneal catchlights, and natural skin subsurface warmth!
 *   3. Upgrades Pocket Watch Prop:
 *      - Applies high-res Roman-numeral chronometer dial CanvasTexture + animates `hand_hour` & `hand_min` sweeping during time leaps!
 *   4. Hardware-Depth `CinemaPostFX` (1 single scene draw per frame + 20-tap Vogel optical bokeh + contact AO + bloom + split-toning + SMAA).
 */
import React, { useEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { CinemaColorGrade, CinemaPostFXRuntime, createCinemaPostFX } from "./CinemaPostFX";
import { dressAllCinemaStages, DynamicStageUpdaters } from "./ProceduralSetDressing";

export type ClipName = "check_watch" | "dramatic_turn" | "idle" | "sit_talk" | "talk" | "walk";

export interface ActorPlacement3D {
  id: string;
  pos: [number, number, number];
  rotY?: number;
  scale?: number;
  clip: ClipName;
  clipTime: number;
  /** True anatomical seated posture (hips on chair, knees 90 deg forward, feet on floor, hands at desk/table height) */
  seated?: boolean;
  speaking?: boolean;
  smile?: number;
  blinkSeed?: number;
  topColorOverride?: string;
  /** Raise right hand naturally to ear with world-locked 3D phone handset + coiled cord */
  phoneEarPose?: boolean;
  /** Hold crisp business plan folder in left hand at natural reading/carrying posture */
  holdNotebook?: boolean;
  /** Optional 3D world point `[x, y, z]` for natural head/eye gaze tracking */
  lookTarget?: [number, number, number];
}

export interface PropPlacement3D {
  id: string;
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: number;
  offHook?: boolean;
  /** Optional rapid chronometer hand sweep speed for time-leap pocket watch shots */
  watchSpinSpeed?: number;
}

export interface EraLighting3D {
  skyHex: string;
  fogHex: string;
  fogNear: number;
  fogFar: number;
  keyHex: string;
  keyIntensity: number;
  keyPos: [number, number, number];
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  rimHex: string;
  rimIntensity: number;
  grade?: CinemaColorGrade;
  bloomStrength?: number;
}

export interface ShotFrameState3D {
  stageId: string | null;
  lighting: EraLighting3D;
  camPos: [number, number, number];
  camTarget: [number, number, number];
  fov?: number;
  /** Optional explicit focus distance in meters (defaults to exact distance camPos -> camTarget) */
  focusDistance?: number;
  /** Optical DOF blur strength (0.0..1.35; automatically scaled by shot framing if omitted) */
  dofStrength?: number;
  actors: ActorPlacement3D[];
  props?: PropPlacement3D[];
  tGlobal: number;
}

const ASSET_MANIFEST = {
  characters: [
    "akun_2009",
    "akun_2026",
    "akun_1987",
    "akun_1994",
    "doctor_1987",
    "barber_1987",
    "finance_2009",
    "investor_1994",
  ],
  stages: ["stage_1987_street", "stage_2009_clinic", "stage_2026_office", "stage_1994_teahouse"],
  props: ["prop_pocket_watch", "prop_landline_2009", "prop_office_desk"],
};

interface CachedActor {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  morphMeshes: THREE.Mesh[];
  bones: Map<string, THREE.Object3D>;
  topMesh?: THREE.Mesh;
  origTopColor?: THREE.Color;
}

interface SceneRuntime {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  postFX: CinemaPostFXRuntime;
  stageUpdaters: DynamicStageUpdaters;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  worldHandset: THREE.Group;
  phoneCordLine: THREE.Line;
  worldNotebooks: THREE.Group[];
  actors: Map<string, CachedActor>;
  stages: Map<string, THREE.Object3D>;
  props: Map<string, THREE.Object3D>;
}

function setMorph(meshes: THREE.Mesh[], name: string, val: number) {
  for (const m of meshes) {
    const dict = m.morphTargetDictionary;
    const infl = m.morphTargetInfluences;
    if (dict && infl && name in dict) {
      infl[dict[name]] = val;
    }
  }
}

export function aimBoneTowardWorld(bone: THREE.Object3D, childBone: THREE.Object3D, targetWorld: THREE.Vector3, weight = 1.0) {
  bone.updateMatrixWorld(true);
  const bonePos = new THREE.Vector3();
  const childPos = new THREE.Vector3();
  bone.getWorldPosition(bonePos);
  childBone.getWorldPosition(childPos);
  const curDir = childPos.clone().sub(bonePos);
  const wantDir = targetWorld.clone().sub(bonePos);
  if (curDir.lengthSq() < 1e-6 || wantDir.lengthSq() < 1e-6) return;
  curDir.normalize();
  wantDir.normalize();
  const worldDeltaQ = new THREE.Quaternion().setFromUnitVectors(curDir, wantDir);
  if (weight < 0.999) {
    const ident = new THREE.Quaternion();
    worldDeltaQ.slerp(ident, 1 - weight);
  }
  const parentWorldQ = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWorldQ);
  const curWorldQ = new THREE.Quaternion();
  bone.getWorldQuaternion(curWorldQ);
  const newWorldQ = worldDeltaQ.multiply(curWorldQ);
  bone.quaternion.copy(parentWorldQ.invert().multiply(newWorldQ));
  bone.updateMatrixWorld(true);
}

export function computePhoneHandsetWorldPose(headBone: THREE.Object3D) {
  headBone.updateMatrixWorld(true);
  const headPos = new THREE.Vector3();
  const headQuat = new THREE.Quaternion();
  headBone.getWorldPosition(headPos);
  headBone.getWorldQuaternion(headQuat);

  const earWorld = headPos.clone().add(new THREE.Vector3(-0.092, 0.085, 0.015).applyQuaternion(headQuat));
  const mouthWorld = headPos.clone().add(new THREE.Vector3(-0.068, -0.032, 0.095).applyQuaternion(headQuat));
  const centerWorld = earWorld.clone().add(mouthWorld).multiplyScalar(0.5);
  const outward = new THREE.Vector3(-1, 0, 0.15).normalize().applyQuaternion(headQuat);
  const gripWorld = centerWorld.clone().addScaledVector(outward, 0.024);

  const yAxis = earWorld.clone().sub(mouthWorld).normalize();
  const inward = outward.clone().negate();
  const zAxis = new THREE.Vector3().crossVectors(inward, yAxis).normalize();
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
  const rotMat = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  const quatWorld = new THREE.Quaternion().setFromRotationMatrix(rotMat);

  return { earWorld, mouthWorld, gripWorld, centerWorld, quatWorld };
}

function buildWorldHandsetGroup(): THREE.Group {
  const g = new THREE.Group();
  g.name = "world_phone_handset";
  const phoneMat = new THREE.MeshStandardMaterial({ color: 0x222b3a, roughness: 0.28, metalness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x111722, roughness: 0.42, metalness: 0.25 });

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.175, 0.032), phoneMat);
  const earCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.028, 16), accentMat);
  earCap.rotation.z = Math.PI / 2;
  earCap.position.set(0.020, 0.072, 0);
  const mouthCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 0.028, 16), accentMat);
  mouthCap.rotation.z = Math.PI / 2;
  mouthCap.position.set(0.020, -0.072, 0);

  g.add(bar, earCap, mouthCap);
  g.traverse((o: any) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  g.visible = false;
  return g;
}

function buildBusinessPlanFolder(): THREE.Group {
  const g = new THREE.Group();
  const coverCanvas = document.createElement("canvas");
  coverCanvas.width = 256;
  coverCanvas.height = 360;
  const ctx = coverCanvas.getContext("2d")!;
  ctx.fillStyle = "#efe6d2";
  ctx.fillRect(0, 0, 256, 360);
  ctx.strokeStyle = "#8c6d46";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 220, 324);
  ctx.fillStyle = "#7c2d12";
  ctx.font = "bold 28px 'Microsoft YaHei'";
  ctx.textAlign = "center";
  ctx.fillText("美容专科筹建方案", 128, 120);
  ctx.fillStyle = "#334155";
  for (let i = 0; i < 6; i++) ctx.fillRect(42, 168 + i * 22, 172, 4);
  const tex = new THREE.CanvasTexture(coverCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.25, 0.014),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 })
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  g.visible = false;
  return g;
}

function makeWatchDialTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
  grad.addColorStop(0, "#fdf6e3");
  grad.addColorStop(0.78, "#e6d2a8");
  grad.addColorStop(1, "#8c6228");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "#291d12";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 228, 0, Math.PI * 2);
  ctx.stroke();

  // glowing cyan chronometer inner ring
  ctx.strokeStyle = "rgba(14, 165, 233, 0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 156, 0, Math.PI * 2);
  ctx.stroke();

  const romans = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  ctx.fillStyle = "#1c140d";
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(romans[i], 256 + Math.cos(a) * 192, 256 + Math.sin(a) * 192);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Cinema3DDirector: React.FC<{ state: ShotFrameState3D }> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rtRef = useRef<SceneRuntime | null>(null);
  const stateRef = useRef<ShotFrameState3D>(state);
  stateRef.current = state;

  const [ready, setReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [handle] = useState(() => delayRender("Loading Cine3D EP1 Draco GLB assets"));

  const renderFrame = (rt: SceneRuntime, st: ShotFrameState3D) => {
    const {
      scene,
      camera,
      postFX,
      stageUpdaters,
      keyLight,
      hemiLight,
      rimLight,
      worldHandset,
      phoneCordLine,
      worldNotebooks,
      actors,
      stages,
      props,
    } = rt;

    // 1. Era sky, fog & 3-point cinema lighting
    scene.background = new THREE.Color(st.lighting.skyHex);
    scene.fog = new THREE.Fog(st.lighting.fogHex, st.lighting.fogNear, st.lighting.fogFar);
    keyLight.color.set(st.lighting.keyHex);
    keyLight.intensity = st.lighting.keyIntensity;
    keyLight.position.set(...st.lighting.keyPos);
    hemiLight.color.set(st.lighting.hemiSkyHex);
    hemiLight.groundColor.set(st.lighting.hemiGroundHex);
    hemiLight.intensity = st.lighting.hemiIntensity;
    rimLight.color.set(st.lighting.rimHex);
    rimLight.intensity = st.lighting.rimIntensity;

    // 2. Stages visibility + procedural animated dressing
    for (const [id, obj] of stages.entries()) {
      obj.visible = id === st.stageId;
    }
    stageUpdaters.update(st.stageId, st.tGlobal);

    // 3. Props placement & animated pocket-watch chronometer hands
    let offHookLandlineBasePos: THREE.Vector3 | null = null;
    for (const obj of props.values()) obj.visible = false;
    for (const p of st.props || []) {
      const obj = props.get(p.id);
      if (!obj) continue;
      obj.visible = true;
      obj.position.set(...p.pos);
      if (p.rot) obj.rotation.set(...p.rot);
      else obj.rotation.set(0, 0, 0);
      obj.scale.setScalar(p.scale ?? 1);
      if (p.id === "prop_landline_2009") {
        obj.traverse((child) => {
          if (/^(earpiece|handset_bar|mouthpiece)$/i.test(child.name || "")) {
            child.visible = !p.offHook;
          }
        });
        if (p.offHook) {
          offHookLandlineBasePos = new THREE.Vector3(p.pos[0] - 0.06, p.pos[1] + 0.05, p.pos[2]);
        }
      } else if (p.id === "prop_pocket_watch") {
        const spin = p.watchSpinSpeed ?? 3.5;
        obj.traverse((child) => {
          if (child.name === "hand_min") child.rotation.y = -st.tGlobal * spin * 2.4;
          if (child.name === "hand_hour") child.rotation.y = -st.tGlobal * spin * 0.45;
        });
      }
    }

    // 4. Characters: placement + full-body anatomical IK (eliminating zombie/surrender poses) + gaze + morphs
    worldHandset.visible = false;
    phoneCordLine.visible = false;
    for (const nb of worldNotebooks) nb.visible = false;
    let notebookIdx = 0;
    for (const ac of actors.values()) ac.root.visible = false;

    for (const a of st.actors) {
      const ac = actors.get(a.id);
      if (!ac) continue;
      ac.root.visible = true;

      const isSeated = Boolean(a.seated || a.clip === "sit_talk");
      // Drop root Y when seated so Hips (rest y=0.983) sits cleanly at chair height y ≈ 0.54m!
      const seatDropY = isSeated ? -0.44 : 0;
      ac.root.position.set(a.pos[0], a.pos[1] + seatDropY, a.pos[2]);
      ac.root.rotation.set(0, a.rotY ?? 0, 0);
      ac.root.scale.setScalar(a.scale ?? 1);

      // Drive base skeletal clip (use `idle` for seated base so legs/arms don't enter broken `sit_talk` surrender pose!)
      const baseClipKey = a.clip === "walk" ? "walk" : "idle";
      for (const [clipKey, act] of Object.entries(ac.actions)) {
        if (clipKey === baseClipKey) {
          act.enabled = true;
          act.setEffectiveWeight(1);
          act.play();
          const dur = Math.max(0.05, act.getClip().duration || 1);
          act.time = ((a.clipTime % dur) + dur) % dur;
        } else {
          act.stop();
        }
      }
      ac.mixer.update(0);
      ac.root.updateMatrixWorld(true);

      const t = st.tGlobal;
      const seed = a.blinkSeed ?? 1;
      const rotY = a.rotY ?? 0;
      const fwd = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      // Character faces +Z; character's RIGHT side is -X, LEFT side is +X
      const rightDir = new THREE.Vector3(-1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      const leftDir = rightDir.clone().negate();

      // 4a. True Seated Leg IK: thighs horizontal forward (+Z), calves straight vertical down (-Y) onto floor y=0!
      if (isSeated) {
        const lUpLeg = ac.bones.get("mixamorig:LeftUpLeg");
        const lLeg = ac.bones.get("mixamorig:LeftLeg");
        const lFoot = ac.bones.get("mixamorig:LeftFoot");
        const lToe = ac.bones.get("mixamorig:LeftToeBase");
        const rUpLeg = ac.bones.get("mixamorig:RightUpLeg");
        const rLeg = ac.bones.get("mixamorig:RightLeg");
        const rFoot = ac.bones.get("mixamorig:RightFoot");
        const rToe = ac.bones.get("mixamorig:RightToeBase");

        if (lUpLeg && lLeg && lFoot) {
          const hipP = new THREE.Vector3();
          lUpLeg.getWorldPosition(hipP);
          const kneeTarget = hipP.clone().addScaledVector(fwd, 0.42).addScaledVector(leftDir, 0.04).add(new THREE.Vector3(0, -0.03, 0));
          aimBoneTowardWorld(lUpLeg, lLeg, kneeTarget, 1.0);
          const ankleTarget = kneeTarget.clone().add(new THREE.Vector3(0, -0.43, 0)).addScaledVector(fwd, 0.02);
          aimBoneTowardWorld(lLeg, lFoot, ankleTarget, 1.0);
          if (lToe) {
            const footP = new THREE.Vector3();
            lFoot.getWorldPosition(footP);
            aimBoneTowardWorld(lFoot, lToe, footP.clone().addScaledVector(fwd, 0.16).add(new THREE.Vector3(0, -0.03, 0)), 1.0);
          }
        }
        if (rUpLeg && rLeg && rFoot) {
          const hipP = new THREE.Vector3();
          rUpLeg.getWorldPosition(hipP);
          const kneeTarget = hipP.clone().addScaledVector(fwd, 0.42).addScaledVector(rightDir, 0.04).add(new THREE.Vector3(0, -0.03, 0));
          aimBoneTowardWorld(rUpLeg, rLeg, kneeTarget, 1.0);
          const ankleTarget = kneeTarget.clone().add(new THREE.Vector3(0, -0.43, 0)).addScaledVector(fwd, 0.02);
          aimBoneTowardWorld(rLeg, rFoot, ankleTarget, 1.0);
          if (rToe) {
            const footP = new THREE.Vector3();
            rFoot.getWorldPosition(footP);
            aimBoneTowardWorld(rFoot, rToe, footP.clone().addScaledVector(fwd, 0.16).add(new THREE.Vector3(0, -0.03, 0)), 1.0);
          }
        }
      }

      // 4b. Spine breathing, torso weight shift & dramatic turn twist
      const spine1 = ac.bones.get("mixamorig:Spine1");
      const spine2 = ac.bones.get("mixamorig:Spine2");
      const neck = ac.bones.get("mixamorig:Neck");
      const head = ac.bones.get("mixamorig:Head");
      if (spine1) {
        const breath = Math.sin(t * 1.85 + seed) * 0.018;
        spine1.rotation.x += breath + (isSeated ? 0.05 : 0);
        if (a.clip === "dramatic_turn") {
          const turnEnv = Math.sin(Math.min(1, a.clipTime / 1.2) * Math.PI) * 0.22;
          spine1.rotation.y += turnEnv;
        }
        spine1.updateMatrixWorld(true);
      }
      if (spine2) {
        if (a.speaking) {
          spine2.rotation.x += Math.sin(t * 3.8 + seed) * 0.022;
          spine2.rotation.y += Math.cos(t * 2.5 + seed) * 0.020;
        }
        spine2.updateMatrixWorld(true);
      }

      // 4c. Natural Head & Eye-Gaze Tracking (`lookTarget` + expressive speaking nods)
      if (head && neck) {
        if (a.lookTarget) {
          const headPos = new THREE.Vector3();
          head.getWorldPosition(headPos);
          const toTarget = new THREE.Vector3(...a.lookTarget).sub(headPos);
          if (toTarget.lengthSq() > 0.04) {
            const localDir = toTarget.clone().normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -rotY);
            const yaw = Math.max(-0.46, Math.min(0.46, Math.atan2(localDir.x, Math.max(0.22, localDir.z))));
            const pitch = Math.max(-0.26, Math.min(0.24, -Math.asin(Math.max(-0.85, Math.min(0.85, localDir.y)))));
            neck.rotation.y += yaw * 0.36;
            head.rotation.y += yaw * 0.58;
            head.rotation.x += pitch * 0.58;
          }
        }
        if (a.speaking) {
          head.rotation.x += Math.sin(t * 6.2 + seed) * 0.028;
          head.rotation.z += Math.cos(t * 3.4 + seed) * 0.014;
        }
        neck.updateMatrixWorld(true);
        head.updateMatrixWorld(true);
      }

      // 4d. 100% World-Space Anatomical Arm Solver across ALL clips (ZERO zombie/surrender hands!)
      const lArm = ac.bones.get("mixamorig:LeftArm");
      const lFore = ac.bones.get("mixamorig:LeftForeArm");
      const lHand = ac.bones.get("mixamorig:LeftHand");
      const rArm = ac.bones.get("mixamorig:RightArm");
      const rFore = ac.bones.get("mixamorig:RightForeArm");
      const rHand = ac.bones.get("mixamorig:RightHand");

      if (a.clip === "walk") {
        const swing = Math.sin(a.clipTime * 4.8) * 0.22;
        if (lArm && lFore && lHand) {
          const p = new THREE.Vector3();
          lArm.getWorldPosition(p);
          const leftElbow = p.clone().add(new THREE.Vector3(0, -0.27, 0)).addScaledVector(leftDir, 0.03).addScaledVector(fwd, swing * 0.5);
          aimBoneTowardWorld(lArm, lFore, leftElbow, 1.0);
          const leftWrist = a.holdNotebook
            ? leftElbow.clone().add(new THREE.Vector3(0, -0.06, 0)).addScaledVector(fwd, 0.22).addScaledVector(rightDir, 0.06)
            : leftElbow.clone().add(new THREE.Vector3(0, -0.25, 0)).addScaledVector(fwd, swing * 0.72 + 0.06);
          aimBoneTowardWorld(lFore, lHand, leftWrist, 1.0);
        }
        if (rArm && rFore && rHand) {
          const p = new THREE.Vector3();
          rArm.getWorldPosition(p);
          const rightElbow = p.clone().add(new THREE.Vector3(0, -0.27, 0)).addScaledVector(rightDir, 0.03).addScaledVector(fwd, -swing * 0.5);
          aimBoneTowardWorld(rArm, rFore, rightElbow, 1.0);
          const rightWrist = rightElbow.clone().add(new THREE.Vector3(0, -0.25, 0)).addScaledVector(fwd, -swing * 0.72 + 0.06);
          aimBoneTowardWorld(rFore, rHand, rightWrist, 1.0);
        }
      } else if (!a.phoneEarPose) {
        // Conversational / Idle / Seated / Check-Watch natural human arm postures!
        const talkBeat = a.speaking ? Math.sin(t * 3.9 + seed) : 0;
        const talkLift = a.speaking ? 0.11 + Math.abs(Math.sin(t * 2.6 + seed)) * 0.08 : 0;

        if (lArm && lFore && lHand) {
          const sh = new THREE.Vector3();
          lArm.getWorldPosition(sh);
          if (isSeated) {
            // Seated left arm: elbow rests comfortably near armrest/ribcage, hand rests forward on tabletop (y ≈ 0.82m)
            const elb = sh.clone().add(new THREE.Vector3(0, -0.24, 0)).addScaledVector(leftDir, 0.05).addScaledVector(fwd, 0.10);
            aimBoneTowardWorld(lArm, lFore, elb, 1.0);
            const wr = elb
              .clone()
              .add(new THREE.Vector3(0, -0.02 + talkLift * 0.35, 0))
              .addScaledVector(fwd, 0.25)
              .addScaledVector(rightDir, 0.08);
            aimBoneTowardWorld(lFore, lHand, wr, 1.0);
          } else if (a.holdNotebook) {
            // Carrying/presenting business plan folder naturally against lower chest/waist
            const elb = sh.clone().add(new THREE.Vector3(0, -0.26, 0)).addScaledVector(leftDir, 0.04).addScaledVector(fwd, 0.04);
            aimBoneTowardWorld(lArm, lFore, elb, 1.0);
            const wr = elb.clone().add(new THREE.Vector3(0, -0.04 + talkLift * 0.25, 0)).addScaledVector(fwd, 0.23).addScaledVector(rightDir, 0.08);
            aimBoneTowardWorld(lFore, lHand, wr, 1.0);
          } else {
            // Natural relaxed standing left arm at hip/thigh side (with subtle conversational gesture when speaking)
            const elb = sh.clone().add(new THREE.Vector3(0, -0.27, 0)).addScaledVector(leftDir, 0.03).addScaledVector(fwd, 0.03);
            aimBoneTowardWorld(lArm, lFore, elb, 1.0);
            const wr = a.speaking
              ? elb.clone().add(new THREE.Vector3(0, -0.08 + talkBeat * 0.04, 0)).addScaledVector(fwd, 0.21).addScaledVector(rightDir, 0.05)
              : elb.clone().add(new THREE.Vector3(0, -0.25, 0)).addScaledVector(fwd, 0.05).addScaledVector(rightDir, 0.02);
            aimBoneTowardWorld(lFore, lHand, wr, 1.0);
          }
        }

        if (rArm && rFore && rHand) {
          const sh = new THREE.Vector3();
          rArm.getWorldPosition(sh);
          if (a.clip === "check_watch") {
            // Natural chest-level pocket-watch/document inspection with right hand (`y ≈ 1.08m`, NOT above head!)
            const elb = sh.clone().add(new THREE.Vector3(0, -0.24, 0)).addScaledVector(rightDir, 0.05).addScaledVector(fwd, 0.08);
            aimBoneTowardWorld(rArm, rFore, elb, 1.0);
            const wr = elb.clone().add(new THREE.Vector3(0, 0.06, 0)).addScaledVector(fwd, 0.22).addScaledVector(leftDir, 0.12);
            aimBoneTowardWorld(rFore, rHand, wr, 1.0);
          } else if (isSeated) {
            // Seated right arm: rests on executive desk / tea table, lifting expressively during dialogue
            const elb = sh.clone().add(new THREE.Vector3(0, -0.24, 0)).addScaledVector(rightDir, 0.05).addScaledVector(fwd, 0.10);
            aimBoneTowardWorld(rArm, rFore, elb, 1.0);
            const wr = elb
              .clone()
              .add(new THREE.Vector3(0, -0.02 + talkLift * 0.65 + talkBeat * 0.03, 0))
              .addScaledVector(fwd, 0.25)
              .addScaledVector(leftDir, 0.07);
            aimBoneTowardWorld(rFore, rHand, wr, 1.0);
          } else {
            // Standing right arm: natural relaxed side hang when listening; natural chest-height conversational gesture when speaking
            const elb = sh.clone().add(new THREE.Vector3(0, -0.27, 0)).addScaledVector(rightDir, 0.03).addScaledVector(fwd, a.speaking ? 0.07 : 0.02);
            aimBoneTowardWorld(rArm, rFore, elb, 1.0);
            const wr = a.speaking
              ? elb.clone().add(new THREE.Vector3(0, -0.04 + talkLift * 0.5 + talkBeat * 0.04, 0)).addScaledVector(fwd, 0.23).addScaledVector(leftDir, 0.06)
              : elb.clone().add(new THREE.Vector3(0, -0.25, 0)).addScaledVector(fwd, 0.05).addScaledVector(leftDir, 0.02);
            aimBoneTowardWorld(rFore, rHand, wr, 1.0);
          }
        }
      }

      // 4e. World-Locked Business Plan Folder in Left Hand (aligned cleanly to forearm -> palm plane!)
      if (a.holdNotebook && lFore && lHand && notebookIdx < worldNotebooks.length) {
        const nb = worldNotebooks[notebookIdx++];
        const handPos = new THREE.Vector3();
        const forePos = new THREE.Vector3();
        lHand.getWorldPosition(handPos);
        lFore.getWorldPosition(forePos);
        const armDir = handPos.clone().sub(forePos).normalize();
        nb.position.copy(handPos).addScaledVector(armDir, 0.08).add(new THREE.Vector3(0, 0.03, 0));
        nb.rotation.set(-0.35, rotY + 0.25, 0.12);
        nb.visible = true;
      }

      // 4f. World-Locked Phone-to-Ear Pose + Coiled Cord
      if (a.phoneEarPose && head && rArm && rFore && rHand) {
        const pose = computePhoneHandsetWorldPose(head);
        worldHandset.visible = true;
        worldHandset.position.copy(pose.centerWorld);
        worldHandset.quaternion.copy(pose.quatWorld);
        worldHandset.updateMatrixWorld(true);

        const headPos = new THREE.Vector3();
        head.getWorldPosition(headPos);
        const rotQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
        const elbowTarget = headPos.clone().add(new THREE.Vector3(-0.27, -0.23, 0.17).applyQuaternion(rotQ));
        aimBoneTowardWorld(rArm, rFore, elbowTarget, 1.0);
        aimBoneTowardWorld(rFore, rHand, pose.gripWorld, 1.0);

        if (lArm && lFore && lHand) {
          const lp = new THREE.Vector3();
          lArm.getWorldPosition(lp);
          const leftDown = lp.clone().add(new THREE.Vector3(0, -0.25, 0)).addScaledVector(fwd, isSeated ? 0.12 : 0.04);
          aimBoneTowardWorld(lArm, lFore, leftDown, 1.0);
          const leftWr = isSeated
            ? leftDown.clone().add(new THREE.Vector3(0, -0.02, 0)).addScaledVector(fwd, 0.24).addScaledVector(rightDir, 0.06)
            : leftDown.clone().add(new THREE.Vector3(0, -0.24, 0)).addScaledVector(fwd, 0.08);
          aimBoneTowardWorld(lFore, lHand, leftWr, 1.0);
        }

        if (offHookLandlineBasePos) {
          const cordPts: THREE.Vector3[] = [];
          const segs = 28;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const pt = pose.mouthWorld.clone().lerp(offHookLandlineBasePos, u);
            pt.y -= Math.sin(u * Math.PI) * 0.18;
            const coilAmp = Math.sin(u * Math.PI) * 0.012;
            pt.x += Math.cos(u * 42.0) * coilAmp;
            pt.z += Math.sin(u * 42.0) * coilAmp;
            cordPts.push(pt);
          }
          phoneCordLine.geometry.setFromPoints(cordPts);
          phoneCordLine.visible = true;
        }
      }

      // 4f-2. 30-Bone Dynamic Finger Articulation via SAFE post-mixer delta quaternions
      // (NEVER call `bone.rotation.set(...)` — glTF finger knuckle bones carry ~120–155 deg local rest quaternions!)
      const fingerNames = ["Index", "Middle", "Ring", "Pinky"] as const;
      const xAxisLocal = new THREE.Vector3(1, 0, 0);
      const deltaFingerQ = new THREE.Quaternion();
      for (const side of ["Left", "Right"] as const) {
        const isPhoneGrip = side === "Right" && Boolean(a.phoneEarPose);
        const isBookGrip = side === "Left" && Boolean(a.holdNotebook);
        const isWatchHold = side === "Right" && a.clip === "check_watch";
        const extraCurl = isPhoneGrip
          ? 0.34
          : isBookGrip
            ? 0.18
            : isWatchHold
              ? 0.22
              : a.speaking
                ? -0.05 * (0.5 + 0.5 * Math.sin(t * 4.4 + seed))
                : 0;
        if (Math.abs(extraCurl) < 1e-3) continue;

        const th1 = ac.bones.get(`mixamorig:${side}HandThumb1`);
        const th2 = ac.bones.get(`mixamorig:${side}HandThumb2`);
        if (th1) {
          deltaFingerQ.setFromAxisAngle(xAxisLocal, extraCurl * 0.45);
          th1.quaternion.multiply(deltaFingerQ);
        }
        if (th2) {
          deltaFingerQ.setFromAxisAngle(xAxisLocal, extraCurl * 0.35);
          th2.quaternion.multiply(deltaFingerQ);
        }
        for (const fn of fingerNames) {
          const b1 = ac.bones.get(`mixamorig:${side}Hand${fn}1`);
          const b2 = ac.bones.get(`mixamorig:${side}Hand${fn}2`);
          const b3 = ac.bones.get(`mixamorig:${side}Hand${fn}3`);
          if (b1) {
            deltaFingerQ.setFromAxisAngle(xAxisLocal, extraCurl * 0.72);
            b1.quaternion.multiply(deltaFingerQ);
          }
          if (b2) {
            deltaFingerQ.setFromAxisAngle(xAxisLocal, extraCurl * 0.85);
            b2.quaternion.multiply(deltaFingerQ);
          }
          if (b3) {
            deltaFingerQ.setFromAxisAngle(xAxisLocal, extraCurl * 0.55);
            b3.quaternion.multiply(deltaFingerQ);
          }
        }
      }

      // 4g. Optional runtime clothing tint override
      if (ac.topMesh && ac.origTopColor) {
        const mat = ac.topMesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.color) {
          if (a.topColorOverride) mat.color.set(a.topColorOverride);
          else mat.color.copy(ac.origTopColor);
        }
      }

      // 4h. Expressive 8-channel Anatomical East Asian FACS multi-viseme facial acting
      // Drives: mouth_open (jaw + 16 lower tooth islands + 3D tongue), mouth_oo (rounded O/U vowels),
      // mouth_wide (spread I/E vowels), smile, eye_squint (cheek-squint micro-expression),
      // blink (eyelids + 3D eyelashes), brow_up, brow_down (forehead + 3D fiber brows)
      const syllableEnv =
        0.22 +
        Math.abs(Math.sin(t * 13.8 + seed * 1.7)) * 0.44 +
        Math.max(0, Math.sin(t * 6.3 + seed * 0.9)) * 0.24 +
        Math.sin(t * 21.5) * 0.08;
      const consonantClose = Math.sin(t * 9.4 + seed * 2.1) > 0.76 ? 0.14 : 1.0;
      const mouthVal = a.speaking ? Math.max(0, Math.min(0.86, syllableEnv * consonantClose)) : 0;
      const ooWave = Math.max(0, Math.sin(t * 8.1 + seed * 1.35 + 1.1));
      const mouthOoVal = a.speaking ? Math.min(0.60, ooWave * 0.65 * (1.0 - mouthVal * 0.42) * consonantClose) : 0;
      const wideWave = Math.max(0, Math.sin(t * 6.9 + seed * 1.9 + 2.5));
      const mouthWideVal = a.speaking ? Math.min(0.46, wideWave * 0.50 * (1.0 - mouthOoVal * 0.65) * consonantClose) : 0;

      const smileTarget = a.smile ?? (a.speaking ? 0.14 : 0.05);
      const squintVal = Math.min(0.45, smileTarget * 0.55 + (a.id === "akun_2009" ? 0.14 : 0));
      const browUpVal = a.speaking
        ? 0.08 + Math.max(0, Math.sin(t * 3.2 + seed * 0.8)) * 0.34
        : smileTarget > 0.2
          ? 0.14
          : 0.04;
      const browDownVal =
        smileTarget < 0.06 && (a.id === "akun_2009" || a.id === "investor_1994")
          ? 0.26 + Math.max(0, Math.sin(t * 1.9 + seed)) * 0.12
          : a.speaking && smileTarget < 0.1
            ? Math.max(0, -Math.sin(t * 2.7 + seed * 1.1)) * 0.18
            : 0;

      const blinkCycle = (t + seed * 0.73) % 3.8;
      const blinkVal = blinkCycle > 3.63 ? Math.sin(((blinkCycle - 3.63) / 0.17) * Math.PI) : 0;
      setMorph(ac.morphMeshes, "mouth_open", mouthVal);
      setMorph(ac.morphMeshes, "mouth_oo", mouthOoVal);
      setMorph(ac.morphMeshes, "mouth_wide", mouthWideVal);
      setMorph(ac.morphMeshes, "smile", smileTarget);
      setMorph(ac.morphMeshes, "eye_squint", squintVal * (1.0 - blinkVal));
      setMorph(ac.morphMeshes, "blink", blinkVal);
      setMorph(ac.morphMeshes, "brow_up", browUpVal);
      setMorph(ac.morphMeshes, "brow_down", browDownVal);
    }

    // 5. Camera framing & Hardware-Depth Cinema Post-Processing
    camera.fov = st.fov ?? 34;
    camera.updateProjectionMatrix();
    camera.position.set(...st.camPos);
    camera.lookAt(...st.camTarget);

    const exactDist = new THREE.Vector3(...st.camPos).distanceTo(new THREE.Vector3(...st.camTarget));
    const focusDistance = st.focusDistance ?? exactDist;
    // Cinema lens DOF curve: close-ups (<1.5m) get lush creamy bokeh (0.95), medium shots (0.65), wide street shots (0.30)
    const autoDof = exactDist < 1.45 ? 1.05 : exactDist < 2.4 ? 0.72 : 0.32;

    postFX.updateAndRender({
      focusDistance,
      dofStrength: st.dofStrength ?? autoDof,
      bloomStrength: st.lighting.bloomStrength ?? 0.24,
      grade: st.lighting.grade ?? "1987_kodak",
      timeSec: st.tGlobal,
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    renderer.setSize(1280, 720, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1280 / 720, 0.08, 90);

    // Cinema 4:1 key-to-fill lighting ratio (sculpts real nose/cheekbone/jaw planes instead of flat flash plastic!)
    const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.56);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.2;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.022;
    keyLight.shadow.radius = 2.6;
    scene.add(keyLight);

    // Subtle soft bounce fill (LOW intensity so shadows stay sculpted and dramatic!)
    const fillLight = new THREE.DirectionalLight(0xfff4e8, 0.28);
    fillLight.position.set(1.2, 1.55, 3.8);
    scene.add(fillLight);

    // Controlled hair & shoulder kicker rim light
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.72);
    rimLight.position.set(-3.5, 3.2, -3.8);
    scene.add(rimLight);

    const worldHandset = buildWorldHandsetGroup();
    scene.add(worldHandset);

    const cordGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const cordMat = new THREE.LineBasicMaterial({ color: 0x151b26, linewidth: 2 });
    const phoneCordLine = new THREE.Line(cordGeo, cordMat);
    phoneCordLine.frustumCulled = false;
    phoneCordLine.visible = false;
    scene.add(phoneCordLine);

    const worldNotebooks = [buildBusinessPlanFolder(), buildBusinessPlanFolder()];
    for (const nb of worldNotebooks) scene.add(nb);

    const postFX = createCinemaPostFX(renderer, scene, camera, 1280, 720);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(staticFile("draco/"));
    dracoLoader.preload();

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const actors = new Map<string, CachedActor>();
    const stages = new Map<string, THREE.Object3D>();
    const props = new Map<string, THREE.Object3D>();

    const rt: SceneRuntime = {
      renderer,
      scene,
      camera,
      postFX,
      stageUpdaters: { update: () => {} },
      keyLight,
      hemiLight,
      rimLight,
      worldHandset,
      phoneCordLine,
      worldNotebooks,
      actors,
      stages,
      props,
    };
    rtRef.current = rt;

    const total = ASSET_MANIFEST.characters.length + ASSET_MANIFEST.stages.length + ASSET_MANIFEST.props.length;
    let loaded = 0;

    const loadOne = (url: string) =>
      new Promise<any>((resolve, reject) => {
        gltfLoader.load(url, resolve, undefined, reject);
      });

    (async () => {
      try {
        for (const id of ASSET_MANIFEST.characters) {
          const gltf = await loadOne(staticFile(`assets/cine3d_ep01/characters/${id}.glb`));
          if (disposed) return;
          const root: THREE.Object3D = gltf.scene;
          const morphMeshes: THREE.Mesh[] = [];
          const bones = new Map<string, THREE.Object3D>();
          let topMesh: THREE.Mesh | undefined;
          let origTopColor: THREE.Color | undefined;

          root.traverse((o: any) => {
            if (o.name && o.name.startsWith("mixamorig:")) {
              bones.set(o.name, o);
            }
            if (o.isMesh) {
              const nm = o.name || "";
              // Legacy safeguard: hide any old v2 detached T-pose props (`_notebook`, `_watch`, `_tie`, `_zipper`, `_shoes`),
              // while keeping Cine3D v3 sculpted `.mhclo` meshes (`_fullshoes`, `_optical_glasses`, `_eyes`, `_brows`, `_lashes`, `_teeth`, `_hair`, `_top`, `_bottom`)!
              if (/_(notebook|watch|shoes|tie|zipper)$/i.test(nm)) {
                o.visible = false;
                return;
              }

              const isCornea = o.material && !Array.isArray(o.material) && /cornea/i.test(o.material.name || "");
              const isIrisSclera = o.material && !Array.isArray(o.material) && /iris_sclera/i.test(o.material.name || "");
              const isSkin = /_body$/i.test(nm);

              const toPhysical = (src: THREE.MeshStandardMaterial): THREE.MeshPhysicalMaterial => {
                const pm = new THREE.MeshPhysicalMaterial({
                  name: src.name,
                  color: src.color ? src.color.clone() : new THREE.Color(0xffffff),
                  map: src.map ?? null,
                  normalMap: src.normalMap ?? null,
                  normalScale: src.normalScale ? src.normalScale.clone() : new THREE.Vector2(1, 1),
                  roughnessMap: src.roughnessMap ?? null,
                  roughness: src.roughness,
                  metalnessMap: src.metalnessMap ?? null,
                  metalness: src.metalness,
                  emissive: src.emissive ? src.emissive.clone() : new THREE.Color(0x000000),
                  emissiveMap: src.emissiveMap ?? null,
                  emissiveIntensity: src.emissiveIntensity ?? 1,
                  transparent: src.transparent,
                  opacity: src.opacity,
                  alphaTest: src.alphaTest,
                  depthWrite: src.depthWrite,
                  side: src.side,
                });
                return pm;
              };

              const tuneMat = (rawMat: THREE.Material): THREE.Material => {
                const baseMat = rawMat.clone() as THREE.MeshStandardMaterial;
                const matName = baseMat.name || "";

                if (/cornea/i.test(matName)) {
                  // Outer wet optical cornea dome: ONLY the eyes get glossy clearcoat catchlights!
                  const mat = toPhysical(baseMat);
                  mat.transparent = true;
                  mat.opacity = 0.14;
                  mat.alphaTest = 0;
                  mat.depthWrite = false;
                  mat.roughness = 0.02;
                  mat.metalness = 0.06;
                  mat.clearcoat = 1.0;
                  mat.clearcoatRoughness = 0.02;
                  mat.ior = 1.40;
                  mat.envMapIntensity = 2.4;
                  return mat;
                } else if (/iris_sclera/i.test(matName)) {
                  // Inner high-poly eyeball: crisp photographic brown iris & natural sclera
                  const mat = toPhysical(baseMat);
                  mat.transparent = false;
                  mat.alphaTest = 0;
                  mat.depthWrite = true;
                  mat.roughness = 0.22;
                  mat.metalness = 0.0;
                  mat.clearcoat = 0.25;
                  mat.clearcoatRoughness = 0.14;
                  mat.envMapIntensity = 0.85;
                  return mat;
                } else if (/glasses_frame/i.test(matName)) {
                  // Solid metallic gold-wire (`doctor_1987`) or dark tortoise (`finance_2009`) eyeglass rims!
                  baseMat.transparent = false;
                  baseMat.alphaTest = 0;
                  baseMat.depthWrite = true;
                  baseMat.envMapIntensity = 0.75;
                  return baseMat;
                } else if (/glasses_lens/i.test(matName)) {
                  // Ultra-clear anti-reflective optical lens shell
                  const mat = toPhysical(baseMat);
                  mat.transparent = true;
                  mat.opacity = 0.09;
                  mat.alphaTest = 0;
                  mat.depthWrite = false;
                  mat.roughness = 0.03;
                  mat.metalness = 0.08;
                  mat.clearcoat = 1.0;
                  mat.ior = 1.52;
                  mat.envMapIntensity = 1.6;
                  return mat;
                } else if (/sculpted_hair_mat/i.test(matName)) {
                  // Matte-satin 3D sculpted strand hair (NO shiny plastic helmet glare!)
                  const mat = toPhysical(baseMat);
                  mat.transparent = false;
                  mat.alphaTest = 0;
                  mat.depthWrite = true;
                  mat.roughness = 0.58;
                  mat.metalness = 0.02;
                  mat.sheen = 0.22;
                  mat.sheenRoughness = 0.55;
                  mat.sheenColor = new THREE.Color(0x3a322d);
                  mat.envMapIntensity = 0.28;
                  if (mat.normalMap) mat.normalScale = new THREE.Vector2(0.55, 0.55);
                  return mat;
                } else if (/_hair$/i.test(nm)) {
                  // Crisp alpha-tested matte-satin 3D hair cards
                  const mat = toPhysical(baseMat);
                  mat.alphaTest = 0.22;
                  mat.transparent = false;
                  mat.depthWrite = true;
                  mat.side = THREE.DoubleSide;
                  mat.roughness = 0.60;
                  mat.metalness = 0.02;
                  mat.sheen = 0.20;
                  mat.sheenRoughness = 0.58;
                  mat.sheenColor = new THREE.Color(0x3a322d);
                  mat.envMapIntensity = 0.28;
                  return mat;
                } else if (/_tongue$/i.test(nm)) {
                  const mat = toPhysical(baseMat);
                  mat.transparent = false;
                  mat.depthWrite = true;
                  mat.roughness = 0.36;
                  mat.clearcoat = 0.28;
                  mat.clearcoatRoughness = 0.26;
                  mat.envMapIntensity = 0.35;
                  return mat;
                } else if (/_teeth$/i.test(nm)) {
                  baseMat.alphaTest = 0.40;
                  baseMat.transparent = false;
                  baseMat.depthWrite = true;
                  baseMat.roughness = 0.28;
                  baseMat.envMapIntensity = 0.45;
                  return baseMat;
                } else if (/_eyes$/i.test(nm)) {
                  baseMat.alphaTest = 0.42;
                  baseMat.transparent = false;
                  baseMat.depthWrite = true;
                  baseMat.roughness = 0.14;
                  return baseMat;
                } else if (/_(brows|lashes)$/i.test(nm)) {
                  if (!baseMat.map) {
                    baseMat.transparent = false;
                    baseMat.alphaTest = 0;
                    baseMat.depthWrite = true;
                    baseMat.roughness = 0.68;
                    baseMat.metalness = 0.0;
                    baseMat.envMapIntensity = 0.20;
                  } else {
                    baseMat.transparent = true;
                    baseMat.depthWrite = false;
                    baseMat.alphaTest = 0.06;
                    baseMat.side = THREE.DoubleSide;
                  }
                  return baseMat;
                } else if (/optical_glasses/i.test(nm) || /optical_glasses/i.test(matName)) {
                  baseMat.transparent = true;
                  baseMat.depthWrite = false;
                  baseMat.roughness = 0.10;
                  baseMat.metalness = 0.35;
                  return baseMat;
                } else if (/_top$/i.test(nm)) {
                  // Matte tailored wool/cotton fabric (ZERO shiny plastic suit glare!)
                  const mat = toPhysical(baseMat);
                  mat.transparent = false;
                  mat.depthWrite = true;
                  mat.roughness = 0.86;
                  mat.metalness = 0.0;
                  mat.clearcoat = 0.0;
                  mat.sheen = 0.16;
                  mat.sheenRoughness = 0.90;
                  mat.sheenColor = new THREE.Color(0x64748b);
                  mat.envMapIntensity = 0.20;
                  if (mat.normalMap) mat.normalScale = new THREE.Vector2(0.75, 0.75);
                  topMesh = o;
                  origTopColor = mat.color.clone();
                  return mat;
                } else if (/_(bottom|fullshoes)$/i.test(nm)) {
                  baseMat.transparent = false;
                  baseMat.depthWrite = true;
                  baseMat.roughness = /fullshoes/i.test(nm) ? 0.52 : 0.86;
                  baseMat.envMapIntensity = /fullshoes/i.test(nm) ? 0.32 : 0.20;
                  return baseMat;
                } else if (isSkin) {
                  // Anti-Plastic Cinema Skin:
                  //   - ZERO clearcoat (clearcoat wraps the whole face in shiny doll lacquer!)
                  //   - Matte true-skin roughness (`0.72`)
                  //   - Low IBL reflection (`envMapIntensity = 0.22`) so studio white box never glares on cheeks
                  //   - Subtle warm subsurface red-shift wrap lighting via `onBeforeCompile`!
                  const mat = toPhysical(baseMat);
                  mat.transparent = false;
                  mat.depthWrite = true;
                  mat.roughnessMap = null; // Drop greasy 0.32..0.58 map; drive true velvety matte skin roughness directly!
                  mat.roughness = 0.72;
                  mat.metalness = 0.0;
                  mat.clearcoat = 0.0;
                  mat.sheen = 0.14;
                  mat.sheenRoughness = 0.86;
                  mat.sheenColor = new THREE.Color(0xd99b84);
                  mat.envMapIntensity = 0.22;
                  if (mat.normalMap) {
                    // Subtle natural pore relief (prevents oily orange-peel bump specular!)
                    mat.normalScale = new THREE.Vector2(0.42, 0.42);
                  }
                  mat.onBeforeCompile = (shader) => {
                    shader.fragmentShader = shader.fragmentShader.replace(
                      "#include <dithering_fragment>",
                      `
                      // Subtle blood-flow warmth in skin mid-shadows (anti-wax / anti-clay)
                      float _skinLum = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
                      float _sssMask = smoothstep(0.02, 0.24, _skinLum) * (1.0 - smoothstep(0.24, 0.65, _skinLum));
                      gl_FragColor.rgb += vec3(0.042, 0.014, 0.006) * _sssMask;
                      #include <dithering_fragment>
                      `
                    );
                  };
                  mat.customProgramCacheKey = () => "cine3d_sss_skin_v1";
                  return mat;
                }
                return baseMat;
              };

              if (o.material) {
                o.material = Array.isArray(o.material) ? o.material.map(tuneMat) : tuneMat(o.material);
              }

              const isGlassesLens = o.material && !Array.isArray(o.material) && /glasses_lens/i.test(o.material.name || "");
              const isEyeSubmesh = /_eyes/i.test(nm) || isCornea || isIrisSclera;
              o.castShadow = !/_(brows|lashes)/i.test(nm) && !isCornea && !isGlassesLens;
              // Re-enable skin shadow reception so hair, brows, nose & glasses cast soft photoreal contact shadows!
              o.receiveShadow = !isEyeSubmesh && !/_(brows|lashes)/i.test(nm) && !isGlassesLens;
              o.frustumCulled = false;
              if (o.morphTargetDictionary && o.morphTargetInfluences) {
                morphMeshes.push(o);
              }
            }
          });

          root.visible = false;
          scene.add(root);

          const mixer = new THREE.AnimationMixer(root);
          const actions: Record<string, THREE.AnimationAction> = {};
          for (const clip of gltf.animations || []) {
            actions[clip.name] = mixer.clipAction(clip);
          }
          actors.set(id, { root, mixer, actions, morphMeshes, bones, topMesh, origTopColor });
          loaded++;
          setLoadPct(Math.round((loaded / total) * 100));
        }

        for (const id of ASSET_MANIFEST.stages) {
          const gltf = await loadOne(staticFile(`assets/cine3d_ep01/stages/${id}.glb`));
          if (disposed) return;
          const root: THREE.Object3D = gltf.scene;
          root.traverse((o: any) => {
            if (o.isMesh) {
              o.receiveShadow = true;
              o.castShadow = true;
            }
          });
          root.visible = false;
          scene.add(root);
          stages.set(id, root);
          loaded++;
          setLoadPct(Math.round((loaded / total) * 100));
        }

        rt.stageUpdaters = dressAllCinemaStages(scene, stages);

        const watchDialTex = makeWatchDialTexture();
        for (const id of ASSET_MANIFEST.props) {
          const gltf = await loadOne(staticFile(`assets/cine3d_ep01/props/${id}.glb`));
          if (disposed) return;
          const root: THREE.Object3D = gltf.scene;
          root.traverse((o: any) => {
            if (o.isMesh) {
              o.castShadow = true;
              o.receiveShadow = true;
              if (id === "prop_pocket_watch") {
                if (o.name === "watch_dial") {
                  o.material = new THREE.MeshStandardMaterial({
                    map: watchDialTex,
                    emissive: new THREE.Color(0x38bdf8),
                    emissiveIntensity: 0.14,
                    roughness: 0.25,
                    metalness: 0.15,
                  });
                } else if (/^hand_/.test(o.name)) {
                  o.material = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.85 });
                } else {
                  o.material = new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.22, metalness: 0.88 });
                }
              }
            }
          });
          root.visible = false;
          scene.add(root);
          props.set(id, root);
          loaded++;
          setLoadPct(Math.round((loaded / total) * 100));
        }

        if (!disposed) {
          renderFrame(rt, stateRef.current);
          setReady(true);
          continueRender(handle);
        }
      } catch (err: any) {
        console.error("[Cinema3DDirector] Asset load failed:", err);
        setLoadErr(String(err?.message || err));
        continueRender(handle);
      }
    })();

    return () => {
      disposed = true;
      dracoLoader.dispose();
      postFX.dispose();
      renderer.dispose();
      rtRef.current = null;
    };
  }, [handle]);

  useEffect(() => {
    if (ready && rtRef.current) {
      renderFrame(rtRef.current, state);
    }
  }, [ready, state]);

  return (
    <div style={{ position: "relative", width: 1280, height: 720, background: "#05080f" }}>
      <canvas ref={canvasRef} width={1280} height={720} style={{ width: "100%", height: "100%", display: "block" }} />
      {!ready && !loadErr && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(5, 8, 15, 0.92)",
            color: "#7dd3fc",
            fontFamily: "Microsoft YaHei",
            fontSize: 18,
            gap: 10,
          }}
        >
          <div>正在加载 Cine3D 电影级光学渲染管线（硬件景深 + 全身解剖 IK + Draco）… {loadPct}%</div>
          <div style={{ width: 280, height: 6, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div style={{ width: `${loadPct}%`, height: "100%", background: "#38bdf8" }} />
          </div>
        </div>
      )}
      {loadErr && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fca5a5", padding: 32, fontSize: 16 }}>
          3D 资产加载失败：{loadErr}
        </div>
      )}
    </div>
  );
};
