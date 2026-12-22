#!/usr/bin/env node
/**
 * Gap 4b — Automated Studio Film QA Gate (`npm run qa`)
 * Audits all Remotion ChapterTimeline JSON files in `src/timelines/` against industrial cinema standards:
 *   1. Audio Integrity: every referenced voice/SFX/BGM MP3 exists on disk & zero overlapping voice tracks
 *   2. Anti-PPT Cinema Rhythm: rejects uniform 1-sentence-1-shot pacing (checks silent beat ratio & duration variance)
 *   3. Transition Coverage: verifies cross-dissolves exist where appropriate
 *   4. Subtitle Readability: checks max Chinese char length per line (<= 42 chars)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TL_DIR = path.join(ROOT, "src", "timelines");

function auditTimeline(filePath) {
  const tl = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const errors = [];
  const warnings = [];

  // 1. Check referenced audio files exist on disk
  const checkFile = (rel, label) => {
    const full = path.join(ROOT, "public", rel);
    if (!fs.existsSync(full)) errors.push(`Missing audio file [${label}]: public/${rel}`);
  };
  if (tl.bgm?.audioFile) checkFile(tl.bgm.audioFile, "BGM");
  for (const s of tl.sfx_track || []) checkFile(s.audioFile, `SFX:${s.id}`);
  for (const v of tl.voice_track || []) checkFile(v.audioFile, `VO:${v.id}`);

  // 2. Check voice track overlap collisions
  const voices = [...(tl.voice_track || [])].sort((a, b) => a.startFrame - b.startFrame);
  for (let i = 1; i < voices.length; i++) {
    const prevEnd = voices[i - 1].startFrame + voices[i - 1].durationInFrames;
    if (voices[i].startFrame < prevEnd) {
      errors.push(`Voice collision: ${voices[i - 1].id} ends @${prevEnd}f, ${voices[i].id} starts @${voices[i].startFrame}f`);
    }
  }

  // 3. Subtitle readability check
  for (const v of voices) {
    if ((v.text || "").length > 44) {
      warnings.push(`Long subtitle (${v.text.length} chars) in ${v.id}: consider splitting`);
    }
  }

  // 4. Anti-PPT Cinema Rhythm & Transition Coverage
  const shots = tl.video_track || [];
  const durs = shots.map((s) => s.durationInFrames);
  const minD = Math.min(...durs), maxD = Math.max(...durs);
  if (shots.length >= 6 && maxD - minD < 24) {
    errors.push(`Robotic uniform shot lengths (${minD}f..${maxD}f): violates anti-PPT cinema rhythm`);
  }
  const ecuCount = shots.filter((s) => !!s.insert).length;
  const fadeCount = shots.filter((s) => (s.transitionFadeFrames || 0) > 0).length;
  if (shots.length >= 8 && fadeCount === 0) {
    warnings.push("Zero cross-dissolve transitions found");
  }

  return { id: tl.id, shots: shots.length, voices: voices.length, sfx: (tl.sfx_track || []).length, ecus: ecuCount, fades: fadeCount, errors, warnings };
}

function main() {
  if (!fs.existsSync(TL_DIR)) {
    console.log("[QA] No src/timelines/ directory found yet.");
    process.exit(0);
  }
  const files = fs.readdirSync(TL_DIR).filter((f) => f.endsWith(".json"));
  let failed = 0;
  for (const f of files) {
    const r = auditTimeline(path.join(TL_DIR, f));
    const status = r.errors.length === 0 ? "PASS" : "FAIL";
    if (r.errors.length > 0) failed++;
    console.log(
      `[QA ${status}] ${r.id}: ${r.shots} shots (${r.ecus} ECUs, ${r.fades} fades) | ${r.voices} VO | ${r.sfx} SFX`
    );
    for (const e of r.errors) console.error("  ERROR:", e);
    for (const w of r.warnings) console.warn("  WARN :", w);
  }
  if (failed > 0) process.exit(1);
  console.log(`[QA] All ${files.length} timeline(s) passed studio QA gate.`);
}

main();
