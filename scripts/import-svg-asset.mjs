#!/usr/bin/env node
/**
 * Gap 3 — External High-Precision SVG & Recraft V3 Vector Ingestion Pipeline
 *
 * Modes:
 *   1. Import local SVG (Figma / Illustrator / SVG Repo):
 *      node scripts/import-svg-asset.mjs --in prop.svg --id golden_crown
 *   2. Generate native SVG via Recraft V3 API (when RECRAFT_API_KEY is set):
 *      node scripts/import-svg-asset.mjs --recraft "gothic ornate magic mirror silhouette" --id magic_mirror_v3
 *
 * Outputs BOTH:
 *   - Clean React TSX component -> `src/svg/imported/<PascalName>.tsx`
 *   - Official native VectorSymbol JSON -> `assets/symbols/<id>.sym.json` (via `vectorfilm-cli.exe import-svg`)
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : null;
};

const toPascal = (s) =>
  s
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");

async function generateViaRecraft(prompt) {
  const apiKey = process.env.RECRAFT_API_KEY;
  if (!apiKey) {
    throw new Error("RECRAFT_API_KEY env var not set. Set RECRAFT_API_KEY or pass --in <file.svg>.");
  }
  const res = await fetch("https://external.api.recraft.ai/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      style: "vector_illustration",
      response_format: "url",
      size: "1024x1024",
    }),
  });
  if (!res.ok) throw new Error(`Recraft API HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const svgUrl = data?.data?.[0]?.url;
  if (!svgUrl) throw new Error("Recraft API returned no SVG URL");
  const svgRes = await fetch(svgUrl);
  return await svgRes.text();
}

function sanitizeSvgToJsx(rawSvg) {
  const vbMatch = rawSvg.match(/viewBox="([^"]+)"/i);
  const viewBox = vbMatch ? vbMatch[1] : "0 0 512 512";
  // Strip outer <svg ...> wrapper and XML declaration
  let inner = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "")
    .trim();
  // Convert common SVG kebab-case attributes to JSX camelCase
  const attrMap = {
    "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "stroke-dasharray": "strokeDasharray",
    "stroke-opacity": "strokeOpacity",
    "fill-opacity": "fillOpacity",
    "fill-rule": "fillRule",
    "clip-rule": "clipRule",
    "stop-color": "stopColor",
    "stop-opacity": "stopOpacity",
    "class=": "className=",
  };
  for (const [k, v] of Object.entries(attrMap)) {
    inner = inner.replaceAll(k, v);
  }
  return { viewBox, inner };
}

async function main() {
  const inFile = getArg("--in");
  const recraftPrompt = getArg("--recraft");
  const assetId = getArg("--id") || "imported_asset";
  if (!inFile && !recraftPrompt) {
    console.log("Usage: node scripts/import-svg-asset.mjs --in <file.svg> --id <asset_id>");
    console.log("   or: RECRAFT_API_KEY=... node scripts/import-svg-asset.mjs --recraft \"<prompt>\" --id <asset_id>");
    process.exit(0);
  }

  const rawSvg = recraftPrompt
    ? await generateViaRecraft(recraftPrompt)
    : fs.readFileSync(path.resolve(inFile), "utf8");

  const symDir = path.join(ROOT, "assets", "symbols");
  const tsxDir = path.join(ROOT, "src", "svg", "imported");
  fs.mkdirSync(symDir, { recursive: true });
  fs.mkdirSync(tsxDir, { recursive: true });

  const rawPath = path.join(symDir, `${assetId}.svg`);
  fs.writeFileSync(rawPath, rawSvg, "utf8");

  // 1. Compile to official VectorFilm VectorSymbol JSON via Rust `usvg` parser
  const symPath = path.join(symDir, `${assetId}.sym.json`);
  const imp = spawnSync(VF_CLI, ["import-svg", rawPath, "--id", `sym_${assetId}`, "--out", symPath], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (imp.status !== 0) {
    throw new Error(`vectorfilm-cli import-svg failed:\n${imp.stderr || imp.stdout}`);
  }

  // 2. Emit clean React TSX component for Remotion
  const compName = toPascal(assetId);
  const { viewBox, inner } = sanitizeSvgToJsx(rawSvg);
  const tsxPath = path.join(tsxDir, `${compName}.tsx`);
  const tsxCode = `import React from "react";

export const ${compName}: React.FC<{ x?: number; y?: number; scale?: number; opacity?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
  opacity = 1,
}) => (
  <svg viewBox="${viewBox}" width="100%" height="100%" opacity={opacity}>
    <g transform={\`translate(\${x}, \${y}) scale(\${scale})\`}>
      ${inner}
    </g>
  </svg>
);
`;
  fs.writeFileSync(tsxPath, tsxCode, "utf8");
  console.log(`[SVG-Ingest] Imported "${assetId}" ->`);
  console.log(`  React TSX    : ${tsxPath}`);
  console.log(`  VectorSymbol : ${symPath}`);
}

main().catch((err) => {
  console.error("[SVG-Ingest ERROR]", err.message);
  process.exit(1);
});
