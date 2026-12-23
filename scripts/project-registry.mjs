/**
 * Pillar 3 · Unified Project Registry (`scripts/project-registry.mjs`)
 *
 * Single source of truth for Director Preview Server (7879) export routing.
 * Adding any new episode or film requires only ONE entry here.
 */
import path from "node:path";

export const PROJECT_REGISTRY = {
  HuobaoAiEp01: {
    slug: "huobao-ai-ep01",
    title: "重生之回到40年前做医美 · 火宝AI分镜 × 纯矢量",
    vfScript: "scripts/export-rebirth-v2-ep01-vf.mjs",
  },
  RebirthV2Ep01: {
    slug: "rebirth-v2-ep01",
    title: "重生之回到40年前做医美（V2）· 第一集完整版",
    vfScript: "scripts/export-rebirth-v2-ep01-vf.mjs",
  },
  GrimmFullEp01: {
    slug: "grimm-cinema-ep01",
    title: "白雪公主 · 乌木与琉璃",
    vfScript: "scripts/export-grimm-cinema-vf.mjs",
  },
  GrimmPrologue: {
    slug: "grimm-cinema-ep01",
    title: "白雪公主 · 序幕",
    vfScript: "scripts/export-grimm-cinema-vf.mjs",
  },
  GrimmChapter1: {
    slug: "grimm-cinema-ep01",
    title: "白雪公主 · 第一章",
    vfScript: "scripts/export-grimm-cinema-vf.mjs",
  },
};

export function resolveProjectEntry(epId, outRoot) {
  const entry = PROJECT_REGISTRY[epId] || PROJECT_REGISTRY.RebirthPilot;
  const dir = path.join(outRoot, entry.slug);
  return {
    ...entry,
    dir,
    sceneJson: path.join(dir, `${entry.slug}.json`),
    vfPath: path.join(dir, `${entry.slug}.vf`),
  };
}
