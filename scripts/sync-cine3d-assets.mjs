#!/usr/bin/env node
/**
 * Automated Cine3D -> Remotion Sync + Zero-Render 3D QA Pipeline (`scripts/sync-cine3d-assets.mjs`)
 *
 * Usage:
 *   node scripts/sync-cine3d-assets.mjs                  # Sync latest GLBs from Cine3D & run Zero-Render QA
 *   node scripts/sync-cine3d-assets.mjs --rebuild        # Trigger Cine3D Blender build first, then sync & QA
 *   node scripts/sync-cine3d-assets.mjs --watch          # Auto-sync & run QA whenever Cine3D exports new GLBs
 *   node scripts/sync-cine3d-assets.mjs --strict         # Fail (exit 1) if any upstream GLB polish findings remain
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CINE3D_ROOT = "C:\\Users\\imjzq\\Projects\\cine3d";
const SRC_DIR = path.join(CINE3D_ROOT, "out", "rebirth-ep01");
const DST_DIR = path.join(ROOT, "public", "assets", "cine3d_ep01");

const args = new Set(process.argv.slice(2));
const doRebuild = args.has("--rebuild");
const doWatch = args.has("--watch");
const strict = args.has("--strict");

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  let count = 0;
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    if (ent.isDirectory()) {
      count += copyDirRecursive(s, d);
    } else {
      fs.copyFileSync(s, d);
      count++;
    }
  }
  return count;
}

function runSyncAndQa() {
  const t0 = Date.now();
  if (doRebuild) {
    console.log("[SYNC-3D] Triggering upstream Cine3D Blender build...");
    const b = spawnSync(
      process.execPath,
      [
        path.join(CINE3D_ROOT, "bin", "cine3d.mjs"),
        "build",
        "--manifest",
        path.join(CINE3D_ROOT, "examples", "rebirth-ep01-manifest.json"),
        "--out",
        SRC_DIR,
        "--backend",
        "blender",
      ],
      { cwd: CINE3D_ROOT, stdio: "inherit" }
    );
    if (b.status !== 0) {
      console.error("[SYNC-3D] Upstream Cine3D build failed.");
      return false;
    }
  }

  if (!fs.existsSync(path.join(SRC_DIR, "catalog.json"))) {
    console.error(`[SYNC-3D] Missing upstream catalog: ${SRC_DIR}\\catalog.json`);
    return false;
  }

  const copied = copyDirRecursive(SRC_DIR, DST_DIR);
  console.log(`[SYNC-3D] Synced ${copied} files from Cine3D -> public/assets/cine3d_ep01 (${Date.now() - t0}ms)`);

  const qa = spawnSync(process.execPath, [path.join(__dirname, "cine3d-deep-qa.mjs")], {
    cwd: ROOT,
    encoding: "utf8",
  });
  process.stdout.write(qa.stdout || "");
  process.stderr.write(qa.stderr || "");

  const hasUpstreamFindings = /\[UPSTREAM GLB ASSET FINDINGS\]/.test(qa.stdout || "");
  if (qa.status !== 0 || (strict && hasUpstreamFindings)) {
    console.error(`[SYNC-3D] QA Gate blocked${strict && hasUpstreamFindings ? " (--strict: upstream GLB findings > 0)" : ""}.`);
    return false;
  }
  console.log("[SYNC-3D] Pipeline complete ✅ (Refresh http://127.0.0.1:7879 to preview updated 3D assets)");
  return true;
}

const ok = runSyncAndQa();
if (!doWatch) {
  process.exit(ok ? 0 : 1);
}

console.log(`[SYNC-3D] Watching ${SRC_DIR}\\catalog.json for new Cine3D exports...`);
let timer = null;
fs.watch(SRC_DIR, { recursive: false }, (_, filename) => {
  if (filename === "catalog.json") {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      console.log("\n[SYNC-3D] Detected new Cine3D catalog.json — auto-syncing & running QA...");
      runSyncAndQa();
    }, 600);
  }
});
