/**
 * Decoupled Hardware-Depth Cinema Optical Pipeline (`src/rebirth_3d/CinemaPostFX.ts`)
 *
 * Architecture (100% immune to WebGL2 FBO DepthTexture feedback loops & async frame-0 black screens):
 *   1. Dedicated `sceneRT` (with `HalfFloatType` color + `UnsignedIntType` `DepthTexture`) renders the 3D PBR scene
 *      ONCE via `renderer.render(scene, camera)` and immediately unbinds (`renderer.setRenderTarget(null)`).
 *   2. Separate `EffectComposer` ping-pong buffers (`depthBuffer: false`, NO `depthTexture` attached — zero FBO feedback loop!):
 *      - Pass 1 (`CinemaDepthOpticsShader`, `textureID = "uUnused"`): reads `uSceneColor = sceneRT.texture` + `tDepth = sceneDepthTexture`
 *        to compute Screen-Space Contact AO + 20-Tap Golden-Angle Vogel Disk Optical Bokeh DOF (with HDR NaN/Inf clamp).
 *      - Pass 2 (`UnrealBloomPass`): halation on lamps, Hangzhou skyline windows & pocket-watch cyan vortex.
 *      - Pass 3 (`OutputPass`): ACES Filmic tone mapping + sRGB transfer.
 *      - Pass 4 (`CinemaGradeShader`): Era split-toning, soft S-curve contrast, optical vignette & 35mm fine grain.
 *      - Pass 5 (`FXAAShader`): 100% synchronous frame-0 anti-aliasing straight to `<canvas>` (no async `Image.onload` race!).
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";

export type CinemaColorGrade = "2009_cold" | "2026_cyber" | "1987_kodak" | "1994_amber" | "watch_vortex";

export interface CinemaOpticsParams {
  focusDistance: number;
  dofStrength: number;
  bloomStrength?: number;
  grade: CinemaColorGrade;
  timeSec: number;
}

const GRADE_PRESETS: Record<
  CinemaColorGrade,
  { shadowTint: [number, number, number]; highlightTint: [number, number, number]; saturation: number; contrast: number; vignette: number }
> = {
  "2009_cold": {
    shadowTint: [0.89, 0.96, 1.09],
    highlightTint: [0.95, 1.00, 1.05],
    saturation: 0.90,
    contrast: 1.08,
    vignette: 0.34,
  },
  "2026_cyber": {
    shadowTint: [0.88, 0.95, 1.12],
    highlightTint: [1.05, 1.01, 0.95],
    saturation: 1.05,
    contrast: 1.09,
    vignette: 0.30,
  },
  "1987_kodak": {
    shadowTint: [1.02, 0.97, 0.89],
    highlightTint: [1.07, 1.02, 0.93],
    saturation: 1.06,
    contrast: 1.06,
    vignette: 0.26,
  },
  "1994_amber": {
    shadowTint: [1.04, 0.96, 0.87],
    highlightTint: [1.09, 1.01, 0.91],
    saturation: 1.04,
    contrast: 1.07,
    vignette: 0.30,
  },
  watch_vortex: {
    shadowTint: [0.84, 0.96, 1.14],
    highlightTint: [0.96, 1.05, 1.12],
    saturation: 1.12,
    contrast: 1.10,
    vignette: 0.40,
  },
};

const CinemaDepthOpticsShader = {
  uniforms: {
    uSceneColor: { value: null },
    tDepth: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uNear: { value: 0.08 },
    uFar: { value: 90.0 },
    uFocusDist: { value: 2.0 },
    uDofStrength: { value: 0.85 },
    uAoStrength: { value: 0.36 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D uSceneColor;
    uniform sampler2D tDepth;
    uniform vec2 uResolution;
    uniform float uNear;
    uniform float uFar;
    uniform float uFocusDist;
    uniform float uDofStrength;
    uniform float uAoStrength;
    varying vec2 vUv;

    float linearizeDepth(float d) {
      float z = clamp(d, 0.0, 1.0) * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - z * (uFar - uNear)));
    }

    float circleOfConfusion(float dist) {
      float diff = abs(dist - uFocusDist);
      float effective = max(0.0, diff - 0.28);
      float coc = (effective / max(0.85, uFocusDist * dist * 0.32)) * uDofStrength;
      return clamp(coc, 0.0, 1.0);
    }

    vec3 safeHdr(vec3 c) {
      // Guard against NaN / Inf poisoning downstream UnrealBloomPass mipmaps
      return clamp(c, vec3(0.0), vec3(24.0));
    }

    void main() {
      vec2 texel = 1.0 / uResolution;
      float rawD = texture2D(tDepth, vUv).x;
      float centerDist = linearizeDepth(rawD);
      vec3 baseRgb = safeHdr(texture2D(uSceneColor, vUv).rgb);

      // 1. Screen-Space Depth Contact AO (grounds shoes, collars, desk props)
      float ao = 1.0;
      if (rawD < 0.9995) {
        float occ = 0.0;
        for (int i = 0; i < 8; i++) {
          float ang = float(i) * 0.785398;
          vec2 dir = vec2(cos(ang), sin(ang));
          float sd1 = linearizeDepth(texture2D(tDepth, vUv + dir * texel * 5.0).x);
          float sd2 = linearizeDepth(texture2D(tDepth, vUv + dir * texel * 12.0).x);
          float d1 = centerDist - sd1;
          float d2 = centerDist - sd2;
          if (d1 > 0.008 && d1 < 0.22) occ += 1.0;
          if (d2 > 0.015 && d2 < 0.35) occ += 0.65;
        }
        ao = 1.0 - clamp(occ / 11.0, 0.0, 1.0) * uAoStrength;
      }

      // 2. 20-Tap Golden-Angle Vogel Disk Optical Bokeh DOF
      float centerCoC = circleOfConfusion(centerDist);
      vec3 accum = baseRgb * ao;
      float totalW = 1.0;

      if (centerCoC > 0.015) {
        float maxRadPx = 10.5;
        for (int i = 1; i <= 20; i++) {
          float fi = float(i);
          float r = sqrt(fi / 20.0) * centerCoC * maxRadPx;
          float theta = fi * 2.39996323;
          vec2 sampleUv = clamp(vUv + vec2(cos(theta), sin(theta)) * texel * r, vec2(0.001), vec2(0.999));
          float sDist = linearizeDepth(texture2D(tDepth, sampleUv).x);
          float sCoC = circleOfConfusion(sDist);
          float w = (sDist < centerDist - 0.18) ? sCoC : 1.0;
          vec3 sCol = safeHdr(texture2D(uSceneColor, sampleUv).rgb);
          float lum = dot(sCol, vec3(0.2126, 0.7152, 0.0722));
          float bokehBoost = 1.0 + smoothstep(0.85, 2.2, lum) * 0.32 * centerCoC;
          accum += sCol * w * bokehBoost;
          totalW += w;
        }
      }

      gl_FragColor = vec4(accum / max(1.0, totalW), 1.0);
    }
  `,
};

const CinemaGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uShadowTint: { value: new THREE.Vector3(1, 1, 1) },
    uHighlightTint: { value: new THREE.Vector3(1, 1, 1) },
    uSaturation: { value: 1.0 },
    uContrast: { value: 1.06 },
    uVignette: { value: 0.28 },
    uTime: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uVignette;
    uniform float uTime;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float r2 = dot(centered, centered);
      vec2 caOffset = centered * (0.0011 * r2);
      float r = texture2D(tDiffuse, vUv + caOffset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - caOffset).b;
      vec3 col = vec3(r, g, b);

      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 tint = mix(uShadowTint, uHighlightTint, smoothstep(0.10, 0.85, luma));
      col *= tint;

      float luma2 = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma2), col, uSaturation);

      col = (col - 0.45) * uContrast + 0.45;

      float vig = 1.0 - smoothstep(0.20, 0.88, r2 * 1.42) * uVignette;
      col *= vig;

      float grainSeed = floor(uTime * 24.0) * 0.173;
      float noise = hash12(vUv * vec2(1280.0, 720.0) + grainSeed) - 0.5;
      float grainMask = (1.0 - smoothstep(0.75, 1.0, luma2)) * 0.018;
      col += noise * grainMask;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

export interface CinemaPostFXRuntime {
  composer: EffectComposer;
  envTexture: THREE.Texture;
  pmrem: THREE.PMREMGenerator;
  depthOpticsPass: ShaderPass;
  bloomPass: UnrealBloomPass;
  gradePass: ShaderPass;
  fxaaPass: ShaderPass;
  updateAndRender: (params: CinemaOpticsParams) => void;
  dispose: () => void;
}

export function createCinemaPostFX(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width = 1280,
  height = 720
): CinemaPostFXRuntime {
  // 1. PBR Image-Based Lighting via PMREM RoomEnvironment
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  const envTexture = envRT.texture;
  scene.environment = envTexture;
  // Tame global white-box studio IBL so dark suits, hair & matte skin NEVER look like shiny plastic!
  (scene as any).environmentIntensity = 0.34;
  roomEnv.dispose();

  // 2. Dedicated offscreen Scene RenderTarget with Hardware DepthTexture (NEVER passed to EffectComposer -> ZERO FBO feedback loop!)
  const sceneDepthTexture = new THREE.DepthTexture(width, height);
  sceneDepthTexture.format = THREE.DepthFormat;
  sceneDepthTexture.type = THREE.UnsignedIntType;
  sceneDepthTexture.minFilter = THREE.NearestFilter;
  sceneDepthTexture.magFilter = THREE.NearestFilter;

  const sceneRT = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    depthTexture: sceneDepthTexture,
  });

  // 3. Separate Ping-Pong EffectComposer RenderTarget (depthBuffer: false, NO depthTexture!)
  const composerRT = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });

  const composer = new EffectComposer(renderer, composerRT);
  composer.setSize(width, height);

  // Pass 1: Hardware-Depth Contact AO + 20-Tap Vogel Optical Bokeh (pass "uUnusedRead" so ShaderPass never clobbers uSceneColor!)
  const depthOpticsPass = new ShaderPass(CinemaDepthOpticsShader, "uUnusedRead");
  depthOpticsPass.uniforms["uSceneColor"].value = sceneRT.texture;
  depthOpticsPass.uniforms["tDepth"].value = sceneDepthTexture;
  depthOpticsPass.uniforms["uResolution"].value.set(width, height);
  composer.addPass(depthOpticsPass);

  // Pass 2: Cinematic Halation / Practical Light Bloom
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.24, 0.52, 0.85);
  composer.addPass(bloomPass);

  // Pass 3: ACES Filmic ToneMapping + sRGB OutputPass
  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  // Pass 4: Era Split-Toning + Optical Vignette + 35mm Fine Grain
  const gradePass = new ShaderPass(CinemaGradeShader);
  composer.addPass(gradePass);

  // Pass 5: Synchronous FXAA Anti-Aliasing (renders straight to screen on frame 0 without async Image.onload wait!)
  const fxaaPass = new ShaderPass(FXAAShader);
  fxaaPass.uniforms["resolution"].value.set(1 / width, 1 / height);
  composer.addPass(fxaaPass);

  let fallbackDirect = false;

  const updateAndRender = (params: CinemaOpticsParams) => {
    if (fallbackDirect) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }

    try {
      // Step A: Render 3D scene color + hardware depth into dedicated `sceneRT`, then unbind FBO completely!
      renderer.setRenderTarget(sceneRT);
      const gl = renderer.getContext();
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        fallbackDirect = true;
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        return;
      }
      renderer.clear(true, true, true);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);

      // Step B: Run decoupled post-FX pipeline -> final canvas
      depthOpticsPass.uniforms["uSceneColor"].value = sceneRT.texture;
      depthOpticsPass.uniforms["tDepth"].value = sceneDepthTexture;
      depthOpticsPass.uniforms["uNear"].value = camera.near;
      depthOpticsPass.uniforms["uFar"].value = camera.far;
      depthOpticsPass.uniforms["uFocusDist"].value = Math.max(0.35, params.focusDistance);
      depthOpticsPass.uniforms["uDofStrength"].value = params.dofStrength;

      bloomPass.strength = params.bloomStrength ?? 0.24;

      const preset = GRADE_PRESETS[params.grade] || GRADE_PRESETS["1987_kodak"];
      gradePass.uniforms["uShadowTint"].value.set(...preset.shadowTint);
      gradePass.uniforms["uHighlightTint"].value.set(...preset.highlightTint);
      gradePass.uniforms["uSaturation"].value = preset.saturation;
      gradePass.uniforms["uContrast"].value = preset.contrast;
      gradePass.uniforms["uVignette"].value = preset.vignette;
      gradePass.uniforms["uTime"].value = params.timeSec;

      composer.render();
    } catch (err) {
      console.warn("[CinemaPostFX] Falling back to direct ACES render:", err);
      fallbackDirect = true;
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }
  };

  const dispose = () => {
    envRT.dispose();
    pmrem.dispose();
    sceneDepthTexture.dispose();
    sceneRT.dispose();
    composerRT.dispose();
    composer.dispose();
  };

  return {
    composer,
    envTexture,
    pmrem,
    depthOpticsPass,
    bloomPass,
    gradePass,
    fxaaPass,
    updateAndRender,
    dispose,
  };
}
