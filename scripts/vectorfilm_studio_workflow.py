"""
VectorFilm Studio Industry-Standard 4-Department / 4-Tier Workflow (`run_workflow` entry script)

Scientific Model Tiering (All-Medium Antigravity Defaults + Platform-Agnostic Tiers):
  Tier 1 · Creative Ceiling (`pro` / Antigravity `Gemini Carbon (Medium)`):
    - Dept 1: Writers' Room (1 Agent) — Canon-faithful L1-L3 scripts
    - Dept 2: Executive Director (1 Agent) — Semantic `story-ir.json` + Tier 0 `cinevec-studio compile`
  Tier 2 · Visual Craft & Audit (`flash` / Antigravity `Gemini Neon (Medium)`):
    - Dept 3: Location Art Dept (2-3 Parallel Agents by distinct `stage_id`) — Pure-SVG stages & ECU props ONLY
    - Dept 4: Independent Critic QA (1 Agent) — Visual audit & DirectorShell check
  Tier 3 · Fast Detail & Glue (`flash_lite` / Antigravity `Gemini Helium (Medium)`):
    - Asset Review Builder / CLI glue / targeted micro-fixes
  Tier 0 · Deterministic Compiler (0 LLM):
    - `cinevec-studio compile` (`StoryIR -> 04-director-plan.json`), high-craft actor SVG rig, `<DirectorShell>`
"""
import os
import json
import subprocess

SLUG = args.get("slug", "auto-film")
TITLE = args.get("title", SLUG)
SOURCE_TEXT = args.get("source_text", "")
SOURCE_PATH = args.get("source_path", "")
SERIES_DIR = args.get("series_dir", "")
EPISODE_ID = args.get("episode_id", "")
SCENE_ID = args.get("scene_id", "")  # Optional Single-Scene Vertical Slice Mode (e.g. "sc01")
SCENE_FLAG = f' --scene "{SCENE_ID}"' if SCENE_ID else ""
PROD_DIR = args.get("prod_dir") or (
    os.path.join(SERIES_DIR, "episodes", EPISODE_ID) if (SERIES_DIR and EPISODE_ID) else os.path.join(r"X:\films", SLUG)
)
STUDIO_CLI = r"c:\Users\imjzq\Projects\cinevec-engine\bin\cinevec-studio.mjs"

# Configurable workflow model tiers (defaults map cleanly to Carbon Medium / Neon Medium / Helium Medium)
TIER1_MODEL = args.get("tier1_model", "pro")        # Writers' Room + Executive Director
TIER2_MODEL = args.get("tier2_model", "flash")      # Stage Artists + Critic QA
TIER3_MODEL = args.get("tier3_model", "flash_lite") # Asset Review Builder + CLI Glue

for sub in ["03-scenes", "stages", "shots", "stills", "previews"]:
    os.makedirs(os.path.join(PROD_DIR, sub), exist_ok=True)

source_ref = f"Read source file: {SOURCE_PATH}" if SOURCE_PATH else f"Source story:\n{SOURCE_TEXT}"

async def run_studio_act(scope):
    # Dept 1: Writers' Room (Tier 1 · Carbon Medium / pro)
    scope_desc = f"ONLY Scene `{SCENE_ID}` (Single-Scene Vertical Slice: lightweight 1-page `01-story-bible.md` + `03-scenes\\{SCENE_ID}.json` with >=5 beats; DO NOT write later scenes yet!)" if SCENE_ID else "Write `01-story-bible.md`, `02-beat-sheet.md`, and 3 scene JSONs in `03-scenes\\` (each >=4 beats with conflict, turn, >=1 B-Roll beat, >=1 close-up reaction beat)."
    phase(f"1 · 编剧部门 [Tier 1 Carbon Medium]（忠实原著 {'单场 ' + SCENE_ID if SCENE_ID else 'L1–L3'}）")
    scenes = await agent(
        f"""You are the Writers' Room Lead for "{TITLE}".
{source_ref}
STRICT CANON FIDELITY: Stay 100% faithful to the original story. ZERO invented subplots, ZERO extra characters, ZERO filler.
In `{PROD_DIR}`: {scope_desc}
Verify with `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"`.
Return scene IDs via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Dept 1 · Writers Room [Tier 1]",
        model=TIER1_MODEL,
    )
    log("Scenes:", scenes)

    # Dept 2: Executive Director (Tier 1 · Carbon Medium / pro) -> StoryIR -> Tier 0 Deterministic Compiler
    phase(f"2 · 总导演部门 [Tier 1 Carbon Medium] -> Tier 0 确定性编译{' (' + SCENE_ID + ')' if SCENE_ID else ''}")
    ir_path = os.path.join(PROD_DIR, "story-ir.json")
    plan_path = os.path.join(PROD_DIR, "04-director-plan.json")
    stages = await agent(
        f"""You are the Executive Director for "{TITLE}".
Read `{PROD_DIR}\\01-story-bible.md` and `{PROD_DIR}\\03-scenes\\{SCENE_ID + '.json' if SCENE_ID else '*.json'}`.
1. Write compact semantic `{ir_path}` (`schema: "cinevec.story-ir/v1"`) containing ONLY:
   - `title`, `cast` (human characters ONLY using valid headKind/outfit/colors — NEVER put props like mirrors/weapons in cast!),
   - `stages` ({'ONLY the stage used in ' + SCENE_ID if SCENE_ID else '2-4 distinct `stage_id`s'} with `preset` and `atmosphere`),
   - `audio` (`bgm`),
   - `scenes[]` ({'ONLY `' + SCENE_ID + '`' if SCENE_ID else 'all scenes in this act'} with `id`, `stage_id`, `atmosphere`, `establishing_line`, `beats[]`).
   DO NOT invent pixel x/y coordinates, timestamps, or raw SVGs — the Tier 0 compiler computes all blocking, pacing, and camera moves deterministically!
2. Sync Audio-First voice timings & compile `{ir_path}` into `{plan_path}` using Tier 0 compiler:
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs audio "{PROD_DIR}"{SCENE_FLAG}`
   (If no TTS is needed yet, run `compile "{ir_path}"{SCENE_FLAG} --out "{plan_path}"` directly.)
3. Verify ALL gates + continuity pass:
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"`
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs audit "{PROD_DIR}"`
Return the list of distinct `stage_id`s ({'1 item for ' + SCENE_ID if SCENE_ID else '2-4 items max'}) via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Dept 2 · Executive Director [Tier 1]",
        model=TIER1_MODEL,
    )
    unique_stages = list(dict.fromkeys(stages))[:3]

    # Series Asset Flywheel Sync (0 LLM): reuse locked cast & shared stages, paint ONLY delta stages!
    if SERIES_DIR and EPISODE_ID:
        sync_proc = subprocess.run(
            ["node", STUDIO_CLI, "series-sync", SERIES_DIR, "--ep", EPISODE_ID],
            capture_output=True, text=True, check=False
        )
        if sync_proc.returncode == 0 and sync_proc.stdout.strip():
            try:
                sync_info = json.loads(sync_proc.stdout)
                unique_stages = sync_info.get("deltaStages", unique_stages)[:3]
                log("Series Flywheel sync:", sync_info)
            except Exception:
                pass
    log("Delta stages for Art Dept:", unique_stages)

    # Dept 3: Location Art Dept (Tier 2 · Neon Medium / flash — ONLY paints delta stages!)
    phase("3 · 场景美术部门 [Tier 2 Neon Medium]（仅并行精绘新增 Delta 场景）")
    async def paint_stage(stage_id):
        return await agent(
            f"""You are a Location Background Artist for "{TITLE}".
Read `{PROD_DIR}\\01-story-bible.md` and `{plan_path}`.
Paint the high-craft 1280x720 pure-SVG layered background for stage `{stage_id}` to `{PROD_DIR}\\stages\\{stage_id}.svg` (plus any ECU prop shots belonging to `{stage_id}` to `{PROD_DIR}\\shots\\<shot_id>.svg`).
- DO NOT draw human characters (the engine renders all actors deterministically from `cast` + `actors[]`!).
- Use rich `<path>` geometry and soft `<radialGradient>`/`<linearGradient>` lighting (ZERO hard solid glow circles, ZERO corner HUD).
Return saved file paths via `finish`.""",
            schema={"type": "array", "items": {"type": "string"}},
            role=f"Dept 3 · Stage Artist ({stage_id}) [Tier 2]",
            model=TIER2_MODEL,
        )
    art_outputs = await parallel(unique_stages, paint_stage) if unique_stages else []
    log("Stages painted:", art_outputs)

    # MANDATORY ASSET REVIEW PAUSE GATE (Tier 3 · Helium Medium / flash_lite)
    approval_fp = os.path.join(PROD_DIR, "ASSET_APPROVAL.json")
    file_approved = False
    if os.path.exists(approval_fp):
        try:
            file_approved = json.load(open(approval_fp, encoding="utf-8")).get("status") == "APPROVED"
        except Exception:
            file_approved = False
    if not (args.get("approved_assets", False) or file_approved):
        phase("3.5 · 素材审核暂停点 [Tier 3 Helium Medium]（等待导演确认人物与场景）")
        review_html = await agent(
            f"""Build the Interactive Asset Review Gallery for "{TITLE}" by running:
`node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs asset-review "{PROD_DIR}"`
Return the generated `asset_review.html` path via `finish`.""",
            schema={"type": "string"},
            role="Asset Review Builder [Tier 3]",
            model=TIER3_MODEL,
        )
        return {"status": "WAITING_FOR_ASSET_APPROVAL", "review_html": review_html, "prod_dir": PROD_DIR}

    # Auto-promote approved episode assets into Series Shared Library & refresh dashboard
    if SERIES_DIR and EPISODE_ID:
        subprocess.run(["node", STUDIO_CLI, "series-promote", SERIES_DIR, "--ep", EPISODE_ID, "--force"], check=False)
        subprocess.run(["node", STUDIO_CLI, "series-dashboard", SERIES_DIR], check=False)

    # Dept 4: Built-in DirectorShell Entry, Contact Sheet & Critic QA (Tier 2 · Neon Medium / flash)
    phase("4 · 引擎自带 DirectorShell 总装 + 分镜审片板 + 独立审片 [Tier 2 Neon Medium]")
    qa = await agent(
        f"""You are the Independent Critic & Finishing QA Engineer.
1. Generate standard `<DirectorShell>` entry (ZERO custom control bars!):
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs director-entry "{PROD_DIR}"`
2. Build 1-page Visual Contact Sheet & run full continuity + hard gates:
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs contact-sheet "{PROD_DIR}"`
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs audit "{PROD_DIR}"`
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"`
Do NOT render MP4. Return {{ entry, passed, summary, issues }} via `finish`.""",
        schema={
            "type": "object",
            "properties": {
                "entry": {"type": "string"},
                "passed": {"type": "boolean"},
                "summary": {"type": "string"},
                "issues": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["entry", "passed", "summary", "issues"],
        },
        role="Dept 4 · DirectorShell & Critic QA [Tier 2]",
        model=TIER2_MODEL,
    )
    log("Total workflow tokens:", tokens_used(scope)["total_tokens"])
    return qa

result = await with_budget(run_studio_act, max_agents=7, max_seconds=900)
print(json.dumps(result, ensure_ascii=False, indent=2))
