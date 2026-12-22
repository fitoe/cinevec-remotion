#!/usr/bin/env node
/**
 * Guarded Tianmadao Publisher (`scripts/publish-guarded.mjs`)
 * Physically enforces `vf-quality-gate.mjs` BEFORE any upload to Tianmadao.
 * Impossible to bypass: if the `.vf` fails anti-laziness checks, upload is aborted with exit 1.
 *
 * Usage:
 *   node scripts/publish-guarded.mjs <film.vf> --title "..." --summary "..." [--channel fairy_tale]
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { auditVfBinary } from "./vf-quality-gate.mjs";

const args = process.argv.slice(2);
const vfPath = args[0];
if (!vfPath || !fs.existsSync(vfPath)) {
  console.error("Usage: node scripts/publish-guarded.mjs <film.vf> --title <title> [--summary <desc>] [--channel fairy_tale]");
  process.exit(1);
}

const getArg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

// HARD GATE: Cannot upload unless VF02 passes physical anti-laziness audit!
const audit = auditVfBinary(vfPath);
console.log(`[GuardedPublish] Audit ${audit.passed ? "PASSED ✅" : "BLOCKED ❌"}:`, JSON.stringify(audit.metrics));
if (!audit.passed) {
  console.error("[GuardedPublish] ABORTING UPLOAD — Film failed physical anti-laziness quality gate:");
  for (const f of audit.failures) console.error("  ❌", f);
  process.exit(1);
}

const title = getArg("--title", path.basename(vfPath, ".vf"));
const summary = getArg("--summary", title);
const channel = getArg("--channel", "fairy_tale");
const endpoint = getArg("--endpoint", "https://tianmadao.com").replace(/\/+$/, "");
const token = process.env.TIANMADAO_TOKEN || "";

const curlArgs = [
  "-sS", "-X", "POST", `${endpoint}/api/films`,
  "-H", "Content-Type: application/octet-stream",
  "-H", `X-Film-Title: ${encodeURIComponent(title)}`,
  "-H", `X-Film-Summary: ${encodeURIComponent(summary)}`,
  "-H", `X-Film-Channel: ${channel}`,
  "-H", `X-Film-Duration: ${Math.round(audit.metrics.durationSec || 30)}`,
  "-H", `X-Film-Shots: ${audit.metrics.shots || 1}`,
  ...(token ? ["-H", `Authorization: Bearer ${token}`] : []),
  "--data-binary", `@${path.resolve(vfPath)}`,
];

console.log(`[GuardedPublish] Uploading verified VF02 "${title}" -> ${endpoint}/api/films ...`);
const up = spawnSync("curl.exe", curlArgs, { encoding: "utf8" });
if (up.status !== 0) {
  console.error("[GuardedPublish] Upload failed:", up.stderr || up.stdout);
  process.exit(1);
}
console.log("[GuardedPublish] SUCCESS:", up.stdout);
