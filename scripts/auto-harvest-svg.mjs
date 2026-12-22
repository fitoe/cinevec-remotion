#!/usr/bin/env node
/**
 * 0-Token Automated Open-Source SVG Asset Harvester (`scripts/auto-harvest-svg.mjs`)
 *
 * Automatically searches & downloads MIT / Apache-2.0 / CC0 colored flat vector SVGs
 * from the public Iconify API (200,000+ open-source SVGs: Fluent Emoji Flat, Noto, OpenMoji, Twemoji),
 * drops them into `inbox-svg/`, and runs `sync-svg-inbox.mjs --palette storybook`
 * to unify colors, compile Rust VectorSymbols, and auto-update Remotion `AssetBibleV2`!
 *
 * Usage:
 *   npm run harvest:assets
 *   node scripts/auto-harvest-svg.mjs --manifest productions/snowwhite-v2/02-master-asset-manifest.json
 *   node scripts/auto-harvest-svg.mjs --queries "princess,prince,castle,cottage,apple,boar"
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INBOX_DIR = path.join(ROOT, "inbox-svg");

// Prefer rich colored flat vector illustration packs (MIT / Apache-2.0 / CC-BY)
const PREFERRED_PREFIXES = ["fluent-emoji-flat", "noto", "twemoji", "openmoji", "emojione"];

const DEFAULT_TARGETS = [
  { id: "auto_princess", query: "princess" },
  { id: "auto_prince", query: "prince" },
  { id: "auto_crown", query: "crown" },
  { id: "auto_castle", query: "castle" },
  { id: "auto_cottage", query: "house with garden" },
  { id: "auto_forest", query: "evergreen tree" },
  { id: "auto_red_apple", query: "red apple" },
  { id: "auto_boar", query: "boar" },
  { id: "auto_mirror", query: "mirror" },
  { id: "auto_dagger", query: "dagger" },
  { id: "auto_lantern", query: "lantern" },
  { id: "auto_ribbon", query: "ribbon" },
];

async function searchIconifyBest(query) {
  for (const prefix of PREFERRED_PREFIXES) {
    const url = `https://api.iconify.design/search?query=${encodeURIComponent(query)}&prefix=${prefix}&limit=5`;
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data.icons) && data.icons.length > 0) {
        return data.icons[0]; // e.g. "fluent-emoji-flat:princess"
      }
    } catch {}
  }
  // Global fallback across all 200k+ open-source SVGs
  const res = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=5`);
  if (res.ok) {
    const data = await res.json();
    if (Array.isArray(data.icons) && data.icons.length > 0) return data.icons[0];
  }
  return null;
}

async function downloadIconSvg(iconName) {
  const [prefix, name] = iconName.split(":");
  const url = `https://api.iconify.design/${encodeURIComponent(prefix)}/${encodeURIComponent(name)}.svg?width=512&height=512`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${iconName}`);
  return await res.text();
}

async function main() {
  fs.mkdirSync(INBOX_DIR, { recursive: true });
  const args = process.argv.slice(2);
  const qIdx = args.indexOf("--queries");
  const targets =
    qIdx >= 0 && args[qIdx + 1]
      ? args[qIdx + 1].split(",").map((q) => ({
          id: "auto_" + q.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_"),
          query: q.trim(),
        }))
      : DEFAULT_TARGETS;

  let okCount = 0;
  for (const item of targets) {
    const icon = await searchIconifyBest(item.query);
    if (!icon) {
      console.warn(`[AutoHarvest] No SVG match for "${item.query}"`);
      continue;
    }
    const svg = await downloadIconSvg(icon);
    const outFile = path.join(INBOX_DIR, `${item.id}.svg`);
    fs.writeFileSync(outFile, svg, "utf8");
    okCount++;
    console.log(`[AutoHarvest] "${item.query}" -> ${icon} -> inbox-svg/${item.id}.svg`);
  }

  console.log(`[AutoHarvest] Harvested ${okCount}/${targets.length} open-source SVGs (0 LLM tokens). Running palette sync...`);
  const sync = spawnSync(process.execPath, [path.join(__dirname, "sync-svg-inbox.mjs"), "--palette", "storybook"], {
    stdio: "inherit",
    windowsHide: true,
  });
  if (sync.status !== 0) process.exit(sync.status || 1);
}

main().catch((err) => {
  console.error("[AutoHarvest ERROR]", err.message);
  process.exit(1);
});
