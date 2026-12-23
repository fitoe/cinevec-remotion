#!/usr/bin/env node
/**
 * CineVec AI Director Pipeline (`scripts/ai-director-pipeline.mjs`)
 *
 * 完整吸收 Huobao Drama 的三段式编剧/资产/分镜方法论，剥离其生图/视频 API 与音色强耦合，
 * 直接调用 DeepSeek（或任意 OpenAI 兼容文本大模型）生成纯矢量确定性 IR (`cinevec.director-ir/v1`)：
 *
 *   Stage 1: script_rewriter     -> 标准分场剧本（## S01 | 内景 · 地点 | 时间）
 *   Stage 2: extractor           -> 角色多造型卡 (stylings[]) + 场景去重 + 道具三问过滤 (0–3 个)
 *   Stage 3: storyboard_breaker  -> 段落 (8–15s, 单场景) × 子镜头 (2–6s 蒙太奇硬切) + 台词时长下限校验
 *
 * Usage:
 *   node scripts/ai-director-pipeline.mjs --in story.txt --out src/huobao_ep01/director-ir.json --title "剧名"
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const getArg = (flag, def = null) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const inPath = getArg("--in");
const outPath = path.resolve(getArg("--out", "src/huobao_ep01/director-ir.json"));
const title = getArg("--title", "重生之回到40年前做医美");
const episodeTitle = getArg("--ep-title", "第一集｜序幕、1987年与1994年");
const episodeNumber = Number(getArg("--ep", "1"));
const model = getArg("--model", process.env.CINEVEC_LLM_MODEL || "deepseek-flash");

if (!inPath) {
  console.error("Usage: node scripts/ai-director-pipeline.mjs --in <story.txt> --out <director-ir.json>");
  process.exit(1);
}

function resolveApiConfig() {
  let baseUrl = process.env.CINEVEC_LLM_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.deepseek.com/v1";
  let apiKey = process.env.CINEVEC_LLM_API_KEY || process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY || "";
  if (!apiKey) {
    // 兼容：若本地曾配置过 huobao-drama，自动读取其中已保存的文本模型 Key（不依赖火宝服务运行）
    const huobaoDb = path.resolve("C:/Users/imjzq/Projects/huobao-vector-studio/huobao-drama/data/huobao.sqlite3");
    const sqliteMod = path.resolve("C:/Users/imjzq/Projects/huobao-vector-studio/huobao-drama/backend/node_modules/better-sqlite3");
    if (fs.existsSync(huobaoDb) && fs.existsSync(sqliteMod)) {
      const Database = require(sqliteMod);
      const db = new Database(huobaoDb, { readonly: true });
      const row = db.prepare("SELECT base_url, api_key FROM ai_service_configs WHERE service_type='text' AND is_active=1 LIMIT 1").get();
      db.close();
      if (row?.api_key) {
        apiKey = row.api_key;
        if (row.base_url) baseUrl = row.base_url;
      }
    }
  }
  if (!apiKey) {
    throw new Error("未找到 API Key，请设置环境变量 DEEPSEEK_API_KEY 或 CINEVEC_LLM_API_KEY");
  }
  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}

const { baseUrl, apiKey } = resolveApiConfig();

async function callLLM(systemPrompt, userPrompt, expectJson = false) {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: expectJson ? 0.2 : 0.4,
      ...(expectJson ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`LLM HTTP ${res.status}: ${(await res.text()).slice(0, 400)}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || "";
  if (!expectJson) return content.trim();

  const cleaned = content
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  const jsonSlice = firstBrace >= 0 && lastBrace > firstBrace ? cleaned.slice(firstBrace, lastBrace + 1) : cleaned;
  return JSON.parse(jsonSlice);
}

const AVAILABLE_SKINS = [
  "akun_2009", "akun_2026", "akun_1987", "akun_1994",
  "finance_2009", "auntie_1987", "girl_1987", "bystander_1987", "bystander2_1987",
  "barber_1987", "doctor_1987", "father_1994", "mother_1994", "investor_1994",
];
const AVAILABLE_STAGES = [
  "clinic_2009_night", "office_2026_night", "street_1987_morning",
  "barbershop_1987", "hospital_1987", "street_1994",
  "dinner_1994", "teahouse_1994", "park_1994",
];
const AVAILABLE_ECUS = [
  "none", "landline_refunds", "mirror_graying", "pocket_watch",
  "pocket_watch_years", "wechat_phone", "broken_pencil",
  "policy_docs", "father_note_rice",
];

const rawStory = fs.readFileSync(path.resolve(inPath), "utf8").trim();

// ==================== STAGE 1: script_rewriter ====================
console.log(`[Stage 1/3] script_rewriter (${model})...`);
const t1 = performance.now();
const screenplay = await callLLM(
  `你是专业短剧编剧（遵循标准分场剧本规范）：
1. 保留所有核心情节、年代反差和关键对白，对话驱动、减少冗长旁白。
2. 禁止写任何景别、角度或运镜词。
3. 严格使用格式：
## S01 | 内景 · 地点 | 具体时间段
动作描写自然段。
角色名：（情绪/动作）台词内容`,
  `请将以下短文改写为标准分场剧本（场景编号 S01 递增）：\n\n${rawStory}`,
  false
);
console.log(`  ✓ 完成 (${((performance.now() - t1) / 1000).toFixed(1)}s, ${screenplay.length} 字)`);

// ==================== STAGE 2: extractor ====================
console.log(`[Stage 2/3] extractor (多造型卡 + 道具三问过滤)...`);
const t2 = performance.now();
const extracted = await callLLM(
  `你是专业制片资产统筹，从分场剧本中提取结构化资产并输出纯 JSON（严禁输出额外文字）：
1. characters: 每个角色包含 { id, name, role("protagonist"|"supporting"|"extra"), defaultSkinKey, appearance, stylings: [{ id, name, skinKey }] }。
   - 同一角色跨越不同年代/明显换装时，用 stylings[] 列出造型卡（例如阿焜在 2009/2026/1987/1994 各一套造型卡）。
   - skinKey 必须严格从以下可用皮肤库选择：${JSON.stringify(AVAILABLE_SKINS)}
2. scenes: 按「地点+时间段」去重，包含 { id, location, time, stageKey, lut("kodak2383"|"noir_gothic"|"retro_1987"|"nolan_steel"|"neutral"), lighting }。
   - stageKey 必须严格从以下可用舞台库选择：${JSON.stringify(AVAILABLE_STAGES)}
3. props: 严格执行【道具判定三问】（删掉剧情仍成立不提、日常物品不提、场景陈设不提），全集最多 3 个核心道具！
   - 每个道具 { id, name, ecuKey, description }，ecuKey 必须从 ${JSON.stringify(AVAILABLE_ECUS)} 选择。`,
  `请从以下分场剧本提取资产 JSON（根字段：characters, scenes, props）：\n\n${screenplay}`,
  true
);
console.log(
  `  ✓ 完成 (${((performance.now() - t2) / 1000).toFixed(1)}s) -> ${extracted.characters?.length || 0} 角色, ${extracted.scenes?.length || 0} 场景, ${extracted.props?.length || 0} 核心道具`
);

// ==================== STAGE 3: storyboard_breaker (按场景分批拆解 — 无限镜数、零超时!) ====================
console.log(`[Stage 3/3] storyboard_breaker (按场景分批并发拆解，确定性纯矢量分镜 IR)...`);
const t3 = performance.now();

// 按标准分场标题 `## S01 | ...` 拆分，避免单次巨型 JSON 超时，同时完全不限制总段落/子镜头数
const sceneBlocks = screenplay
  .split(/(?=^##\s*S\d+)/m)
  .map((b) => b.trim())
  .filter((b) => /^##\s*S\d+/.test(b));
const effectiveBlocks = sceneBlocks.length ? sceneBlocks : [screenplay];
console.log(`  → 共识别 ${effectiveBlocks.length} 个场次，逐场生成（并发 3）...`);

const STAGE3_SYSTEM = `你是电影分镜导演，将**单个场次**的剧本拆分为可直接被纯矢量引擎执行的 JSON 分镜表（根字段：segments）：
规则（必须严格遵守）：
1. 每个 segment = 1 个分镜段落（8–15 秒），只绑定 1 个 sceneId，内部拆成 2–4 个 subShots（每子镜 2.5–5.5 秒），用景别/对象/特写硬切形成真正蒙太奇节奏！
2. 台词时长下限：每个有台词的 subShot，durationSec >= 台词字数 / 4.5 + 1.0。
3. 每个 subShot 必须包含：
   - id (如 "S01-1")
   - durationSec (数字 2.5..6)
   - framing: "WS" | "FS" | "MS" | "MCU" | "CU" | "ECU"
   - camera: { move: "static"|"push_in"|"pull_out"|"pan_left"|"pan_right"|"track", handheld: 0.1..0.3 }
   - ecuProp: 必须是 ${JSON.stringify(AVAILABLE_ECUS)} 之一；物品/镜子/怀表/字条/手机微距特写时设对应值（actors 可为空），否则设 "none"
   - actors: 数组 [{ characterId, stylingId(可选), x(280..1000，单人居中640，双人420与860，三人350/660/960), facing(1向右|-1向左), fullAction("idle"|"walk"|"talk"), halfPose("idle"|"talk"|"three_fingers"|"awkward_freeze"|"phone_hold"), speaking(boolean) }]
   - visualBeat: 简短画面动作说明（10–25字）
   - dialogue: null 或 { speaker, text, emotion }
   - transitionOut: "cut" | "fade" | "flash_white" | "warp_blue"
4. characterId 与 sceneId 必须严格引用已提取的 ID，禁止编造新 ID！
5. **空镜（Establishing / 留白呼吸镜）按叙事需要自然插入，不设固定配额或百分比**：
   - 时空/年代切换、新地点首次登场、情绪转折/沉默留白（被拒、独处）、时间流逝时，主动插入无人物纯空镜（actors: [], ecuProp: "none", dialogue: null, durationSec: 2.5..4.5, WS 静态或微幅平移）；
   - 紧凑对话、冲突争执等快节奏段落不要硬塞空镜。`;

const extractedStr = JSON.stringify(extracted, null, 2);
const sceneResults = new Array(effectiveBlocks.length);
const CONCURRENCY = 3;
for (let base = 0; base < effectiveBlocks.length; base += CONCURRENCY) {
  const slice = effectiveBlocks.slice(base, base + CONCURRENCY);
  await Promise.all(
    slice.map(async (block, offset) => {
      const idx = base + offset;
      const header = block.split("\n")[0].slice(0, 40);
      const ts = performance.now();
      const res = await callLLM(
        STAGE3_SYSTEM,
        `已提取资产：\n${extractedStr}\n\n请只拆解下面这一个场次（${idx + 1}/${effectiveBlocks.length}）：\n${block}`,
        true
      );
      sceneResults[idx] = Array.isArray(res?.segments) ? res.segments : [];
      console.log(`  ✓ [${idx + 1}/${effectiveBlocks.length}] ${header} -> ${sceneResults[idx].length} 段 (${((performance.now() - ts) / 1000).toFixed(1)}s)`);
    })
  );
}
const allSegments = sceneResults.flat().map((seg, i) => ({ ...seg, segmentNumber: i + 1 }));
const broken = { segments: allSegments };
console.log(`  ✓ Stage 3 全部完成 (${((performance.now() - t3) / 1000).toFixed(1)}s) -> ${broken.segments.length} 段落`);

// ==================== 硬门禁校验 + 台词时长下限自动修正 ====================
const ir = {
  schema: "cinevec.director-ir/v1",
  title,
  episodeNumber,
  episodeTitle,
  fps: 24,
  width: 1280,
  height: 720,
  screenplay,
  characters: extracted.characters || [],
  scenes: extracted.scenes || [],
  props: (extracted.props || []).slice(0, 3),
  segments: (broken.segments || []).map((seg, i) => ({
    segmentNumber: seg.segmentNumber ?? i + 1,
    title: seg.title || `段落 ${i + 1}`,
    beatType: seg.beatType || "narrative",
    sceneId: seg.sceneId,
    atmosphere: seg.atmosphere || "",
    bgmMood: seg.bgmMood || "",
    sfx: seg.sfx || "",
    subShots: (seg.subShots || []).map((sub, j) => {
      const text = sub.dialogue?.text || "";
      const chars = text.replace(/[，。！？、：“”「」\s]/g, "").length;
      const minDur = chars > 0 ? Math.max(2.6, chars / 4.5 + 1.0) : 2.4;
      const dur = Math.max(minDur, Number(sub.durationSec) || 3.2);
      return {
        id: sub.id || `S${String(i + 1).padStart(2, "0")}-${j + 1}`,
        durationSec: Number(dur.toFixed(1)),
        framing: sub.framing || "MS",
        camera: {
          move: sub.camera?.move || "push_in",
          handheld: Number(sub.camera?.handheld ?? 0.15),
        },
        ecuProp: AVAILABLE_ECUS.includes(sub.ecuProp) ? sub.ecuProp : "none",
        actors: Array.isArray(sub.actors) ? sub.actors : [],
        visualBeat: sub.visualBeat || "",
        dialogue: sub.dialogue?.text ? sub.dialogue : null,
        transitionOut: sub.transitionOut || "cut",
      };
    }),
  })),
};

const totalSubShots = ir.segments.reduce((a, s) => a + s.subShots.length, 0);
const totalSec = ir.segments.reduce((a, s) => a + s.subShots.reduce((b, x) => b + x.durationSec, 0), 0);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(ir, null, 2), "utf8");
console.log(`\n🎉 已生成纯矢量确定性 Director IR: ${outPath}`);
console.log(`   ${ir.segments.length} 段落 / ${totalSubShots} 个蒙太奇子镜头 / 总时长 ${totalSec.toFixed(1)}s`);
