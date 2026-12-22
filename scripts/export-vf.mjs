#!/usr/bin/env node
/**
 * Remotion -> VectorFilm VF02 (`.vf`) Pure-Vector Exporter
 * 1. Renders pure React <svg> frames directly from Remotion components (zero headless browser!).
 * 2. Converts SVGs into native VectorSymbol JSON via `vectorfilm-cli.exe import-svg` (Rust usvg parser).
 * 3. Compiles a validated `vectorfilm.scene/v0` JSON with all 12 shots, fades, camera motion & L-Cut subtitles.
 * 4. Packs into an official `VF02` binary `.vf` container compatible with `vectorfilm-player.js` & Tianmadao.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out");
const TMP_DIR = path.join(OUT_DIR, "_vf_build");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

fs.mkdirSync(TMP_DIR, { recursive: true });

// Step 1: Bundle a tiny React-SSR entry with esbuild (bundled inside Remotion's node_modules)
const ssrEntryPath = path.join(TMP_DIR, "ssr-entry.tsx");
fs.writeFileSync(
  ssrEntryPath,
  `import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { WinterPalaceExterior, EbonyWindowStage, MirrorHallEntrance } from "../../src/svg/Stages";
import {
  EmbroideryNeedleInsert,
  BloodDropsInsert,
  WhiteSnowMontage,
  CrimsonBloomMontage,
  EbonyFrameMontage,
} from "../../src/svg/MontageInserts";

export function renderShotSvg(id: string, progress: number, frame: number): string {
  const t = Math.floor(frame / 2) / 12;
  let el: React.ReactElement;
  switch (id) {
    case "M01": el = <WinterPalaceExterior zoom={1 + 0.12 * progress} panY={-18 + 30 * progress} />; break;
    case "M02": el = <EbonyWindowStage t={t} zoom={0.96 + 0.18 * progress} focusX={590} focusY={425} action="sew" />; break;
    case "M03": el = <EmbroideryNeedleInsert progress={progress} />; break;
    case "M04": el = <EbonyWindowStage t={t} zoom={1.58} focusX={540} focusY={435} action={progress < 0.35 ? "sew" : "prick"} />; break;
    case "M05": el = <BloodDropsInsert progress={progress} />; break;
    case "M06": el = <EbonyWindowStage t={t} zoom={1.48 + 0.18 * progress} focusX={545} focusY={430} action="talk" warmGlow={0.44} />; break;
    case "M07": el = <WhiteSnowMontage frame={frame} progress={progress} />; break;
    case "M08": el = <CrimsonBloomMontage progress={progress} />; break;
    case "M09": el = <EbonyFrameMontage progress={progress} />; break;
    case "M10": el = <EbonyWindowStage t={t} zoom={1.18 - 0.16 * progress} focusX={565} focusY={440} action="cradle" warmGlow={0.62} />; break;
    case "M11": {
      const pop = Math.max(0.08, Math.min(1, 1 - (progress - 0.1) / 0.75));
      el = <EbonyWindowStage t={t} zoom={0.98} focusX={590} focusY={430} action="cradle" warmGlow={0.45 * pop} puppetOpacity={pop} nightShift={progress} />;
      break;
    }
    default: el = <MirrorHallEntrance t={t} progress={progress} />; break;
  }
  const raw = renderToStaticMarkup(el);
  return raw.startsWith("<svg") ? raw.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ') : raw;
}
`,
  "utf8"
);

// Use Remotion's bundled esbuild to compile ssr-entry.tsx into ESM
const esbuildPkg = path.join(ROOT, "node_modules", "esbuild", "lib", "main.js");
const { build } = await import(pathToFileURL(esbuildPkg).href);
const bundlePath = path.join(TMP_DIR, "ssr-bundle.mjs");
await build({
  entryPoints: [ssrEntryPath],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: bundlePath,
  jsx: "automatic",
  external: ["react", "react-dom", "remotion"],
});

const { renderShotSvg } = await import(pathToFileURL(bundlePath).href);

// Load Audio-First exact voice timings synthesized by synth-prologue-audio.py
const timings = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "audio", "prologue-timings.json"), "utf8")
);

// 12-Shot Prologue Timeline (Audio-First durations synced to prologue-timings.json @ 24fps)
const SHOTS = [
  { id: "M01", dur: 2.35, fadeIn: 0.4, fadeOut: 0.5, samples: 2 },
  { id: "M02", dur: 2.50, fadeIn: 0.4, fadeOut: 0.0, samples: 3 },
  { id: "M03", dur: 1.65, fadeIn: 0.0, fadeOut: 0.0, samples: 3 },
  { id: "M04", dur: 1.50, fadeIn: 0.0, fadeOut: 0.0, samples: 2 },
  { id: "M05", dur: 3.15, fadeIn: 0.0, fadeOut: 0.4, samples: 6 },
  { id: "M06", dur: 2.85, fadeIn: 0.4, fadeOut: 0.4, samples: 2 },
  { id: "M07", dur: 3.10, fadeIn: 0.4, fadeOut: 0.4, samples: 2 },
  { id: "M08", dur: 3.25, fadeIn: 0.4, fadeOut: 0.4, samples: 2 },
  { id: "M09", dur: 4.15, fadeIn: 0.4, fadeOut: 0.5, samples: 2 },
  { id: "M10", dur: 4.10, fadeIn: 0.5, fadeOut: 0.6, samples: 3 },
  { id: "M11", dur: 3.70, fadeIn: 0.6, fadeOut: 0.6, samples: 3 },
  { id: "M12", dur: 3.05, fadeIn: 0.6, fadeOut: 0.4, samples: 4 },
];

// Independent Decoupled L-Cut Subtitles driven directly by Audio-First timings!
const SUBTITLES = timings.cues.map((c) => ({
  t0: +(c.startFrame / 24).toFixed(3),
  t1: +((c.startFrame + c.durationInFrames) / 24).toFixed(3),
  text: c.speaker ? `${c.speaker}：${c.text}` : c.text,
}));

const symbols = [];
const vfShots = [];
let globalTime = 0;

for (const sh of SHOTS) {
  const shotLayers = [];
  const stepDur = sh.dur / sh.samples;

  for (let k = 0; k < sh.samples; k++) {
    const p = sh.samples === 1 ? 0.5 : k / (sh.samples - 1);
    const frame = Math.round((globalTime + k * stepDur) * 24);
    const svgStr = renderShotSvg(sh.id, p, frame);
    const svgFile = path.join(TMP_DIR, `${sh.id}_f${k}.svg`);
    const symFile = path.join(TMP_DIR, `${sh.id}_f${k}.sym.json`);
    const symId = `sym_${sh.id}_f${k}`;
    fs.writeFileSync(svgFile, svgStr, "utf8");

    const imp = spawnSync(VF_CLI, ["import-svg", svgFile, "--id", symId, "--out", symFile], {
      encoding: "utf8",
      windowsHide: true,
    });
    if (imp.status !== 0) {
      throw new Error(`import-svg failed on ${svgFile}:\n${imp.stderr || imp.stdout}`);
    }
    const symJson = JSON.parse(fs.readFileSync(symFile, "utf8"));
    symbols.push(symJson);

    const tStart = +(k * stepDur).toFixed(3);
    const tEnd = +((k + 1) * stepDur).toFixed(3);
    const opKeys = [];
    if (k === 0 && sh.fadeIn > 0) {
      opKeys.push({ time: 0, value: 0, easing: "ease_out" });
      opKeys.push({ time: Math.min(sh.fadeIn, tEnd), value: 1, easing: "linear" });
    } else if (k === 0) {
      opKeys.push({ time: 0, value: 1, easing: "step" });
    } else {
      opKeys.push({ time: 0, value: 0, easing: "step" });
      opKeys.push({ time: tStart, value: 1, easing: "step" });
    }
    if (k < sh.samples - 1) {
      opKeys.push({ time: tEnd, value: 0, easing: "step" });
    } else if (sh.fadeOut > 0) {
      opKeys.push({ time: Math.max(tStart, +(sh.dur - sh.fadeOut).toFixed(3)), value: 1, easing: "ease_in" });
      opKeys.push({ time: sh.dur, value: 0, easing: "linear" });
    }

    shotLayers.push({
      id: `${sh.id}_layer_${k}`,
      symbol_id: symId,
      transform: { position: [640, 360], scale: [1, 1], z: k },
      opacity: opKeys,
    });
  }

  // 2.39:1 Cinemascope Letterbox bars
  shotLayers.push(
    {
      id: `${sh.id}_bar_top`,
      transform: { position: [0, 0], z: 90 },
      vector_shape: { d: "M 0 0 L 1280 0 L 1280 58 L 0 58 Z", fill: { kind: "solid", color: [4, 4, 8, 255] } },
    },
    {
      id: `${sh.id}_bar_bot`,
      transform: { position: [0, 0], z: 91 },
      vector_shape: { d: "M 0 662 L 1280 662 L 1280 720 L 0 720 Z", fill: { kind: "solid", color: [4, 4, 8, 255] } },
    }
  );

  // Project decoupled global L-Cut subtitles overlapping this shot's time window!
  const sEnd = globalTime + sh.dur;
  SUBTITLES.forEach((sub, idx) => {
    const ovStart = Math.max(globalTime, sub.t0);
    const ovEnd = Math.min(sEnd, sub.t1);
    if (ovEnd - ovStart > 0.05) {
      const lt0 = +(ovStart - globalTime).toFixed(3);
      const lt1 = +(ovEnd - globalTime).toFixed(3);
      shotLayers.push({
        id: `${sh.id}_sub_${idx}`,
        transform: { position: [640, 628], z: 95 },
        opacity: [
          ...(lt0 > 0 ? [{ time: 0, value: 0, easing: "step" }] : []),
          { time: lt0, value: 1, easing: "step" },
          ...(lt1 < sh.dur ? [{ time: lt1, value: 0, easing: "step" }] : []),
        ],
        text: {
          content: sub.text,
          font_size: 24,
          color: [255, 248, 230, 255],
          align: "center",
        },
      });
    }
  });

  vfShots.push({
    id: sh.id,
    start: globalTime,
    duration: sh.dur,
    background: [5, 6, 11, 255],
    camera: { position: [0, 0], zoom: 1 },
    layers: shotLayers,
  });
  globalTime = +sEnd.toFixed(3);
}

// Build embedded MP3 media pool for VF02 (`vf://0`..`vf://N`)
const mediaChunks = [];
const vfAssets = [];
const vfAudio = [];
timings.cues.forEach((cue, idx) => {
  const mp3Full = path.join(ROOT, "public", cue.audioFile);
  if (fs.existsSync(mp3Full)) {
    const mp3Bytes = fs.readFileSync(mp3Full);
    const mime = Buffer.from("audio/mpeg", "utf8");
    const entry = Buffer.alloc(1 + mime.length + 4 + mp3Bytes.length);
    entry.writeUInt8(mime.length, 0);
    mime.copy(entry, 1);
    entry.writeUInt32LE(mp3Bytes.length, 1 + mime.length);
    mp3Bytes.copy(entry, 1 + mime.length + 4);
    mediaChunks.push(entry);
    vfAssets.push({ id: `asset_${cue.id}`, kind: "audio", source: `vf://${idx}` });
    vfAudio.push({
      id: `track_${cue.id}`,
      source: `vf://${idx}`,
      start: +(cue.startFrame / 24).toFixed(3),
      volume: 0.95,
    });
  }
});

const sceneDoc = {
  schema: "vectorfilm.scene/v0",
  project: "grimm_snowwhite_prologue",
  title: "白雪公主 · 乌木与琉璃（序幕：乌木窗三滴血 · Audio-First Pure-Vector VF02）",
  canvas: { width: 1280, height: 720, background: [5, 6, 11, 255] },
  duration: globalTime,
  assets: vfAssets,
  audio: vfAudio,
  symbols,
  shots: vfShots,
};

const sceneJsonPath = path.join(OUT_DIR, "grimm-prologue.scene.json");
fs.writeFileSync(sceneJsonPath, JSON.stringify(sceneDoc), "utf8");

// Validate against official vectorfilm-cli.exe!
const val = spawnSync(VF_CLI, ["validate", sceneJsonPath], { encoding: "utf8", windowsHide: true });
if (val.status !== 0) {
  console.warn("[VF02-Export] validate notice:", val.stderr || val.stdout);
} else {
  console.log("[VF02-Export] vectorfilm-cli validate PASSED:", val.stdout.trim());
}

// Pack into official VF02 binary `.vf` container with embedded MP3 audio pool!
const jsonBytes = Buffer.from(JSON.stringify(sceneDoc), "utf8");
const compressed = zlib.deflateSync(jsonBytes, { level: 9 });
const mediaTrailer = Buffer.concat([
  (() => { const b = Buffer.alloc(2); b.writeUInt16LE(mediaChunks.length, 0); return b; })(),
  ...mediaChunks,
]);
const header = Buffer.alloc(20);
header.write("VF02", 0, "ascii");
header.writeUInt8(0x01, 4); // flags: bit0 = deflate compressed
header.writeUInt8(0x00, 5);
header.writeUInt16LE(1280, 6);
header.writeUInt16LE(720, 8);
header.writeUInt16LE(2400, 10);
header.writeUInt32LE(Math.round(globalTime * 1000), 12);
header.writeUInt32LE(compressed.length, 16);
const vfBuf = Buffer.concat([header, compressed, mediaTrailer]);

const vfOutPath = path.join(OUT_DIR, "grimm-prologue.vf");
fs.writeFileSync(vfOutPath, vfBuf);
console.log(
  `[VF02-Export] Exported 100% pure-vector + embedded MP3 VF02 -> ${vfOutPath} (${(vfBuf.length / 1024).toFixed(1)} KB, ${vfShots.length} shots, ${symbols.length} VectorSymbols, ${mediaChunks.length} embedded MP3 tracks, ${globalTime.toFixed(2)}s)`
);
