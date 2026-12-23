#!/usr/bin/env node
/**
 * Blender 5.4 Cycles Path-Tracing Cinema Render Driver (`scripts/render-rebirth-cycles.mjs`)
 *
 * Single source of truth: evaluates `Rebirth3DEp01Film.tsx`'s `evaluateShotState(frame)` in memory
 * and drives headless Blender 5.4 Cycles (Random Walk Skin SSS + Refractive Glass Cornea + Softbox GI + AgX + OIDN).
 *
 * Usage:
 *   node scripts/render-rebirth-cycles.mjs --keyframes                (Render 8 hero cinema keyframes across all 4 eras)
 *   node scripts/render-rebirth-cycles.mjs --shots s01 --step 2       (Render shot s01 at 12fps->24fps + mux audio MP4)
 *   node scripts/render-rebirth-cycles.mjs --full --samples 20        (Render full 228s episode resumably + mux full MP4)
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILM_FILE = path.join(ROOT, "src", "rebirth_3d", "Rebirth3DEp01Film.tsx");
const ASSETS_DIR = path.join(ROOT, "public", "assets", "cine3d_ep01");
const PY_RENDERER = path.join(__dirname, "cycles-cinema-renderer.py");
const BLENDER_EXE = process.env.BLENDER_BIN || "C:\\Users\\imjzq\\AppData\\Local\\Programs\\BlenderCLI\\blender.exe";

const args = process.argv.slice(2);
const isKeyframes = args.includes("--keyframes");
const isFull = args.includes("--full");
const shotsArgIdx = args.indexOf("--shots");
const shotFilter = shotsArgIdx >= 0 ? args[shotsArgIdx + 1].split(",").map((s) => s.trim()) : null;
const samplesIdx = args.indexOf("--samples");
const samples = samplesIdx >= 0 ? Number(args[samplesIdx + 1]) : isKeyframes ? 28 : 20;
const stepIdx = args.indexOf("--step");
const frameStep = stepIdx >= 0 ? Math.max(1, Number(args[stepIdx + 1])) : 1;
const resIdx = args.indexOf("--res");
const [width, height] = resIdx >= 0 ? args[resIdx + 1].split("x").map(Number) : [1280, 720];

// 1. Load Rebirth3DEp01Film.tsx in memory via esbuild
const esbuild = require(path.join(ROOT, "node_modules", "esbuild"));
const built = esbuild.buildSync({
  entryPoints: [FILM_FILE],
  bundle: true,
  format: "cjs",
  platform: "node",
  external: ["react", "react/jsx-runtime", "remotion", "./Cinema3DDirector"],
  write: false,
});
const mod = { exports: {} };
new Function("require", "module", "exports", built.outputFiles[0].text)(
  (id) => (id === "./Cinema3DDirector" || id === "remotion" || id === "react" || id === "react/jsx-runtime" ? {} : require(id)),
  mod,
  mod.exports
);

const { SHOT_KEYS, START, REBIRTH_3D_SHOT_DURS, REBIRTH_3D_EP01_FRAMES, evaluateShotState } = mod.exports;

const outDir = isKeyframes
  ? path.join(ROOT, "public", "cycles_preview", "keyframes")
  : path.join(ROOT, "out", "cycles_frames");
fs.mkdirSync(outDir, { recursive: true });

const frames = [];
if (isKeyframes) {
  // 8 iconic cinema hero frames spanning all 4 eras (2009 Clinic, 2026 Office, 1987 Street/Hospital, 1994 Teahouse/Home)
  const picks = [
    ["s01", 110, "kf_01_2009_clinic_akun.jpg"],
    ["s02", 45, "kf_02_2009_clinic_finance.jpg"],
    ["s03", 60, "kf_03_2026_ceo_office.jpg"],
    ["s11", 80, "kf_04_1987_street_barber.jpg"],
    ["s12", 140, "kf_05_1987_hospital_doctor.jpg"],
    ["s14", 60, "kf_06_1987_rental_night.jpg"],
    ["s18", 80, "kf_07_1994_home_dinner.jpg"],
    ["s20", 90, "kf_08_1994_teahouse_investor.jpg"],
  ];
  for (const [sk, off, filename] of picks) {
    const gf = START[sk] + Math.min(off, REBIRTH_3D_SHOT_DURS[sk] - 1);
    const { state } = evaluateShotState(gf);
    frames.push({ frame: gf, shot: sk, filename, state });
  }
} else {
  const activeShots = shotFilter || (isFull ? SHOT_KEYS : ["s01"]);
  let seqIdx = 0;
  for (const sk of activeShots) {
    if (!(sk in START)) continue;
    const dur = REBIRTH_3D_SHOT_DURS[sk];
    for (let f = 0; f < dur; f += frameStep) {
      const gf = START[sk] + f;
      const { state } = evaluateShotState(gf);
      frames.push({
        frame: gf,
        shot: sk,
        filename: `frame_${String(seqIdx++).padStart(5, "0")}.jpg`,
        state,
      });
    }
  }
}

const specPath = path.join(outDir, "cycles_spec.json");
fs.writeFileSync(
  specPath,
  JSON.stringify({ width, height, samples, skipExisting: !isKeyframes, frames }, null, 2),
  "utf8"
);

console.log(`[CyclesDriver] Launching Blender 5.4 Cycles (${frames.length} frames, ${width}x${height}, ${samples} samples)...`);
const run = spawnSync(BLENDER_EXE, ["-b", "--python", PY_RENDERER, "--", specPath, ASSETS_DIR, outDir], {
  stdio: "inherit",
});
if (run.status !== 0) {
  process.exit(run.status || 1);
}

// Write manifest for 7879 Preview Server
if (isKeyframes) {
  const manifestPath = path.join(ROOT, "public", "cycles_preview", "manifest.json");
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        engine: "Blender 5.4 Cycles Path Tracing (Random Walk SSS + AgX + OIDN)",
        samples,
        resolution: `${width}x${height}`,
        updatedAt: new Date().toISOString(),
        keyframes: frames.map((f) => ({
          shot: f.shot,
          frame: f.frame,
          url: `/cycles_preview/keyframes/${f.filename}`,
        })),
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`[CyclesDriver] Wrote Cycles preview manifest -> ${manifestPath}`);
} else {
  // Encode rendered frames into MP4 via ffmpeg if available
  const mp4Out = path.join(ROOT, "public", "cycles_preview", shotFilter ? `cycles_${shotFilter.join("_")}.mp4` : "rebirth_ep01_cycles.mp4");
  const fps = Math.round(24 / frameStep);
  const ff = spawnSync(
    "ffmpeg",
    ["-y", "-framerate", String(fps), "-i", path.join(outDir, "frame_%05d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", mp4Out],
    { stdio: "inherit" }
  );
  if (ff.status === 0) {
    console.log(`[CyclesDriver] Encoded Cycles Cinema MP4 -> ${mp4Out}`);
  }
}
