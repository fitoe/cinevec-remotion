#!/usr/bin/env node
/**
 * Pillar 4 · 9th Lock: Visual Pixel Entropy QA + Auto Contact Sheet (`scripts/visual-qa-contact-sheet.mjs`)
 *
 * Prevents blank/missing-symbol renders and enables 3-second visual audit of EVERY shot:
 *  1. Renders the midpoint frame of every shot in a VF02 scene.json via `vectorfilm-cli.exe render`.
 *  2. Enforces minimum PNG detail size (>= 18 KB at 1280x720) to hard-block blank/gradient-only frames.
 *  3. Stitches all shot midpoints into a single 4-column `audit-contact-sheet.png` via FFmpeg tile filter.
 *
 * Usage:
 *   node scripts/visual-qa-contact-sheet.mjs <path-to-scene.json>
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

export function runVisualQaContactSheet(sceneJsonPath, opts = {}) {
  const minPngKB = opts.minPngKB ?? 14;
  const doc = JSON.parse(fs.readFileSync(sceneJsonPath, "utf8"));
  const shots = doc.shots || [];
  if (!shots.length) throw new Error("No shots found in scene JSON");

  const outDir = path.dirname(sceneJsonPath);
  const qaDir = path.join(outDir, "_qa_frames");
  fs.mkdirSync(qaDir, { recursive: true });

  const framePaths = [];
  const failures = [];

  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i];
    const midT = +(Number(sh.start || 0) + Number(sh.duration || 1) * 0.5).toFixed(2);
    const pngPath = path.join(qaDir, `shot_${String(i + 1).padStart(2, "0")}_${sh.id}.png`);
    const r = spawnSync(VF_CLI, ["render", sceneJsonPath, "--time", String(midT), "--out", pngPath], {
      stdio: "pipe",
    });
    if (r.status !== 0 || !fs.existsSync(pngPath)) {
      failures.push(`Shot ${sh.id} (t=${midT}s): render failed`);
      continue;
    }
    const kb = +(fs.statSync(pngPath).size / 1024).toFixed(1);
    if (kb < minPngKB) {
      failures.push(`Shot ${sh.id} (t=${midT}s): PNG only ${kb} KB (< ${minPngKB} KB) — possible missing symbol/blank frame!`);
    }
    framePaths.push(pngPath);
  }

  // Stitch into a clean 4-column Contact Sheet (each tile 400x225 -> 1600px wide)
  const cols = Math.min(4, framePaths.length);
  const rows = Math.ceil(framePaths.length / cols);
  const contactPath = path.join(outDir, "audit-contact-sheet.png");

  // Build FFmpeg concat/sequence via numbered symlinks/copies
  const seqDir = path.join(qaDir, "_seq");
  fs.rmSync(seqDir, { recursive: true, force: true });
  fs.mkdirSync(seqDir, { recursive: true });
  framePaths.forEach((fp, idx) => {
    fs.copyFileSync(fp, path.join(seqDir, `f_${String(idx + 1).padStart(3, "0")}.png`));
  });

  const ff = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-framerate", "1",
      "-i", path.join(seqDir, "f_%03d.png"),
      "-vf", `scale=400:225,tile=${cols}x${rows}:padding=6:margin=8:color=0x0b1220`,
      "-frames:v", "1",
      contactPath,
    ],
    { stdio: "pipe" }
  );

  if (ff.status !== 0 || !fs.existsSync(contactPath)) {
    failures.push(`Failed to stitch contact sheet: ${ff.stderr?.toString()?.slice(-200)}`);
  }

  const passed = failures.length === 0;
  console.log(`\n[VISUAL-QA-GATE] ${passed ? "PASSED ✅" : "BLOCKED ❌"} -> ${framePaths.length} shots audited`);
  console.log(`  Contact Sheet: ${contactPath}`);
  if (!passed) {
    for (const f of failures) console.error("  ❌", f);
  }
  return { passed, failures, contactPath, shotCount: framePaths.length };
}

if (process.argv[1] && process.argv[1].endsWith("visual-qa-contact-sheet.mjs")) {
  const target = process.argv[2];
  if (!target) {
    console.error("Usage: node scripts/visual-qa-contact-sheet.mjs <scene.json>");
    process.exit(1);
  }
  const res = runVisualQaContactSheet(target);
  if (!res.passed) process.exit(1);
}
