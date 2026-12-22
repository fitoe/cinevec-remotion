#!/usr/bin/env node
/**
 * Official VF02 (`.vf`) Exporter for 《重生之回到40年前做医美》 Pilot Look-Dev Pack
 *  - Multi-plane comic-ink stages + articulated character symbols + native ECU inserts
 *  - Strict Rust radial_gradient (`color_inner` / `color_outer`) era-light VFX + dust/glow particles
 *  - Full embedded Audio-First TTS + procedural Foley tracks + rendered WebP cover (`flag 0x02`)
 *  - Verified by `vf-quality-gate.mjs` (all 8 physical locks!)
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runVisualQaContactSheet } from "./visual-qa-contact-sheet.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out", "rebirth-pilot");
const TMP_DIR = path.join(OUT_DIR, "_build");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

fs.mkdirSync(TMP_DIR, { recursive: true });

const timings = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "audio", "rebirth-pilot-timings.json"), "utf8")
);

// 1. Build SSR bundle for our Rebirth comic-ink SVG components
const ssrEntry = path.join(TMP_DIR, "ssr-rebirth.tsx");
fs.writeFileSync(
  ssrEntry,
  `import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AkunPuppet, Finance2009Puppet, Auntie1987Puppet, YoungWomen1987Puppet } from "../../../src/rebirth/ComicPuppets";
import { Stage2009ClinicNight, Stage1987StreetMorning, Stage2002OfficeCrtNight } from "../../../src/rebirth/ComicStages";
import { EcuPocketWatch, EcuLandlineRefunds2009, EcuMirrorGraying, EcuCrtAdCopy2002 } from "../../../src/rebirth/ComicECUs";

function wrap(el: React.ReactElement): string {
  const raw = renderToStaticMarkup(el);
  return raw.startsWith("<svg") ? raw.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ') : raw;
}

export const renderers: Record<string, () => string> = {
  stage_2009_closed: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><Stage2009ClinicNight t={1.0} doorOpen={0} /></svg>),
  stage_2009_open: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><Stage2009ClinicNight t={2.2} doorOpen={0.9} /></svg>),
  stage_1987: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><Stage1987StreetMorning t={1.4} /></svg>),
  stage_2002: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><Stage2002OfficeCrtNight t={1.8} /></svg>),

  ecu_landline: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><EcuLandlineRefunds2009 t={2.4} /></svg>),
  ecu_mirror_p04: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><EcuMirrorGraying t={2.2} grayStart={0.35} /></svg>),
  ecu_mirror_tC02: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><EcuMirrorGraying t={2.5} grayStart={0.75} /></svg>),
  ecu_watch_title: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><EcuPocketWatch t={1.55} showTitle={false} /></svg>),
  ecu_crt_copy: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><EcuCrtAdCopy2002 t={2.6} /></svg>),

  akun_1987_offer: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="1987" pose="confident_offer" t={1.0} x={430} y={585} scale={1.26} speaking /></svg>),
  akun_1987_freeze: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="1987" pose="awkward_freeze" t={1.0} x={640} y={595} scale={1.38} /></svg>),
  akun_1987_talk: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="1987" pose="talk_urgent" t={1.2} x={410} y={588} scale={1.26} speaking /></svg>),
  akun_2002_calm: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="2002_night" pose="calm" t={1.0} x={560} y={565} scale={1.32} /></svg>),
  akun_2002_rub: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="2002_night" pose="rub_forehead" t={1.4} x={565} y={575} scale={1.38} /></svg>),
  akun_2009_phone: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="2009_night" pose="phone_hold" t={1.2} x={500} y={505} scale={1.34} grayTemple={0.45} speaking /><rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} /><rect x={120} y={505} width={760} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} /></svg>),
  akun_2009_slump: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><AkunPuppet era="2009_night" pose="slump_chair" t={1.2} x={560} y={518} scale={1.32} grayTemple={1.0} speaking /><rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} /><rect x={120} y={505} width={760} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} /></svg>),

  finance_2009: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><Finance2009Puppet t={1.0} x={830} y={575} scale={1.28} speaking /></svg>),
  auntie_1987: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><Auntie1987Puppet t={1.0} x={780} y={588} scale={1.28} waving speaking /></svg>),
  girls_1987: () => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720"><YoungWomen1987Puppet t={1.0} x={810} y={588} scale={1.24} speaking /></svg>),
};
`,
  "utf8"
);

const esbuildPkg = path.join(ROOT, "node_modules", "esbuild", "lib", "main.js");
const { build } = await import(pathToFileURL(esbuildPkg).href);
const ssrOut = path.join(TMP_DIR, "ssr-rebirth.cjs");
await build({
  entryPoints: [ssrEntry],
  bundle: true,
  format: "cjs",
  platform: "node",
  outfile: ssrOut,
  jsx: "automatic",
});
const { renderers } = await import(pathToFileURL(ssrOut).href);

// 2. Import each rendered SVG into a native VF02 VectorSymbol via vectorfilm-cli.exe
const symCache = new Map();
function importSymbol(key, isArticulated = false) {
  if (symCache.has(key)) return key;
  const svgPath = path.join(TMP_DIR, `${key}.svg`);
  const jsonPath = path.join(TMP_DIR, `${key}.json`);
  fs.writeFileSync(svgPath, renderers[key](), "utf8");
  const r = spawnSync(VF_CLI, ["import-svg", "--out", jsonPath, "--id", key, svgPath], {
    stdio: "pipe",
  });
  if (r.status !== 0 || !fs.existsSync(jsonPath)) {
    throw new Error(`import-svg failed for ${key}: ${r.stderr?.toString() || r.stdout?.toString()}`);
  }
  const sym = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  symCache.set(key, {
    ...sym,
    id: key,
    ...(isArticulated ? { duration: 2.0 } : {}),
  });
  return key;
}

for (const k of Object.keys(renderers)) {
  const isChar = k.startsWith("akun_") || k.startsWith("finance_") || k.startsWith("auntie_") || k.startsWith("girls_");
  importSymbol(k, isChar);
}

// 3. Build 15 multi-layered cinema shots (Audio-First durations matching RebirthPilotFilm.tsx)
const FPS = 24;
const dl = timings.dialogue;
const sx = timings.sfx;

const SHOTS_SPEC = [
  { id: "p01", frames: 86, bg: "ecu_landline", chars: [], eraColor: [184, 212, 227], badge: "序幕 · 2009年 凌晨两点 · 某医美机构", zoom: [1.0, 1.14], pan: [-6, 6], subs: [] },
  { id: "p02", frames: 248, bg: "stage_2009_closed", chars: ["akun_2009_phone"], eraColor: [184, 212, 227], badge: "序幕 · 2009年 凌晨两点", zoom: [1.0, 1.06], pan: [-8, 8], subs: [{ t0: 0.15, t1: 6.6, text: `供应商（电话）：${dl.rb_p02_supplier.text}` }, { t0: 6.75, t1: 10.1, text: `阿焜：${dl.rb_p02_akun.text}` }] },
  { id: "p03", frames: 118, bg: "stage_2009_open", chars: ["akun_2009_phone", "finance_2009"], eraColor: [184, 212, 227], badge: "序幕 · 2009年 凌晨两点", zoom: [1.0, 1.08], pan: [12, -10], subs: [{ t0: 0.4, t1: 4.8, text: `财务：${dl.rb_p03_finance.text}` }] },
  { id: "p04", frames: 108, bg: "ecu_mirror_p04", chars: [], eraColor: [184, 212, 227], badge: "序幕 · 2009年 凌晨两点", zoom: [1.0, 1.18], pan: [0, 0], subs: [{ t0: 0.75, t1: 3.8, text: `阿焜：${dl.rb_p04_akun.text}` }] },
  { id: "p05", frames: 138, bg: "ecu_watch_title", chars: [], eraColor: [56, 189, 248], badge: "《重生之回到40年前做医美》", zoom: [1.14, 1.0], pan: [0, 0], subs: [], fadeOut: 0.45 },

  { id: "tA01", frames: 116, bg: "stage_1987", chars: ["akun_1987_offer", "auntie_1987"], eraColor: [200, 176, 120], badge: "测试镜 A · 1987年 清晨 · 省会老街（镜10）", zoom: [1.0, 1.07], pan: [-16, 14], fadeIn: 0.45, subs: [{ t0: 0.5, t1: 4.6, text: `阿焜：${dl.rb_tA01_akun.text}` }] },
  { id: "tA02", frames: 66, bg: "stage_1987", chars: ["akun_1987_freeze", "auntie_1987"], eraColor: [200, 176, 120], badge: "测试镜 A · 1987年 清晨（镜10）", zoom: [1.04, 1.10], pan: [6, -6], subs: [{ t0: 0.3, t1: 2.3, text: `大姐：${dl.rb_tA02_auntie.text}` }] },
  { id: "tA03", frames: 214, bg: "stage_1987", chars: ["akun_1987_talk", "girls_1987"], eraColor: [200, 176, 120], badge: "测试镜 A · 1987年 清晨（镜10）", zoom: [1.0, 1.08], pan: [-10, 12], subs: [{ t0: 0.25, t1: 7.3, text: `阿焜：${dl.rb_tA03_akun.text}` }, { t0: 7.35, t1: 8.8, text: `姑娘：${dl.rb_tA03_girl.text}` }] },
  { id: "tA04", frames: 72, bg: "stage_1987", chars: ["akun_1987_freeze"], eraColor: [200, 176, 120], badge: "测试镜 A · 1987年 清晨（镜10）", zoom: [1.0, 1.32], pan: [0, 0], fadeOut: 0.45, subs: [] },

  { id: "tB01", frames: 78, bg: "stage_2002", chars: ["akun_2002_calm"], eraColor: [44, 123, 229], badge: "测试镜 B · 2002年 深夜 · 老板办公室（镜38）", zoom: [1.0, 1.06], pan: [18, -14], fadeIn: 0.45, subs: [] },
  { id: "tB02", frames: 122, bg: "ecu_crt_copy", chars: [], eraColor: [44, 123, 229], badge: "测试镜 B · 2002年 深夜（镜38）", zoom: [1.0, 1.05], pan: [0, 0], subs: [{ t0: 0.4, t1: 4.8, text: `阿焜：${dl.rb_tB02_akun.text}` }] },
  { id: "tB03", frames: 88, bg: "stage_2002", chars: ["akun_2002_rub"], eraColor: [44, 123, 229], badge: "测试镜 B · 2002年 深夜（镜38）", zoom: [1.0, 1.15], pan: [-6, 6], fadeOut: 0.45, subs: [] },

  { id: "tC01", frames: 78, bg: "stage_2009_open", chars: ["akun_2009_phone", "finance_2009"], eraColor: [184, 212, 227], badge: "测试镜 C · 2009年 凌晨两点 · 回到序幕（镜54）", zoom: [1.0, 1.10], pan: [10, -8], fadeIn: 0.45, subs: [] },
  { id: "tC02", frames: 96, bg: "ecu_mirror_tC02", chars: [], eraColor: [184, 212, 227], badge: "测试镜 C · 2009年 回到序幕（镜54）", zoom: [1.0, 1.22], pan: [0, 0], subs: [{ t0: 0.5, t1: 3.6, text: `阿焜：${dl.rb_tC02_akun.text}` }] },
  { id: "tC03", frames: 126, bg: "stage_2009_closed", chars: ["akun_2009_slump"], eraColor: [184, 212, 227], badge: "测试镜 C · 2009年 回到序幕（镜54）", zoom: [1.14, 1.0], pan: [0, 0], fadeOut: 0.45, subs: [{ t0: 0.35, t1: 4.4, text: `阿焜：${dl.rb_tC03_akun.text}` }] },
];

const vfShots = [];
const shotStartMap = {};
let globalT = 0;

for (const sh of SHOTS_SPEC) {
  const dur = +(sh.frames / FPS).toFixed(3);
  shotStartMap[sh.id] = globalT;
  const [er, eg, eb] = sh.eraColor;

  const fullRectD = "M 0 0 L 1280 0 L 1280 720 L 0 720 Z";
  const barTopD = "M 0 0 L 1280 0 L 1280 86 L 0 86 Z";
  const barBotD = "M 0 634 L 1280 634 L 1280 720 L 0 720 Z";

  const layers = [
    // Layer 1: Background stage or native ECU symbol (import-svg centers 1280x720 around (0,0) -> place at [640, 360])
    {
      id: `${sh.id}_bg`,
      symbol_instance: { symbol: sh.bg },
      transform: { position: [640, 360], scale: [1, 1], rotation: 0, opacity: 1, z: 10 },
    },
    // Layer 2: Era Monochrome Atmospheric Radial Glow (Strict Rust radial_gradient schema!)
    {
      id: `${sh.id}_vfx_glow`,
      blend_mode: "screen",
      vector_shape: {
        d: fullRectD,
        fill: {
          kind: "radial_gradient",
          center: [640, 260],
          radius: 620,
          color_inner: [er, eg, eb, 68],
          color_outer: [er, eg, eb, 0],
        },
      },
      transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: { keyframes: [[0, 0.72], [+(dur * 0.5).toFixed(2), 0.96, "ease_in_out"], [dur, 0.76, "ease_in_out"]] }, z: 35 },
    },
    // Layer 3: Native 60fps Floating Dust / Era Particles VFX
    {
      id: `${sh.id}_vfx_particles`,
      particles: {
        seed: 200 + vfShots.length * 19,
        rate: 14,
        lifetime: 5.0,
        spread: [1240, 540],
        velocity: [8, -12],
        velocity_jitter: [10, 10],
        gravity: [0, -2],
        color: [er, eg, eb, 145],
        size: 2.0,
      },
      transform: { position: [640, 360], scale: [1, 1], rotation: 0, opacity: 0.65, z: 45 },
    },
    // Layer 4: Cinema Vignette Frame
    {
      id: `${sh.id}_vfx_vignette`,
      screen_space: true,
      vector_shape: {
        d: fullRectD,
        fill: {
          kind: "radial_gradient",
          center: [640, 360],
          radius: 760,
          color_inner: [5, 8, 15, 0],
          color_outer: [5, 8, 15, 175],
        },
      },
      transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: 1, z: 80 },
    },
    // Full-bleed 16:9 production frame: NO black letterbox bars and NO top-left corner scene badges.
  ];

  // Articulated Character Layers with subtle breathing/sway rotational keyframes
  sh.chars.forEach((ck, idx) => {
    layers.push({
      id: `${sh.id}_char_${idx}`,
      symbol_instance: { symbol: ck },
      transform: {
        position: { keyframes: [[0, [640 + (idx === 1 ? 18 : 0), 360]], [dur, [640, 357], "ease_in_out"]] },
        scale: [1, 1],
        rotation: { keyframes: [[0, idx % 2 === 0 ? -0.4 : 0.5], [+(dur * 0.5).toFixed(2), idx % 2 === 0 ? 0.5 : -0.4], [dur, 0]] },
        opacity: 1,
        z: 24 + idx * 3,
      },
    });
  });

  // Native VF02 Typography Overlay for 2002 CRT Screen & 1987 Barbershop Sign (guarantees crisp vector text in VF02)
  if (sh.bg === "ecu_crt_copy") {
    layers.push(
      {
        id: `${sh.id}_crt_win`,
        vector_shape: { d: "M 258 221 L 1022 221 L 1022 531 L 258 531 Z", fill: { kind: "solid", color: [250, 252, 255, 255] } },
        transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: 1, z: 48 },
      },
      {
        id: `${sh.id}_crt_bar`,
        vector_shape: { d: "M 258 183 L 1022 183 L 1022 221 L 258 221 Z", fill: { kind: "solid", color: [30, 78, 156, 255] } },
        transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: 1, z: 49 },
      },
      {
        id: `${sh.id}_crt_title`,
        text: { content: "广告投放方案_终稿_改6.doc - 文档编辑", font_size: 18, max_width: 720, line_height: 1.2, color: [255, 255, 255, 255], align: "left" },
        transform: { position: [274, 193], scale: [1, 1], rotation: 0, opacity: 1, z: 50 },
      },
      {
        id: `${sh.id}_crt_copy1`,
        text: { content: "专业整形，改变人生。｜", font_size: 42, max_width: 700, line_height: 1.2, color: [14, 26, 51, 255], align: "left" },
        transform: { position: [302, 310], scale: [1, 1], rotation: 0, opacity: { keyframes: [[0, 1], [3.6, 1], [3.8, 0], [dur, 0]] }, z: 50 },
      },
      {
        id: `${sh.id}_crt_hint`,
        text: { content: "2002年春季报纸 / 户外广告主标题草稿（未敲下确定键）", font_size: 17, max_width: 700, line_height: 1.2, color: [100, 116, 139, 255], align: "left" },
        transform: { position: [302, 396], scale: [1, 1], rotation: 0, opacity: 1, z: 50 },
      }
    );
  }
  if (sh.bg === "stage_1987") {
    layers.push({
      id: `${sh.id}_barber_sign`,
      anchor: "center",
      text: { content: "红星理发店", font_size: 24, max_width: 280, line_height: 1.2, color: [14, 26, 51, 255], align: "center" },
      transform: { position: [925, 326], scale: [1, 1], rotation: 0, opacity: 0.92, z: 18 },
    });
  }

  // Subtitles
  sh.subs.forEach((sub, si) => {
    const opKfs = [];
    if (sub.t0 > 0.02) opKfs.push([0, 0], [+(sub.t0 - 0.01).toFixed(3), 0]);
    opKfs.push([sub.t0, 1], [Math.max(sub.t0 + 0.05, +(sub.t1 - 0.02).toFixed(3)), 1]);
    if (sub.t1 < dur - 0.02) opKfs.push([sub.t1, 0], [dur, 0]);
    layers.push({
      id: `${sh.id}_sub_${si}`,
      screen_space: true,
      anchor: "center",
      text: {
        content: sub.text,
        font_size: 22,
        max_width: 1120,
        line_height: 1.25,
        color: [248, 250, 252, 255],
        stroke_color: [5, 8, 15, 240],
        stroke_width: 3.2,
        align: "center",
      },
      transform: {
        position: [640, 672],
        scale: [1, 1],
        rotation: 0,
        opacity: opKfs.length > 1 ? { keyframes: opKfs } : 1,
        z: 96,
      },
    });
  });

  vfShots.push({
    id: sh.id,
    start: +globalT.toFixed(3),
    duration: dur,
    camera: {
      position: { keyframes: [[0, [sh.pan[0], 0]], [dur, [sh.pan[1], 0], "ease_in_out"]] },
      zoom: { keyframes: [[0, sh.zoom[0]], [dur, sh.zoom[1], "ease_in_out"]] },
    },
    ...(sh.fadeIn ? { transition_in: { kind: "fade", duration: sh.fadeIn } } : {}),
    ...(sh.fadeOut ? { transition_out: { kind: "fade", duration: sh.fadeOut } } : {}),
    layers,
  });

  globalT = +(globalT + dur).toFixed(3);
}

// 4. Embedded Audio-First Dialogue & Foley Tracks
const audioTracks = [
  { id: "a_p01_ring", source: path.join(ROOT, "public", sx.sfx_landline_ring.file), start: +(shotStartMap.p01 + 0.15).toFixed(3), volume: 0.72 },
  { id: "a_p02_sup", source: path.join(ROOT, "public", dl.rb_p02_supplier.file), start: +(shotStartMap.p02 + 0.15).toFixed(3), volume: 1.0 },
  { id: "a_p02_ak", source: path.join(ROOT, "public", dl.rb_p02_akun.file), start: +(shotStartMap.p02 + 6.75).toFixed(3), volume: 1.0 },
  { id: "a_p03_fin", source: path.join(ROOT, "public", dl.rb_p03_finance.file), start: +(shotStartMap.p03 + 0.4).toFixed(3), volume: 1.0 },
  { id: "a_p04_ak", source: path.join(ROOT, "public", dl.rb_p04_akun.file), start: +(shotStartMap.p04 + 0.75).toFixed(3), volume: 1.0 },
  { id: "a_p05_watch", source: path.join(ROOT, "public", sx.sfx_watch_three_ticks.file), start: +(shotStartMap.p05 + 0.25).toFixed(3), volume: 0.92 },
  { id: "a_tA01_bell", source: path.join(ROOT, "public", sx.sfx_bicycle_bell.file), start: +(shotStartMap.tA01 + 0.1).toFixed(3), volume: 0.55 },
  { id: "a_tA01_ak", source: path.join(ROOT, "public", dl.rb_tA01_akun.file), start: +(shotStartMap.tA01 + 0.5).toFixed(3), volume: 1.0 },
  { id: "a_tA02_au", source: path.join(ROOT, "public", dl.rb_tA02_auntie.file), start: +(shotStartMap.tA02 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_tA03_ak", source: path.join(ROOT, "public", dl.rb_tA03_akun.file), start: +(shotStartMap.tA03 + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_tA03_gl", source: path.join(ROOT, "public", dl.rb_tA03_girl.file), start: +(shotStartMap.tA03 + 7.35).toFixed(3), volume: 1.0 },
  { id: "a_tA04_bell", source: path.join(ROOT, "public", sx.sfx_bicycle_bell.file), start: +(shotStartMap.tA04 + 0.55).toFixed(3), volume: 0.62 },
  { id: "a_tB02_crt", source: path.join(ROOT, "public", sx.sfx_crt_keys_clock.file), start: +(shotStartMap.tB02 + 0.1).toFixed(3), volume: 0.65 },
  { id: "a_tB02_ak", source: path.join(ROOT, "public", dl.rb_tB02_akun.file), start: +(shotStartMap.tB02 + 0.4).toFixed(3), volume: 1.0 },
  { id: "a_tC01_ring", source: path.join(ROOT, "public", sx.sfx_landline_ring.file), start: +(shotStartMap.tC01 + 0.15).toFixed(3), volume: 0.62 },
  { id: "a_tC02_ak", source: path.join(ROOT, "public", dl.rb_tC02_akun.file), start: +(shotStartMap.tC02 + 0.5).toFixed(3), volume: 1.0 },
  { id: "a_tC03_ak", source: path.join(ROOT, "public", dl.rb_tC03_akun.file), start: +(shotStartMap.tC03 + 0.35).toFixed(3), volume: 1.0 },
];

const vfDoc = {
  schema: "vectorfilm.scene/v0",
  project: "rebirth-1986-medspa",
  title: "重生之回到40年前做医美 · 试拍定调版",
  description: "硬朗漫画线稿 × 年代单色情绪光 · 2.39:1 纯矢量试拍（序幕 镜01-02 + 附录C三镜：1987 / 2002 / 2009）",
  duration: globalT,
  canvas: { width: 1280, height: 720, background: [5, 8, 15, 255] },
  assets: [],
  audio: audioTracks,
  symbols: [...symCache.values()],
  shots: vfShots,
};

const sceneJsonPath = path.join(OUT_DIR, "rebirth-pilot.json");
const vfPath = path.join(OUT_DIR, "rebirth-pilot.vf");
fs.writeFileSync(sceneJsonPath, JSON.stringify(vfDoc), "utf8");
console.log(`[export-rebirth-pilot] Wrote scene JSON: ${vfShots.length} shots, ${globalT}s, ${vfDoc.symbols.length} symbols, ${audioTracks.length} audio cues.`);

// 5. Pack official VF02 binary via Rust vectorfilm-cli.exe
const exp = spawnSync(VF_CLI, ["export", sceneJsonPath, "--fps", "24", "--out", vfPath], {
  env: { ...process.env, VECTORFILM_VF_COVER: "0" },
  stdio: "inherit",
});
if (exp.status !== 0 || !fs.existsSync(vfPath)) {
  throw new Error(`vectorfilm-cli export failed (exit ${exp.status})`);
}

// 6. Render iconic cover frame (1987 Street + Barbershop + A-Kun & Auntie in tA01) & embed high-detail WebP cover (`flag 0x02`)
const coverPng = path.join(OUT_DIR, "cover-16x9.png");
const coverTime = +(shotStartMap.tA01 + 1.8).toFixed(2);
spawnSync(VF_CLI, ["render", sceneJsonPath, "--time", String(coverTime), "--out", coverPng], { stdio: "inherit" });

const tmpWebp = path.join(TMP_DIR, "cover.webp");
spawnSync("ffmpeg", ["-y", "-i", coverPng, "-c:v", "libwebp", "-quality", "92", tmpWebp], { stdio: "ignore" });
const coverBuf = fs.existsSync(tmpWebp) ? fs.readFileSync(tmpWebp) : fs.readFileSync(coverPng);
const mime = fs.existsSync(tmpWebp) ? "image/webp" : "image/png";
const mimeBytes = new TextEncoder().encode(mime);
const vfRaw = new Uint8Array(fs.readFileSync(vfPath));
const header = new Uint8Array(vfRaw.subarray(0, 20));
header[4] = header[4] | 0x02;
const body = vfRaw.subarray(20);
const outBuf = new Uint8Array(20 + 1 + mimeBytes.length + 4 + coverBuf.length + body.length);
let off = 0;
outBuf.set(header, off); off += 20;
outBuf[off++] = mimeBytes.length;
outBuf.set(mimeBytes, off); off += mimeBytes.length;
new DataView(outBuf.buffer).setUint32(off, coverBuf.length, true); off += 4;
outBuf.set(coverBuf, off); off += coverBuf.length;
outBuf.set(body, off);
fs.writeFileSync(vfPath, outBuf);
console.log(`[export-rebirth-pilot] Embedded ${mime} cover (${(coverBuf.length / 1024).toFixed(1)} KB) -> ${vfPath} (${(outBuf.length / 1024).toFixed(1)} KB)`);

// 7. Run mandatory 8-lock physical quality gate + 9th-lock Visual Contact Sheet QA!
const qg = spawnSync("node", [path.join(ROOT, "scripts", "vf-quality-gate.mjs"), vfPath], { stdio: "inherit" });
if (qg.status !== 0) {
  process.exit(1);
}
const vqa = runVisualQaContactSheet(sceneJsonPath, { minPngKB: 12 });
if (!vqa.passed) {
  process.exit(1);
}
