#!/usr/bin/env node
/**
 * Official VF02 (`.vf`) Exporter for 《重生之回到40年前做医美 · 第一集》（24 Shots · Acts 00–03）
 *  - Uses upgraded 4-pillar framework: VectorRig 2-Bone IK, ComicMouth 5-viseme, Sandwich desk occlusion,
 *    native VF02 text overlays, 8-lock physical gate + 9th-lock Visual Contact Sheet!
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runVisualQaContactSheet } from "./visual-qa-contact-sheet.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out", "rebirth-ep01");
const TMP_DIR = path.join(OUT_DIR, "_build");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

fs.mkdirSync(TMP_DIR, { recursive: true });
const timings = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "audio", "rebirth-ep01-timings.json"), "utf8"));
const dl = timings.dialogue;
const sx = timings.sfx;

const ssrEntry = path.join(TMP_DIR, "ssr-ep01.tsx");
fs.writeFileSync(
  ssrEntry,
  `import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AkunPuppet, Finance2009Puppet, Auntie1987Puppet, YoungWomen1987Puppet } from "../../../src/rebirth/ComicPuppets";
import { Stage2009ClinicNight, Stage1987StreetMorning } from "../../../src/rebirth/ComicStages";
import { EcuPocketWatch, EcuLandlineRefunds2009, EcuMirrorGraying } from "../../../src/rebirth/ComicECUs";
import { SupportPuppet } from "../../../src/rebirth/ep01/Ep01Puppets";
import { Stage2026OfficeNight, Stage1987Barbershop, Stage1987Hospital, Stage1994Street, Stage1994Dinner, Stage1994Teahouse, Stage1994Park, Stage1994HallwayMidnight } from "../../../src/rebirth/ep01/Ep01Stages";
import { EcuWechat2026, EcuBrokenPencilChart, EcuFatherNoteColdRice } from "../../../src/rebirth/ep01/Ep01ECUs";

const wrap = (el: React.ReactElement) => {
  const raw = renderToStaticMarkup(el);
  return raw.startsWith("<svg") ? raw.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ') : raw;
};
const box = (children: React.ReactNode) => wrap(<svg viewBox="0 0 1280 720" width="1280" height="720">{children}</svg>);

export const renderers: Record<string, () => string> = {
  s01: () => box(<EcuLandlineRefunds2009 t={2.3} />),
  s02_phone: () => box(<><Stage2009ClinicNight t={1.0} /><AkunPuppet era="2009_night" pose="phone_hold" t={1.2} x={540} y={505} scale={1.36} grayTemple={0.35} speaking /><rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} /><rect x={120} y={505} width={760} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} /></>),
  s02_fin: () => box(<><Stage2009ClinicNight t={1.5} doorOpen={0.9} /><AkunPuppet era="2009_night" pose="phone_hold" t={1.0} x={390} y={505} scale={1.25} grayTemple={0.45} /><rect x={120} y={505} width={520} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} /><Finance2009Puppet t={1.2} x={820} y={575} scale={1.28} speaking /></>),
  s02_mir: () => box(<EcuMirrorGraying t={2.2} grayStart={0.35} speaking />),
  s02_watch: () => box(<EcuPocketWatch t={1.5} showTitle={false} />),

  s03: () => box(<><Stage2026OfficeNight t={1.0} /><AkunPuppet era="2009_night" pose="calm" t={1.2} x={480} y={505} scale={1.32} speaking /><rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} /></>),
  s04: () => box(<EcuWechat2026 t={1.5} />),
  s05: () => box(<><Stage2026OfficeNight t={2.0} /><AkunPuppet era="2009_night" pose="rub_forehead" t={1.4} x={480} y={505} scale={1.32} speaking /><rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} /></>),
  s06: () => box(<EcuPocketWatch t={1.2} showTitle={false} />),

  s09: () => box(<><Stage1987StreetMorning t={1.0} /><AkunPuppet era="1987" pose="confident_offer" t={1.0} x={520} y={588} scale={1.22} /></>),
  s10a: () => box(<><Stage1987StreetMorning t={1.4} /><AkunPuppet era="1987" pose="confident_offer" t={1.2} x={430} y={588} scale={1.26} speaking /><Auntie1987Puppet t={1.0} x={790} y={588} scale={1.22} waving={false} /></>),
  s10b: () => box(<><Stage1987StreetMorning t={4.0} /><AkunPuppet era="1987" pose="awkward_freeze" t={1.0} x={360} y={592} scale={1.32} /><Auntie1987Puppet t={1.2} x={790} y={590} scale={1.3} waving speaking /></>),
  s10c: () => box(<><Stage1987StreetMorning t={7.0} /><AkunPuppet era="1987" pose="talk_urgent" t={1.2} x={410} y={588} scale={1.26} speaking /><YoungWomen1987Puppet t={1.0} x={830} y={588} scale={1.24} speaking /></>),
  s11: () => box(<><Stage1987Barbershop t={1.0} /><AkunPuppet era="1987" pose="awkward_freeze" t={1.0} x={430} y={540} scale={1.28} /><SupportPuppet role="barber_1987" t={1.2} x={810} y={540} scale={1.28} speaking mood="worried" /></>),
  s12: () => box(<><Stage1987Hospital t={1.0} /><AkunPuppet era="1987" pose="awkward_freeze" t={1.0} x={430} y={565} scale={1.28} /><SupportPuppet role="doctor_1987" t={1.2} x={810} y={565} scale={1.28} speaking /></>),
  s14: () => box(<EcuBrokenPencilChart t={1.8} />),
  s15: () => box(<><Stage1987StreetMorning t={10.0} /><AkunPuppet era="1987" pose="awkward_freeze" t={1.0} x={420} y={588} scale={1.28} /><SupportPuppet role="bystander_1987" t={1.2} x={800} y={588} scale={1.25} speaking mood="worried" /></>),
  s16: () => box(<EcuPocketWatch t={1.4} showTitle={false} />),

  s17: () => box(<><Stage1994Street t={1.6} /><AkunPuppet era="1987" pose="confident_offer" t={1.2} x={520} y={585} scale={1.26} speaking /></>),
  s18: () => box(<><Stage1994Dinner t={1.0} /><AkunPuppet era="2009_night" pose="talk_urgent" t={1.2} x={410} y={525} scale={1.24} speaking /><SupportPuppet role="father_1994" t={1.0} x={720} y={525} scale={1.22} mood="worried" /><SupportPuppet role="mother_1994" t={1.0} x={920} y={525} scale={1.18} mood="worried" /><rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke="#0E1A33" strokeWidth={3} /></>),
  s19: () => box(<><Stage1994Dinner t={1.2} /><SupportPuppet role="father_1994" t={1.2} x={500} y={530} scale={1.34} speaking mood="shock" /><SupportPuppet role="mother_1994" t={1.0} x={820} y={530} scale={1.26} mood="worried" /><rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke="#0E1A33" strokeWidth={3} /></>),
  s20: () => box(<><Stage1994Teahouse t={1.0} /><AkunPuppet era="2009_night" pose="awkward_freeze" t={1.0} x={430} y={520} scale={1.26} /><SupportPuppet role="investor_1994" t={1.2} x={820} y={520} scale={1.28} speaking threeFingers /><rect x={200} y={505} width={880} height={155} fill="#4F3820" stroke="#0E1A33" strokeWidth={3} /></>),
  s22: () => box(<><Stage1994Park t={1.0} /><AkunPuppet era="2009_night" pose="slump_chair" t={1.2} x={640} y={520} scale={1.28} speaking /></>),
  s23: () => box(<EcuFatherNoteColdRice t={1.0} />),
  s24: () => box(<><Stage1994HallwayMidnight t={1.0} /><EcuPocketWatch t={1.5} showTitle={false} /></>),
};
`,
  "utf8"
);

const esbuildPkg = path.join(ROOT, "node_modules", "esbuild", "lib", "main.js");
const { build } = await import(pathToFileURL(esbuildPkg).href);
const ssrOut = path.join(TMP_DIR, "ssr-ep01.cjs");
await build({ entryPoints: [ssrEntry], bundle: true, format: "cjs", platform: "node", outfile: ssrOut, jsx: "automatic" });
const { renderers } = await import(pathToFileURL(ssrOut).href);

const symCache = new Map();
for (const k of Object.keys(renderers)) {
  const svgPath = path.join(TMP_DIR, `${k}.svg`);
  const jsonPath = path.join(TMP_DIR, `${k}.json`);
  fs.writeFileSync(svgPath, renderers[k](), "utf8");
  const r = spawnSync(VF_CLI, ["import-svg", "--out", jsonPath, "--id", k, svgPath], { stdio: "pipe" });
  if (r.status !== 0 || !fs.existsSync(jsonPath)) throw new Error(`import-svg failed for ${k}`);
  const sym = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  symCache.set(k, { ...sym, id: k, duration: 2.0 });
}

const FPS = 24;
const C_2009 = [184, 212, 227];
const C_2026 = [56, 189, 248];
const C_1987 = [200, 176, 120];
const C_1994 = [217, 155, 67];

const SHOTS = [
  { id: "s01", frames: 72, color: C_2009, badge: "序幕 · 2009年 凌晨两点", sub: "" },
  { id: "s02_phone", frames: dl.ep1_p02_supplier.frames + dl.ep1_p02_akun.frames + 24, color: C_2009, badge: "序幕 · 2009年 凌晨两点", sub: `供应商：${dl.ep1_p02_supplier.text}` },
  { id: "s02_fin", frames: dl.ep1_p03_finance.frames + 20, color: C_2009, badge: "序幕 · 2009年 凌晨两点", sub: `财务：${dl.ep1_p03_finance.text}` },
  { id: "s02_mir", frames: dl.ep1_p04_akun.frames + 32, color: C_2009, badge: "序幕 · 2009年 凌晨两点", sub: `阿焜：${dl.ep1_p04_akun.text}` },
  { id: "s02_watch", frames: 118, color: C_2026, badge: "《重生之回到40年前做医美》第一集", sub: "", fadeOut: 0.45 },

  { id: "s03", frames: dl.ep1_s03_akun.frames + 22, color: C_2026, badge: "第一幕 · 2026年 杭州 · 现代办公室", sub: `阿焜：${dl.ep1_s03_akun.text}`, fadeIn: 0.45 },
  { id: "s04", frames: dl.ep1_s04_akun.frames + 28, color: C_2026, badge: "第一幕 · 2026年 微信群", sub: `阿焜：${dl.ep1_s04_akun.text}` },
  { id: "s05", frames: dl.ep1_s05_akun.frames + 20, color: C_2026, badge: "第一幕 · 2026年 深夜", sub: `阿焜：${dl.ep1_s05_akun.text}` },
  { id: "s06", frames: dl.ep1_s06_sys.frames + dl.ep1_s06_akun.frames + 26, color: C_2026, badge: "第一幕 · 怀表开启 · 选择 1987", sub: `系统：${dl.ep1_s06_sys.text}`, fadeOut: 0.45 },

  { id: "s09", frames: dl.ep1_s09_akun.frames + 20, color: C_1987, badge: "第二幕 · 1987年 省会老街", sub: `阿焜：${dl.ep1_s09_akun.text}`, fadeIn: 0.45 },
  { id: "s10a", frames: dl.ep1_s10_akun1.frames + 18, color: C_1987, badge: "第二幕 · 1987年 街头", sub: `阿焜：${dl.ep1_s10_akun1.text}` },
  { id: "s10b", frames: dl.ep1_s10_auntie.frames + 18, color: C_1987, badge: "第二幕 · 1987年 街头", sub: `大姐：${dl.ep1_s10_auntie.text}` },
  { id: "s10c", frames: dl.ep1_s10_akun2.frames + dl.ep1_s10_girl.frames + 24, color: C_1987, badge: "第二幕 · 1987年 街头", sub: `阿焜：${dl.ep1_s10_akun2.text}` },
  { id: "s11", frames: dl.ep1_s11_barber.frames + 24, color: C_1987, badge: "第二幕 · 1987年 理发店", sub: `理发店主：${dl.ep1_s11_barber.text}` },
  { id: "s12", frames: dl.ep1_s12_doc.frames + 24, color: [155, 168, 162], badge: "第二幕 · 1987年 医院走廊", sub: `整形医生：${dl.ep1_s12_doc.text}` },
  { id: "s14", frames: dl.ep1_s14_akun.frames + 28, color: C_1987, badge: "第二幕 · 1987年 夜晚出租屋", sub: `阿焜：${dl.ep1_s14_akun.text}` },
  { id: "s15", frames: dl.ep1_s15_crowd.frames + 20, color: C_1987, badge: "第二幕 · 1987年 街头围观", sub: `路人：${dl.ep1_s15_crowd.text}` },
  { id: "s16", frames: dl.ep1_s16_akun.frames + 34, color: C_2026, badge: "第二幕 → 调表前往 1994", sub: `阿焜：${dl.ep1_s16_akun.text}`, fadeOut: 0.45 },

  { id: "s17", frames: dl.ep1_s17_akun.frames + 20, color: C_1994, badge: "第三幕 · 1994年 南方城市", sub: `阿焜：${dl.ep1_s17_akun.text}`, fadeIn: 0.45 },
  { id: "s18", frames: dl.ep1_s18_akun.frames + 18, color: C_1994, badge: "第三幕 · 1994年 家庭饭桌", sub: `阿焜：${dl.ep1_s18_akun.text}` },
  { id: "s19", frames: dl.ep1_s19_father.frames + dl.ep1_s19_mother.frames + 26, color: C_1994, badge: "第三幕 · 1994年 家庭饭桌", sub: `父亲：${dl.ep1_s19_father.text}` },
  { id: "s20", frames: dl.ep1_s20_inv.frames + 26, color: C_1994, badge: "第三幕 · 1994年 茶楼谈投资", sub: `投资人：${dl.ep1_s20_inv.text}` },
  { id: "s22", frames: dl.ep1_s22_akun.frames + 26, color: C_1994, badge: "第三幕 · 1994年 清晨公园", sub: `阿焜：${dl.ep1_s22_akun.text}` },
  { id: "s23", frames: 78, color: [92, 108, 125], badge: "第三幕 · 深夜静默", sub: "" },
  { id: "s24", frames: dl.ep1_s24_akun1.frames + dl.ep1_s24_sys.frames + dl.ep1_s24_akun2.frames + 42, color: C_2026, badge: "第一集 完 · 前往 1997", sub: `阿焜：${dl.ep1_s24_akun2.text}` },
];

const fullRectD = "M 0 0 L 1280 0 L 1280 720 L 0 720 Z";
const barTopD = "M 0 0 L 1280 0 L 1280 82 L 0 82 Z";
const barBotD = "M 0 638 L 1280 638 L 1280 720 L 0 720 Z";

const vfShots = [];
const startMap = {};
let globalT = 0;

for (let i = 0; i < SHOTS.length; i++) {
  const sh = SHOTS[i];
  const dur = +(sh.frames / FPS).toFixed(3);
  startMap[sh.id] = globalT;
  const [er, eg, eb] = sh.color;
  const layers = [
    { id: `${sh.id}_bg`, symbol_instance: { symbol: sh.id }, transform: { position: [640, 360], scale: [1, 1], rotation: { keyframes: [[0, -0.15], [dur, 0.15]] }, opacity: 1, z: 10 } },
    { id: `${sh.id}_vfx_glow`, blend_mode: "screen", vector_shape: { d: fullRectD, fill: { kind: "radial_gradient", center: [640, 280], radius: 640, color_inner: [er, eg, eb, 60], color_outer: [er, eg, eb, 0] } }, transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: { keyframes: [[0, 0.72], [+(dur * 0.5).toFixed(2), 0.94, "ease_in_out"], [dur, 0.75]] }, z: 35 } },
    { id: `${sh.id}_vfx_particles`, particles: { seed: 300 + i * 23, rate: 12, lifetime: 5.0, spread: [1240, 540], velocity: [6, -10], velocity_jitter: [9, 9], gravity: [0, -2], color: [er, eg, eb, 130], size: 1.9 }, transform: { position: [640, 360], scale: [1, 1], rotation: 0, opacity: 0.62, z: 45 } },
    { id: `${sh.id}_vfx_vig`, screen_space: true, vector_shape: { d: fullRectD, fill: { kind: "radial_gradient", center: [640, 360], radius: 760, color_inner: [5, 8, 15, 0], color_outer: [5, 8, 15, 165] } }, transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: 1, z: 80 } },
    { id: `${sh.id}_bt`, screen_space: true, vector_shape: { d: barTopD, fill: { kind: "solid", color: [5, 8, 15, 255] } }, transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: 1, z: 88 } },
    { id: `${sh.id}_bb`, screen_space: true, vector_shape: { d: barBotD, fill: { kind: "solid", color: [5, 8, 15, 255] } }, transform: { position: [0, 0], scale: [1, 1], rotation: 0, opacity: 1, z: 88 } },
    { id: `${sh.id}_badge`, screen_space: true, text: { content: sh.badge, font_size: 16, max_width: 680, line_height: 1.2, color: [226, 232, 240, 235], align: "left" }, transform: { position: [38, 28], scale: [1, 1], rotation: 0, opacity: 0.92, z: 92 } },
  ];
  if (sh.id === "s23") {
    layers.push({ id: "s23_note", anchor: "center", text: { content: "工作辞了也别怕，先回来吃饭。", font_size: 24, max_width: 340, line_height: 1.35, color: [14, 26, 51, 255], align: "center" }, transform: { position: [445, 360], scale: [1, 1], rotation: -5, opacity: 1, z: 50 } });
  }
  if (sh.id === "s04") {
    layers.push(
      { id: "s04_m1", text: { content: "今年医美真的太难做了。", font_size: 17, max_width: 280, line_height: 1.2, color: [14, 26, 51, 255], align: "left" }, transform: { position: [498, 236], scale: [1, 1], rotation: 0, opacity: 1, z: 50 } },
      { id: "s04_m2", text: { content: "以前随便开个店都赚钱。", font_size: 17, max_width: 280, line_height: 1.2, color: [14, 26, 51, 255], align: "left" }, transform: { position: [498, 338], scale: [1, 1], rotation: 0, opacity: 1, z: 50 } },
      { id: "s04_m3", text: { content: "早十几年入行早财富自由了。", font_size: 17, max_width: 280, line_height: 1.2, color: [14, 26, 51, 255], align: "left" }, transform: { position: [498, 440], scale: [1, 1], rotation: 0, opacity: 1, z: 50 } }
    );
  }
  if (sh.sub) {
    layers.push({ id: `${sh.id}_sub`, screen_space: true, anchor: "center", text: { content: sh.sub, font_size: 21, max_width: 1120, line_height: 1.25, color: [248, 250, 252, 255], stroke_color: [5, 8, 15, 240], stroke_width: 3.0, align: "center" }, transform: { position: [640, 678], scale: [1, 1], rotation: 0, opacity: 1, z: 96 } });
  }
  vfShots.push({
    id: sh.id,
    start: +globalT.toFixed(3),
    duration: dur,
    camera: { position: { keyframes: [[0, [-6, 0]], [dur, [6, 0], "ease_in_out"]] }, zoom: { keyframes: [[0, 1.0], [dur, 1.08, "ease_in_out"]] } },
    ...(sh.fadeIn ? { transition_in: { kind: "fade", duration: sh.fadeIn } } : {}),
    ...(sh.fadeOut ? { transition_out: { kind: "fade", duration: sh.fadeOut } } : {}),
    layers,
  });
  globalT = +(globalT + dur).toFixed(3);
}

const audioTracks = [
  { id: "a_s01", source: path.join(ROOT, "public", sx.sfx_landline_ring.file), start: +(startMap.s01 + 0.15).toFixed(3), volume: 0.7 },
  { id: "a_s02_sup", source: path.join(ROOT, "public", dl.ep1_p02_supplier.file), start: +(startMap.s02_phone + 0.15).toFixed(3), volume: 1.0 },
  { id: "a_s02_ak", source: path.join(ROOT, "public", dl.ep1_p02_akun.file), start: +(startMap.s02_phone + dl.ep1_p02_supplier.durationSec + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s02_fin", source: path.join(ROOT, "public", dl.ep1_p03_finance.file), start: +(startMap.s02_fin + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s02_mir", source: path.join(ROOT, "public", dl.ep1_p04_akun.file), start: +(startMap.s02_mir + 0.4).toFixed(3), volume: 1.0 },
  { id: "a_s02_wt", source: path.join(ROOT, "public", sx.sfx_watch_three_ticks.file), start: +(startMap.s02_watch + 0.2).toFixed(3), volume: 0.9 },
  { id: "a_s03", source: path.join(ROOT, "public", dl.ep1_s03_akun.file), start: +(startMap.s03 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s04", source: path.join(ROOT, "public", dl.ep1_s04_akun.file), start: +(startMap.s04 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s05", source: path.join(ROOT, "public", dl.ep1_s05_akun.file), start: +(startMap.s05 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s06_sys", source: path.join(ROOT, "public", dl.ep1_s06_sys.file), start: +(startMap.s06 + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s06_ak", source: path.join(ROOT, "public", dl.ep1_s06_akun.file), start: +(startMap.s06 + dl.ep1_s06_sys.durationSec + 0.45).toFixed(3), volume: 1.0 },
  { id: "a_s09_bell", source: path.join(ROOT, "public", sx.sfx_bicycle_bell.file), start: +(startMap.s09 + 0.1).toFixed(3), volume: 0.6 },
  { id: "a_s09", source: path.join(ROOT, "public", dl.ep1_s09_akun.file), start: +(startMap.s09 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s10a", source: path.join(ROOT, "public", dl.ep1_s10_akun1.file), start: +(startMap.s10a + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s10b", source: path.join(ROOT, "public", dl.ep1_s10_auntie.file), start: +(startMap.s10b + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s10c_1", source: path.join(ROOT, "public", dl.ep1_s10_akun2.file), start: +(startMap.s10c + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s10c_2", source: path.join(ROOT, "public", dl.ep1_s10_girl.file), start: +(startMap.s10c + dl.ep1_s10_akun2.durationSec + 0.45).toFixed(3), volume: 1.0 },
  { id: "a_s11", source: path.join(ROOT, "public", dl.ep1_s11_barber.file), start: +(startMap.s11 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s12", source: path.join(ROOT, "public", dl.ep1_s12_doc.file), start: +(startMap.s12 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s14", source: path.join(ROOT, "public", dl.ep1_s14_akun.file), start: +(startMap.s14 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s15", source: path.join(ROOT, "public", dl.ep1_s15_crowd.file), start: +(startMap.s15 + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s16", source: path.join(ROOT, "public", dl.ep1_s16_akun.file), start: +(startMap.s16 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s17", source: path.join(ROOT, "public", dl.ep1_s17_akun.file), start: +(startMap.s17 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s18", source: path.join(ROOT, "public", dl.ep1_s18_akun.file), start: +(startMap.s18 + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s19_f", source: path.join(ROOT, "public", dl.ep1_s19_father.file), start: +(startMap.s19 + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s19_m", source: path.join(ROOT, "public", dl.ep1_s19_mother.file), start: +(startMap.s19 + dl.ep1_s19_father.durationSec + 0.45).toFixed(3), volume: 1.0 },
  { id: "a_s20", source: path.join(ROOT, "public", dl.ep1_s20_inv.file), start: +(startMap.s20 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s22", source: path.join(ROOT, "public", dl.ep1_s22_akun.file), start: +(startMap.s22 + 0.3).toFixed(3), volume: 1.0 },
  { id: "a_s24_1", source: path.join(ROOT, "public", dl.ep1_s24_akun1.file), start: +(startMap.s24 + 0.25).toFixed(3), volume: 1.0 },
  { id: "a_s24_2", source: path.join(ROOT, "public", dl.ep1_s24_sys.file), start: +(startMap.s24 + dl.ep1_s24_akun1.durationSec + 0.45).toFixed(3), volume: 1.0 },
  { id: "a_s24_3", source: path.join(ROOT, "public", dl.ep1_s24_akun2.file), start: +(startMap.s24 + dl.ep1_s24_akun1.durationSec + dl.ep1_s24_sys.durationSec + 0.65).toFixed(3), volume: 1.0 },
];

const vfDoc = {
  schema: "vectorfilm.scene/v0",
  project: "rebirth-1986-medspa-ep01",
  title: "重生之回到40年前做医美 · 第一集",
  description: "硬朗漫画线稿 × 年代单色情绪光 · 序幕 + 第一幕(2026) + 第二幕(1987) + 第三幕(1994)",
  duration: globalT,
  canvas: { width: 1280, height: 720, background: [5, 8, 15, 255] },
  assets: [],
  audio: audioTracks,
  symbols: [...symCache.values()],
  shots: vfShots,
};

const sceneJsonPath = path.join(OUT_DIR, "rebirth-ep01.json");
const vfPath = path.join(OUT_DIR, "rebirth-ep01.vf");
fs.writeFileSync(sceneJsonPath, JSON.stringify(vfDoc), "utf8");
console.log(`[export-rebirth-ep01] Wrote scene JSON: ${vfShots.length} shots, ${globalT}s, ${vfDoc.symbols.length} symbols, ${audioTracks.length} audio cues.`);

const exp = spawnSync(VF_CLI, ["export", sceneJsonPath, "--fps", "24", "--out", vfPath], {
  env: { ...process.env, VECTORFILM_VF_COVER: "0" },
  stdio: "inherit",
});
if (exp.status !== 0 || !fs.existsSync(vfPath)) throw new Error(`vectorfilm-cli export failed (${exp.status})`);

// Embed iconic cover (s10a 1987 street pitch)
const coverPng = path.join(OUT_DIR, "cover-16x9.png");
spawnSync(VF_CLI, ["render", sceneJsonPath, "--time", String(+(startMap.s10a + 1.2).toFixed(2)), "--out", coverPng], { stdio: "inherit" });
const tmpWebp = path.join(TMP_DIR, "cover.webp");
spawnSync("ffmpeg", ["-y", "-i", coverPng, "-c:v", "libwebp", "-quality", "90", tmpWebp], { stdio: "ignore" });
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
console.log(`[export-rebirth-ep01] Embedded ${mime} cover (${(coverBuf.length / 1024).toFixed(1)} KB) -> ${vfPath} (${(outBuf.length / 1024 / 1024).toFixed(2)} MB)`);

const qg = spawnSync("node", [path.join(ROOT, "scripts", "vf-quality-gate.mjs"), vfPath], { stdio: "inherit" });
if (qg.status !== 0) process.exit(1);
const vqa = runVisualQaContactSheet(sceneJsonPath, { minPngKB: 12 });
if (!vqa.passed) process.exit(1);
