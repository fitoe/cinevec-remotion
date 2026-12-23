#!/usr/bin/env node
/**
 * CineVec Director IR Automated QA Gate (`scripts/director-ir-gate.mjs`)
 *
 * 将本轮人工审片踩过的所有结构性问题固化为可自动拦截的工程门禁：
 *   1. 资产引用完整性：所有 sceneId / characterId 必须存在
 *   2. 道具三问约束：核心 props 数量 <= 3
 *   3. 台词时长下限：每句有台词子镜 durationSec >= 字数 / 4.5 + 0.9s
 *   4. 重复特写拦截：相邻 4 个子镜头内禁止重复出现同一个 ecuProp（如两遍手机聊天）
 *   5. 运动学方向告警：若配置带 walking 角色，确保存在水平位移前提（x 合法区间）
 *   6. 叙事空镜报告：输出纯空镜 / 微距特写 / 对话镜分布（不强卡百分比）
 *
 * Usage:
 *   node scripts/director-ir-gate.mjs src/huobao_ep01/director-ir.json
 */
import fs from "node:fs";
import path from "node:path";

const target = process.argv[2] || "src/huobao_ep01/director-ir.json";
const ir = JSON.parse(fs.readFileSync(path.resolve(target), "utf8"));

const charIds = new Set((ir.characters || []).map((c) => c.id));
const sceneIds = new Set((ir.scenes || []).map((s) => s.id));

const errors = [];
const warnings = [];
let totalSub = 0;
let actorSub = 0;
let ecuSub = 0;
let emptySub = 0;
let audioBound = 0;
let dialogueCount = 0;

if ((ir.props || []).length > 3) {
  warnings.push(`props 数量为 ${ir.props.length}（建议 <= 3，遵循道具判定三问）`);
}

const recentEcus = [];
for (const seg of ir.segments || []) {
  if (!sceneIds.has(seg.sceneId)) {
    errors.push(`段落 ${seg.segmentNumber}: 未知 sceneId "${seg.sceneId}"`);
  }
  for (const sub of seg.subShots || []) {
    totalSub++;
    const ecu = sub.ecuProp && sub.ecuProp !== "none" ? sub.ecuProp : null;
    if (ecu) {
      ecuSub++;
      const dup = recentEcus.find((r) => r.ecu === ecu && totalSub - r.idx <= 4);
      if (dup) {
        warnings.push(`${sub.id}: 在 4 镜内重复使用微距特写 "${ecu}"（上次出现在 ${dup.id}）`);
      }
      recentEcus.push({ ecu, id: sub.id, idx: totalSub });
    } else if ((sub.actors || []).length > 0) {
      actorSub++;
    } else {
      emptySub++;
    }

    for (const act of sub.actors || []) {
      if (!charIds.has(act.characterId)) {
        errors.push(`${sub.id}: 未知 characterId "${act.characterId}"`);
      }
      if (typeof act.x !== "number" || act.x < 120 || act.x > 1160) {
        warnings.push(`${sub.id}: 角色 ${act.characterId} 的 x=${act.x} 超出安全画幅 [120..1160]`);
      }
    }

    if (sub.dialogue?.text) {
      dialogueCount++;
      if (sub.audioUrl) audioBound++;
      const chars = sub.dialogue.text.replace(/[，。！？、：“”「」\s]/g, "").length;
      const minDur = chars / 4.5 + 0.9;
      if (sub.durationSec + 0.05 < minDur) {
        warnings.push(
          `${sub.id}: 台词 ${chars} 字建议至少 ${minDur.toFixed(1)}s，当前仅 ${sub.durationSec}s`
        );
      }
    }
  }
}

console.log(`[DirectorIR-Gate] ${target}`);
console.log(
  `  分布: ${ir.segments.length} 段 / ${totalSub} 子镜 | 人物 ${actorSub} | 微距 ${ecuSub} | 纯空镜 ${emptySub}`
);
console.log(`  配音: ${audioBound}/${dialogueCount} 句已绑定 audioUrl`);
if (warnings.length) {
  console.log(`  ⚠️  告警 (${warnings.length}):`);
  warnings.forEach((w) => console.log(`     - ${w}`));
}
if (errors.length) {
  console.error(`  ❌ 错误 (${errors.length}):`);
  errors.forEach((e) => console.error(`     - ${e}`));
  process.exit(1);
}
console.log("  ✅ PASS (零结构错误)");
