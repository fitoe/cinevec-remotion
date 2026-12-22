#!/usr/bin/env node
/**
 * Builds the complete 1857 Brothers Grimm 《白雪公主 · 乌木与琉璃》V2 (Warm Storybook Edition)
 * across all 8 chapters (Prologue + Chapters 1–7):
 *   1. Loads exact multi-voice Audio-First TTS durations (`src/audio/snowwhite-v2-timings.json`)
 *   2. Renders every shot cleanly via ReactDOMServer using our Warm Storybook V2 SVG assets
 *      (PuppetsV2, StagesV2, PropsV2) + opening/closing title cards
 *   3. Compiles all SVGs into native Rust `VectorSymbol`s via `vectorfilm-cli.exe import-svg`
 *   4. Validates `out/snowwhite-v2.scene.json` with `vectorfilm-cli.exe validate`
 *   5. Packs an official `VF02` binary `.vf` WITH:
 *        - Flag `0x01`: deflate-compressed scene JSON
 *        - Flag `0x02`: built-in WebP poster cover rendered from the opening Hero frame!
 *        - Embedded MP3 media pool: all 23 voice cues + atmospheric BGM + 6 Foley SFX!
 *   6. Publishes straight to Tianmadao (`https://tianmadao.com/api/films`) when `--publish` is passed!
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out", "snowwhite-v2");
const TMP_DIR = path.join(OUT_DIR, "_build");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

fs.mkdirSync(TMP_DIR, { recursive: true });

const args = process.argv.slice(2);
const shouldPublish = args.includes("--publish");
const endpoint = args.includes("--endpoint")
  ? args[args.indexOf("--endpoint") + 1].replace(/\/+$/, "")
  : "https://tianmadao.com";

// 1. Load Audio-First exact voice timings
const timingsList = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "audio", "snowwhite-v2-timings.json"), "utf8")
);
const T = Object.fromEntries(timingsList.map((c) => [c.id, c]));

// 2. Bundle tiny SSR entry using Remotion's bundled esbuild
const ssrEntryPath = path.join(TMP_DIR, "v2-ssr-entry.tsx");
fs.writeFileSync(
  ssrEntryPath,
  `import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StageV2, StageIdV2 } from "../../../src/v2/StagesV2";
import { PuppetV2, RoleV2, PoseV2 } from "../../../src/v2/PuppetsV2";
import { HeroPropV2, PropIdV2 } from "../../../src/v2/PropsV2";

export interface ActorPoseSpec {
  role: RoleV2;
  pose: PoseV2;
  x: number;
  y?: number;
  facingRight?: boolean;
  scale?: number;
}

export function renderTitleSvg(title: string, subtitle: string, bg: string, fg: string, accent: string): string {
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
      <rect width="1280" height="720" fill={bg} />
      <rect x="72" y="72" width="1136" height="576" rx="18" fill="none" stroke={accent} strokeWidth="4" opacity="0.65" />
      <rect x="92" y="92" width="1096" height="536" rx="12" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.4" />
      <circle cx="640" cy="230" r="36" fill={accent} opacity="0.22" />
      <path d="M640,202 L650,224 L674,226 L656,242 L662,265 L640,252 L618,265 L624,242 L606,226 L630,224 Z" fill={accent} />
      <text x="640" y="365" textAnchor="middle" fill={fg} fontSize="58" fontWeight="800" fontFamily="Microsoft YaHei, PingFang SC, sans-serif">{title}</text>
      <text x="640" y="438" textAnchor="middle" fill={accent} fontSize="26" fontWeight="600" fontFamily="Microsoft YaHei, PingFang SC, sans-serif">{subtitle}</text>
    </svg>
  );
  return renderToStaticMarkup(el);
}

export function renderPropCardSvg(propId: PropIdV2, caption: string, p: number): string {
  const el = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
      <rect width="1280" height="720" fill="#fbf3e3" />
      <g transform="translate(160, 88) scale(3.0)">
        <HeroPropV2 id={propId} p={p} />
      </g>
      <rect x="160" y="88" width="960" height="540" rx="16" fill="none" stroke="#e0cfa8" strokeWidth="6" />
      <text x="640" y="610" textAnchor="middle" fill="#3a2a47" fontSize="26" fontWeight="700" fontFamily="Microsoft YaHei, PingFang SC, sans-serif">{caption}</text>
    </svg>
  );
  return renderToStaticMarkup(el);
}

export function renderStageShotSvg(stageId: StageIdV2, actors: ActorPoseSpec[], t: number, chapterBadge?: string): string {
  const stageMarkup = renderToStaticMarkup(<StageV2 id={stageId} t={t} />);
  const innerStage = stageMarkup.replace(/^<svg[^>]*>/i, "").replace(/<\\/svg>\\s*$/i, "");
  const actorMarkup = actors
    .map((a) =>
      renderToStaticMarkup(
        <PuppetV2
          role={a.role}
          pose={a.pose}
          t={t}
          x={a.x}
          y={a.y ?? 582}
          facingRight={a.facingRight ?? true}
          scale={a.scale ?? 1.05}
        />
      )
    )
    .join("");
  const badge = chapterBadge
    ? \`<rect x="44" y="76" width="290" height="40" rx="20" fill="#fffaf0" opacity="0.88" stroke="#e0cfa8" stroke-width="2"/><text x="189" y="103" text-anchor="middle" fill="#3d2c4d" font-size="18" font-weight="700" font-family="Microsoft YaHei, sans-serif">\${chapterBadge}</text>\`
    : "";
  return \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">\${innerStage}\${actorMarkup}\${badge}</svg>\`;
}
`,
  "utf8"
);

const esbuildPkg = path.join(ROOT, "node_modules", "esbuild", "lib", "main.js");
const { build } = await import(pathToFileURL(esbuildPkg).href);
const bundlePath = path.join(TMP_DIR, "v2-ssr-bundle.mjs");
await build({
  entryPoints: [ssrEntryPath],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: bundlePath,
  jsx: "automatic",
  external: ["react", "react-dom"],
});

const { renderTitleSvg, renderPropCardSvg, renderStageShotSvg } = await import(pathToFileURL(bundlePath).href);

// 3. Complete 8-Chapter 1857 Brothers Grimm Cinema Shot Plan (27 rich shots!)
const pad = (cueId, extra = 0.7) => +(T[cueId].durationSec + extra).toFixed(2);

const SHOT_PLAN = [
  // Opening Title
  { id: "T00", dur: 3.4, kind: "title", title: "白雪公主 · 乌木与琉璃", sub: "1857 格林童话原版全八章 · 温暖绘本纯矢量典藏版", bg: "#f6ebd7", fg: "#322340", accent: "#d95d4a" },

  // Prologue: 《乌木窗三滴血》
  { id: "P01", dur: 2.6, kind: "prop", prop: "three_blood_drops", caption: "序幕 · 乌木窗三滴血", sfx: "audio/sfx/blood_drops.mp3", sfxVol: 0.72 },
  { id: "P02", dur: pad("v2_p1", 0.6), kind: "stage", stage: "ebony_window", badge: "序幕 · 乌木窗三滴血", voice: "v2_p1", actors: [{ role: "mother_queen", pose: "grace", x: 540, facingRight: true }] },
  { id: "P03", dur: pad("v2_p2", 0.8), kind: "stage", stage: "mirror_hall", badge: "序幕 · 新后入宫", voice: "v2_p2", actors: [{ role: "wicked_queen", pose: "command", x: 460, facingRight: true }] },

  // Chapter 1: 《魔镜与野猪心》
  { id: "C1_01", dur: pad("v2_c1_q1", 0.5), kind: "stage", stage: "mirror_hall", badge: "第 1 章 · 魔镜与野猪心", voice: "v2_c1_q1", sfx: "audio/sfx/mirror_shimmer.mp3", sfxVol: 0.55, actors: [{ role: "wicked_queen", pose: "command", x: 455, facingRight: true }] },
  { id: "C1_02", dur: pad("v2_c1_m1", 0.6), kind: "prop", prop: "magic_mirror_spirit", caption: "魔镜：七岁的白雪公主，比您美上一千倍", voice: "v2_c1_m1", sfx: "audio/sfx/mirror_shimmer.mp3", sfxVol: 0.6 },
  { id: "C1_03", dur: pad("v2_c1_q2", 0.5), kind: "stage", stage: "mirror_hall", badge: "第 1 章 · 密林敕令", voice: "v2_c1_q2", actors: [{ role: "wicked_queen", pose: "command", x: 440, facingRight: true }, { role: "huntsman", pose: "hero", x: 780, facingRight: false }] },
  { id: "C1_04", dur: pad("v2_c1_sw1", 0.4), kind: "stage", stage: "deep_forest", badge: "第 1 章 · 幽暗密林", voice: "v2_c1_sw1", sfx: "audio/sfx/dagger_draw.mp3", sfxVol: 0.65, actors: [{ role: "snow_white", pose: "grace", x: 470, facingRight: true }, { role: "huntsman", pose: "hero", x: 790, facingRight: false }] },
  { id: "C1_05", dur: pad("v2_c1_h1", 0.5), kind: "stage", stage: "deep_forest", badge: "第 1 章 · 放生与野猪心", voice: "v2_c1_h1", actors: [{ role: "snow_white", pose: "grace", x: 430, facingRight: true }, { role: "huntsman", pose: "offer", x: 780, facingRight: false }] },
  { id: "C1_06", dur: 2.2, kind: "prop", prop: "velvet_boar_casket", caption: "红绒漆黑木匣 · 猎人以野猪心顶替交差", sfx: "audio/sfx/box_latch.mp3", sfxVol: 0.75 },
  { id: "C1_07", dur: pad("v2_c1_q3", 0.6), kind: "stage", stage: "mirror_hall", badge: "第 1 章 · 盐煮交差", voice: "v2_c1_q3", actors: [{ role: "wicked_queen", pose: "command", x: 640, facingRight: true }] },

  // Chapter 2: 《七座山与七小矮人》
  { id: "C2_01", dur: pad("v2_c2_n1", 0.6), kind: "stage", stage: "dwarf_cottage", badge: "第 2 章 · 七座山与木屋", voice: "v2_c2_n1", actors: [{ role: "snow_white", pose: "grace", x: 520, facingRight: true }] },
  { id: "C2_02", dur: pad("v2_c2_d1", 0.4), kind: "stage", stage: "dwarf_cottage", badge: "第 2 章 · 小矮人归来", voice: "v2_c2_d1", actors: [{ role: "snow_white", pose: "grace", x: 460, facingRight: true }, { role: "dwarf", pose: "lantern", x: 760, facingRight: false }] },
  { id: "C2_03", dur: pad("v2_c2_d2", 0.6), kind: "stage", stage: "dwarf_cottage", badge: "第 2 章 · 暖灯叮嘱", voice: "v2_c2_d2", actors: [{ role: "snow_white", pose: "grace", x: 460, facingRight: true }, { role: "dwarf", pose: "offer", x: 740, facingRight: false }] },

  // Chapter 3: 《第一次暗杀：彩色紧身丝带》
  { id: "C3_01", dur: pad("v2_c3_m1", 0.4), kind: "stage", stage: "mirror_hall", badge: "第 3 章 · 彩色紧身丝带", voice: "v2_c3_m1", sfx: "audio/sfx/mirror_shimmer.mp3", sfxVol: 0.5, actors: [{ role: "wicked_queen", pose: "command", x: 460, facingRight: true }] },
  { id: "C3_02", dur: 2.2, kind: "prop", prop: "silk_laces", caption: "五彩琉璃紧身丝带 · 第一次暗杀" },
  { id: "C3_03", dur: pad("v2_c3_p1", 0.5), kind: "stage", stage: "dwarf_cottage", badge: "第 3 章 · 乔装老货郎", voice: "v2_c3_p1", actors: [{ role: "peddler_queen", pose: "offer", x: 470, facingRight: true }, { role: "snow_white", pose: "grace", x: 780, facingRight: false }] },
  { id: "C3_04", dur: pad("v2_c3_d1", 0.6), kind: "stage", stage: "dwarf_cottage", badge: "第 3 章 · 剪带得救", voice: "v2_c3_d1", actors: [{ role: "dwarf", pose: "lantern", x: 480, facingRight: true }, { role: "snow_white", pose: "grace", x: 770, facingRight: false }] },

  // Chapter 4: 《第二次暗杀：毒发梳》
  { id: "C4_01", dur: 2.2, kind: "prop", prop: "poisoned_comb", caption: "淬毒翠绿雕花发梳 · 第二次暗杀" },
  { id: "C4_02", dur: pad("v2_c4_p1", 0.5), kind: "stage", stage: "dwarf_cottage", badge: "第 4 章 · 毒发梳", voice: "v2_c4_p1", actors: [{ role: "peddler_queen", pose: "offer", x: 470, facingRight: true }, { role: "snow_white", pose: "grace", x: 780, facingRight: false }] },
  { id: "C4_03", dur: pad("v2_c4_d1", 0.6), kind: "stage", stage: "dwarf_cottage", badge: "第 4 章 · 拔梳苏醒", voice: "v2_c4_d1", actors: [{ role: "dwarf", pose: "offer", x: 480, facingRight: true }, { role: "snow_white", pose: "grace", x: 770, facingRight: false }] },

  // Chapter 5: 《第三次暗杀：半白半红毒苹果》
  { id: "C5_01", dur: 2.4, kind: "prop", prop: "half_red_apple", caption: "半白无毒 · 半红剧毒之苹果" },
  { id: "C5_02", dur: pad("v2_c5_p1", 0.4), kind: "stage", stage: "dwarf_cottage", badge: "第 5 章 · 半红毒苹果", voice: "v2_c5_p1", actors: [{ role: "peddler_queen", pose: "offer", x: 470, facingRight: true }, { role: "snow_white", pose: "grace", x: 780, facingRight: false }] },
  { id: "C5_03", dur: pad("v2_c5_n1", 0.7), kind: "stage", stage: "dwarf_cottage", badge: "第 5 章 · 痛哭三日", voice: "v2_c5_n1", sfx: "audio/sfx/dramatic_impact.mp3", sfxVol: 0.6, actors: [{ role: "dwarf", pose: "lantern", x: 520, facingRight: true }, { role: "snow_white", pose: "idle", x: 760, facingRight: false }] },

  // Chapter 6: 《山巅鎏金水晶棺》
  { id: "C6_01", dur: 2.4, kind: "prop", prop: "gold_glass_coffin", caption: "山巅鎏金刻字全透明水晶棺" },
  { id: "C6_02", dur: pad("v2_c6_n1", 0.7), kind: "stage", stage: "mountain_sanctuary", badge: "第 6 章 · 山巅守望", voice: "v2_c6_n1", actors: [{ role: "dwarf", pose: "lantern", x: 400, facingRight: true }] },

  // Chapter 7: 《树根颠簸苏醒与红铁鞋终局》
  { id: "C7_01", dur: pad("v2_c7_pr1", 0.5), kind: "stage", stage: "mountain_sanctuary", badge: "第 7 章 · 骑士王子到来", voice: "v2_c7_pr1", actors: [{ role: "dwarf", pose: "offer", x: 390, facingRight: true }, { role: "prince", pose: "hero", x: 890, facingRight: false }] },
  { id: "C7_02", dur: pad("v2_c7_n1", 0.5), kind: "stage", stage: "deep_forest", badge: "第 7 章 · 树根颠簸苏醒", voice: "v2_c7_n1", sfx: "audio/sfx/dramatic_impact.mp3", sfxVol: 0.7, actors: [{ role: "prince", pose: "hero", x: 490, facingRight: true }, { role: "snow_white", pose: "grace", x: 780, facingRight: false }] },
  { id: "C7_03", dur: pad("v2_c7_sw1", 0.5), kind: "stage", stage: "royal_wedding_hall", badge: "第 7 章 · 阳光重逢", voice: "v2_c7_sw1", actors: [{ role: "dwarf", pose: "lantern", x: 350, facingRight: true }, { role: "snow_white", pose: "grace", x: 640, facingRight: true }, { role: "prince", pose: "hero", x: 910, facingRight: false }] },
  { id: "C7_04", dur: 2.2, kind: "prop", prop: "red_hot_iron_shoes", caption: "恶毒继母踏上炽热红铁鞋，狂舞至消散" },
  { id: "C7_05", dur: pad("v2_c7_n2", 1.2), kind: "stage", stage: "royal_wedding_hall", badge: "终章 · 幸福相伴", voice: "v2_c7_n2", actors: [{ role: "snow_white", pose: "grace", x: 540, facingRight: true }, { role: "prince", pose: "hero", x: 770, facingRight: false }] },

  // Closing Card
  { id: "T99", dur: 3.6, kind: "title", title: "剧终 · 幸福相伴", sub: "《白雪公主 · 乌木与琉璃》· FilmOS × Remotion × VectorFilm VF02", bg: "#fff8eb", fg: "#322340", accent: "#e05848" },
];

// 4. Generate all SVG shots -> compile native VectorSymbols + build audio/subtitle tracks
const symbols = [];
const vfShots = [];
const vfAssets = [];
const vfAudio = [];
const mediaChunks = [];
const mediaIndexByRel = new Map();

function embedMedia(relPath) {
  if (mediaIndexByRel.has(relPath)) return mediaIndexByRel.get(relPath);
  const full = path.join(ROOT, "public", relPath);
  if (!fs.existsSync(full)) return null;
  const mp3Bytes = fs.readFileSync(full);
  const mime = Buffer.from("audio/mpeg", "utf8");
  const entry = Buffer.alloc(1 + mime.length + 4 + mp3Bytes.length);
  entry.writeUInt8(mime.length, 0);
  mime.copy(entry, 1);
  entry.writeUInt32LE(mp3Bytes.length, 1 + mime.length);
  mp3Bytes.copy(entry, 1 + mime.length + 4);
  const idx = mediaChunks.length;
  mediaChunks.push(entry);
  mediaIndexByRel.set(relPath, idx);
  vfAssets.push({ id: `media_${idx}`, kind: "audio", source: `vf://${idx}` });
  return idx;
}

// Embed looping gentle atmospheric BGM
const bgmIdx = embedMedia("audio/bgm/fairytale_cello_noir.mp3");
let globalTime = 0;

for (const sh of SHOT_PLAN) {
  let svgStr = "";
  if (sh.kind === "title") {
    svgStr = renderTitleSvg(sh.title, sh.sub, sh.bg, sh.fg, sh.accent);
  } else if (sh.kind === "prop") {
    svgStr = renderPropCardSvg(sh.prop, sh.caption, 0.45);
  } else {
    svgStr = renderStageShotSvg(sh.stage, sh.actors || [], globalTime, sh.badge);
  }

  const svgFile = path.join(TMP_DIR, `${sh.id}.svg`);
  const symFile = path.join(TMP_DIR, `${sh.id}.sym.json`);
  const symId = `sym_v2_${sh.id}`;
  fs.writeFileSync(svgFile, svgStr, "utf8");

  const imp = spawnSync(VF_CLI, ["import-svg", svgFile, "--id", symId, "--out", symFile], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (imp.status !== 0) {
    throw new Error(`import-svg failed on ${sh.id}: ${imp.stderr || imp.stdout}`);
  }
  symbols.push(JSON.parse(fs.readFileSync(symFile, "utf8")));

  const layers = [
    {
      id: `${sh.id}_bg`,
      symbol_instance: { symbol: symId },
      transform: { position: [640, 360], scale: [1, 1], z: 0 },
      opacity: [
        { time: 0, value: 0.15, easing: "ease_out" },
        { time: Math.min(0.35, sh.dur * 0.2), value: 1, easing: "linear" },
        { time: Math.max(0.4, +(sh.dur - 0.3).toFixed(3)), value: 1, easing: "ease_in" },
        { time: sh.dur, value: 0.2, easing: "linear" },
      ],
    },
  ];

  // Voice track + clean centered readable subtitle bar
  if (sh.voice && T[sh.voice]) {
    const vc = T[sh.voice];
    const mIdx = embedMedia(vc.audioFile);
    if (mIdx !== null) {
      vfAudio.push({ id: `vo_${sh.id}`, source: `vf://${mIdx}`, start: +(globalTime + 0.18).toFixed(3), volume: 0.96 });
    }
    const label = vc.speaker === "旁白" ? vc.text : `${vc.speaker}：${vc.text}`;
    layers.push(
      {
        id: `${sh.id}_sub_bg`,
        screen_space: true,
        transform: { position: [0, 0], z: 80 },
        vector_shape: { d: "M 70 616 L 1210 616 L 1210 682 L 70 682 Z", fill: { kind: "solid", color: [36, 26, 48, 218] } },
      },
      {
        id: `${sh.id}_sub_txt`,
        anchor: "center",
        screen_space: true,
        transform: { position: [640, 650], z: 85 },
        text: { content: label, font_size: 20, color: [255, 249, 235, 255], align: "center", stroke_color: [16, 12, 24, 220], stroke_width: 2.5 },
      }
    );
  }

  // Foley SFX track
  if (sh.sfx) {
    const sIdx = embedMedia(sh.sfx);
    if (sIdx !== null) {
      vfAudio.push({ id: `sfx_${sh.id}`, source: `vf://${sIdx}`, start: +(globalTime + 0.1).toFixed(3), volume: sh.sfxVol ?? 0.65 });
    }
  }

  vfShots.push({
    id: sh.id,
    start: +globalTime.toFixed(3),
    duration: sh.dur,
    background: [246, 235, 215, 255],
    camera: { position: [0, 0], zoom: 1 },
    layers,
  });
  globalTime = +(globalTime + sh.dur).toFixed(3);
}

// Schedule repeating atmospheric BGM across full film duration (48s loop chunks)
if (bgmIdx !== null) {
  for (let bt = 0; bt < globalTime; bt += 46.0) {
    vfAudio.push({ id: `bgm_${Math.round(bt)}`, source: `vf://${bgmIdx}`, start: +bt.toFixed(3), volume: 0.16 });
  }
}

const sceneDoc = {
  schema: "vectorfilm.scene/v0",
  project: "snowwhite_grimm_v2",
  title: "白雪公主 · 乌木与琉璃（1857 格林原版完整八章 · 温暖绘本纯矢量）",
  description: "100% 忠实 1857 格林兄弟定本 KHM 53 全八章：乌木窗三滴血、魔镜与野猪心、七小矮人木屋、彩色紧身丝带、毒发梳、半白半红毒苹果、山巅鎏金水晶棺、树根颠簸苏醒与红铁鞋终局。温暖绘本纯矢量画风 + 多角色配音 + 拟音配乐。",
  canvas: { width: 1280, height: 720, background: [246, 235, 215, 255] },
  duration: globalTime,
  assets: vfAssets,
  audio: vfAudio,
  symbols,
  shots: vfShots,
};

const sceneJsonPath = path.join(OUT_DIR, "snowwhite-grimm-v2.scene.json");
fs.writeFileSync(sceneJsonPath, JSON.stringify(sceneDoc), "utf8");

// Validate strictly with official vectorfilm-cli.exe
const val = spawnSync(VF_CLI, ["validate", sceneJsonPath], { encoding: "utf8", windowsHide: true });
if (val.status !== 0) {
  throw new Error(`vectorfilm-cli validate FAILED:\n${val.stderr || val.stdout}`);
}
console.log("[V2-Build] VALIDATE PASSED:", val.stdout.trim());

// 5. Render a real WebP poster cover from Hero shot C2_02 (Snow White & Dwarf at sunny cottage)
let coverBuf = null;
const coverSvgPath = path.join(TMP_DIR, "C2_02.svg");
const coverPngPath = path.join(OUT_DIR, "cover-16x9.png");
const coverWebpPath = path.join(OUT_DIR, "cover-16x9.webp");
const ren = spawnSync(VF_CLI, ["render", sceneJsonPath, "--time", "63", "--out", coverPngPath], {
  encoding: "utf8",
  windowsHide: true,
});
if (ren.status === 0 && fs.existsSync(coverPngPath)) {
  const ff = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", coverPngPath, "-vf", "scale=720:-1", "-c:v", "libwebp", "-quality", "80", coverWebpPath], { stdio: "ignore" });
  if (ff.status === 0 && fs.existsSync(coverWebpPath)) {
    coverBuf = fs.readFileSync(coverWebpPath);
    console.log(`[V2-Build] Generated real WebP poster cover: ${(coverBuf.length / 1024).toFixed(1)} KB`);
  }
}

// 6. Pack official VF02 binary `.vf` (flag 0x01 deflate + flag 0x02 built-in cover + embedded MP3 pool!)
const jsonBytes = Buffer.from(JSON.stringify(sceneDoc), "utf8");
const compressed = zlib.deflateSync(jsonBytes, { level: 9 });
const flags = coverBuf ? 0x03 : 0x01;
const header = Buffer.alloc(20);
header.write("VF02", 0, "ascii");
header.writeUInt8(flags, 4);
header.writeUInt8(0x00, 5);
header.writeUInt16LE(1280, 6);
header.writeUInt16LE(720, 8);
header.writeUInt16LE(2400, 10);
header.writeUInt32LE(Math.round(globalTime * 1000), 12);
header.writeUInt32LE(compressed.length, 16);

const coverParts = [];
if (coverBuf) {
  const mime = Buffer.from("image/webp", "utf8");
  const cMeta = Buffer.alloc(1 + mime.length + 4);
  cMeta.writeUInt8(mime.length, 0);
  mime.copy(cMeta, 1);
  cMeta.writeUInt32LE(coverBuf.length, 1 + mime.length);
  coverParts.push(cMeta, coverBuf);
}

const mediaTrailer = Buffer.concat([
  (() => { const b = Buffer.alloc(2); b.writeUInt16LE(mediaChunks.length, 0); return b; })(),
  ...mediaChunks,
]);
const vfBuf = Buffer.concat([header, ...coverParts, compressed, mediaTrailer]);
const vfPath = path.join(OUT_DIR, "snowwhite-grimm-v2.vf");
fs.writeFileSync(vfPath, vfBuf);
console.log(
  `[V2-Build] EXPORTED VF02 -> ${vfPath} (${(vfBuf.length / 1024 / 1024).toFixed(2)} MB, ${vfShots.length} shots, ${symbols.length} VectorSymbols, ${mediaChunks.length} embedded MP3 files, ${globalTime.toFixed(1)}s)`
);

// 7. Direct publish to Tianmadao (`https://tianmadao.com/api/films`)
if (shouldPublish) {
  const token = process.env.TIANMADAO_TOKEN || "";
  console.log(`[Tianmadao] Uploading "${sceneDoc.title}" -> ${endpoint}/api/films ...`);
  const curlArgs = [
    "-sS", "-X", "POST", `${endpoint}/api/films`,
    "-H", "Content-Type: application/octet-stream",
    "-H", `X-Film-Title: ${encodeURIComponent(sceneDoc.title)}`,
    "-H", `X-Film-Summary: ${encodeURIComponent(sceneDoc.description)}`,
    "-H", `X-Film-Channel: fairy_tale`,
    "-H", `X-Film-Duration: ${Math.round(globalTime)}`,
    "-H", `X-Film-Shots: ${vfShots.length}`,
    ...(token ? ["-H", `Authorization: Bearer ${token}`] : []),
    "--data-binary", `@${vfPath}`,
  ];
  const up = spawnSync("curl.exe", curlArgs, { encoding: "utf8" });
  if (up.status !== 0) {
    throw new Error(`Tianmadao upload failed: ${up.stderr || up.stdout}`);
  }
  console.log(`[Tianmadao] SUCCESS: ${up.stdout}`);
}
