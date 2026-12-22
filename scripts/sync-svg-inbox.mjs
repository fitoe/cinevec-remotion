#!/usr/bin/env node
/**
 * 0-Token Local SVG Batch Cleaner, Storybook Palette Remapper & Auto-Registry
 * (`scripts/sync-svg-inbox.mjs`)
 *
 * Drop ANY free CC0/MIT SVGs (from SVG Repo / OpenClipart / Wikimedia / Figma / Recraft)
 * into `inbox-svg/` and run `npm run sync:assets`.
 * Zero LLM tokens! Automatically:
 *   1. Remaps arbitrary colors onto our locked Warm Storybook Palette (`--palette storybook`)
 *   2. Compiles native `VectorSymbol` JSON via Rust `vectorfilm-cli.exe import-svg`
 *   3. Emits clean React TSX components in `src/svg/imported/` + auto-generated `index.ts`
 *      so Remotion `AssetBibleV2` displays them immediately on hot-reload!
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INBOX_DIR = path.join(ROOT, "inbox-svg");
const TSX_DIR = path.join(ROOT, "src", "svg", "imported");
const SYM_DIR = path.join(ROOT, "assets", "symbols");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

const args = process.argv.slice(2);
const paletteMode = args.includes("--palette") ? args[args.indexOf("--palette") + 1] : "storybook";

// Locked Warm Storybook Palette (Song of the Sea / French Fairy-Tale Illustration)
const STORYBOOK_PALETTE = [
  "#2b2338", // warm espresso ink
  "#fffaf0", // warm cream white
  "#ffe6d5", // porcelain skin
  "#f7d263", // sunny butter yellow
  "#f0c365", // royal warm gold
  "#e63956", // ruby crimson
  "#ff8fa3", // soft blush rose
  "#3266b3", // royal storybook blue
  "#7eb6e6", // sky pastel blue
  "#3fa364", // fresh forest emerald
  "#77bd68", // sunlit meadow green
  "#c95b3c", // warm terracotta
  "#8c5832", // warm oak brown
  "#6c459c", // regal plum
  "#b89872", // warm parchment tan
];

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

const PALETTE_RGB = STORYBOOK_PALETTE.map((hex) => ({ hex, rgb: hexToRgb(hex) }));

function nearestStorybookHex(hex) {
  const [r, g, b] = hexToRgb(hex);
  let best = PALETTE_RGB[0].hex;
  let bestDist = Infinity;
  for (const p of PALETTE_RGB) {
    // Redmean perceptual color distance (0-token deterministic!)
    const rm = (r + p.rgb[0]) / 2;
    const dr = r - p.rgb[0], dg = g - p.rgb[1], db = b - p.rgb[2];
    const dist = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = p.hex;
    }
  }
  return best;
}

function remapSvgPalette(rawSvg) {
  if (paletteMode !== "storybook") return rawSvg;
  return rawSvg.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m) => nearestStorybookHex(m));
}

const toPascal = (s) =>
  s
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join("") || "ImportedSvg";

function sanitizeSvgToJsx(rawSvg) {
  const vbMatch = rawSvg.match(/viewBox="([^"]+)"/i);
  const wMatch = rawSvg.match(/\bwidth="([0-9.]+)/i);
  const hMatch = rawSvg.match(/\bheight="([0-9.]+)/i);
  const viewBox = vbMatch ? vbMatch[1] : `0 0 ${wMatch ? wMatch[1] : 512} ${hMatch ? hMatch[1] : 512}`;
  let inner = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
    .replace(/<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "")
    .trim();

  const attrMap = {
    "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "stroke-dasharray": "strokeDasharray",
    "stroke-dashoffset": "strokeDashoffset",
    "stroke-miterlimit": "strokeMiterlimit",
    "stroke-opacity": "strokeOpacity",
    "fill-opacity": "fillOpacity",
    "fill-rule": "fillRule",
    "clip-rule": "clipRule",
    "clip-path": "clipPath",
    "stop-color": "stopColor",
    "stop-opacity": "stopOpacity",
    "xlink:href": "href",
    "xml:space": "xmlSpace",
    "class=": "className=",
  };
  for (const [k, v] of Object.entries(attrMap)) {
    inner = inner.replaceAll(k, v);
  }
  // Strip inline style="..." strings that break React JSX if not objects
  inner = inner.replace(/\sstyle="[^"]*"/g, "");
  // Strip xmlns:xlink / sodipodi / inkscape namespaced attrs
  inner = inner.replace(/\s[a-zA-Z0-9_-]+:[a-zA-Z0-9_-]+="[^"]*"/g, "");
  return { viewBox, inner };
}

function main() {
  fs.mkdirSync(INBOX_DIR, { recursive: true });
  fs.mkdirSync(TSX_DIR, { recursive: true });
  fs.mkdirSync(SYM_DIR, { recursive: true });

  const svgFiles = fs.readdirSync(INBOX_DIR).filter((f) => f.toLowerCase().endsWith(".svg")).sort();
  const registry = [];

  for (const file of svgFiles) {
    const id = path.basename(file, ".svg").toLowerCase().replace(/[^a-z0-9_]+/g, "_");
    const compName = toPascal(id);
    const rawOriginal = fs.readFileSync(path.join(INBOX_DIR, file), "utf8");
    const remapped = remapSvgPalette(rawOriginal);

    // Save cleaned+remapped SVG & compile native VectorSymbol via Rust usvg
    const cleanSvgPath = path.join(SYM_DIR, `${id}.svg`);
    const symPath = path.join(SYM_DIR, `${id}.sym.json`);
    fs.writeFileSync(cleanSvgPath, remapped, "utf8");
    const imp = spawnSync(VF_CLI, ["import-svg", cleanSvgPath, "--id", `sym_${id}`, "--out", symPath], {
      encoding: "utf8",
      windowsHide: true,
    });
    const symOk = imp.status === 0;

    // Emit React TSX component
    const { viewBox, inner } = sanitizeSvgToJsx(remapped);
    const tsxPath = path.join(TSX_DIR, `${compName}.tsx`);
    fs.writeFileSync(
      tsxPath,
      `import React from "react";

export const ${compName}: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <svg viewBox="${viewBox}" width="100%" height="100%" opacity={opacity}>
    ${inner}
  </svg>
);
`,
      "utf8"
    );

    registry.push({ id, compName, label: id.replace(/_/g, " "), symOk });
    console.log(`[Sync-0Token] ${file} -> ${compName}.tsx (${paletteMode} palette) | VectorSymbol=${symOk ? "OK" : "SKIP"}`);
  }

  // Emit auto-registry index.ts so AssetBibleV2 renders all synced SVGs automatically!
  const imports = registry.map((r) => `import { ${r.compName} } from "./${r.compName}";`).join("\n");
  const entries = registry
    .map((r) => `  { id: "${r.id}", label: "${r.label}", Component: ${r.compName} },`)
    .join("\n");
  fs.writeFileSync(
    path.join(TSX_DIR, "index.ts"),
    `import React from "react";\n${imports}\n\nexport const IMPORTED_SVG_ASSETS: { id: string; label: string; Component: React.FC<{ opacity?: number }> }[] = [\n${entries}\n];\n`,
    "utf8"
  );
  console.log(`[Sync-0Token] Synced ${registry.length} SVG asset(s) with 0 LLM tokens -> src/svg/imported/index.ts`);
}

main();
