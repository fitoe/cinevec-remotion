"""
VectorFilm Studio Industry-Standard 4-Department Workflow (`run_workflow` entry script)

Matches Pixar/Anime Studio & Anthropic/MovieAgent best practices (5-6 agents per Act,
scaled dynamically by distinct Locations/Sets — NEVER by individual shots or props):
  Dept 1: Writers' Room (1 Agent) — Canon-faithful L1-L3 scripts
  Dept 2: Director (1 Agent) — L4 Montage Plan, declarative `cast`/`actors[]`, audio_tracks, atmosphere
  Dept 3: Location Art Dept (2-3 Parallel Agents by distinct Stage/Set) — Layered pure-SVG stages + ECU props ONLY
  Deterministic Engine (0 Agents): `cinevec-studio assemble` auto-inlines high-craft actors, snappy cameras, audio/lip-sync, subtitles, 60fps pre-mounted layers + PNG capture
  Dept 4: Independent Critic QA (1 Agent) — Visual audit of rendered stills (re-runs only failing stage if needed)
"""
import os
import json

SLUG = args.get("slug", "auto-film")
TITLE = args.get("title", SLUG)
SOURCE_TEXT = args.get("source_text", "")
SOURCE_PATH = args.get("source_path", "")
PROD_DIR = args.get("prod_dir") or os.path.join(r"X:\films", SLUG)
for sub in ["03-scenes", "stages", "shots", "stills", "previews"]:
    os.makedirs(os.path.join(PROD_DIR, sub), exist_ok=True)

source_ref = f"Read source file: {SOURCE_PATH}" if SOURCE_PATH else f"Source story:\n{SOURCE_TEXT}"

async def run_studio_act(scope):
    # Dept 1: Writers' Room (1 Agent)
    phase("1 · 编剧部门（忠实原著 L1–L3）")
    scenes = await agent(
        f"""You are the Writers' Room Lead for "{TITLE}".
{source_ref}
STRICT CANON FIDELITY: Stay 100% faithful to the original story. ZERO invented subplots, ZERO extra characters, ZERO filler.
Write `{PROD_DIR}\\01-story-bible.md`, `{PROD_DIR}\\02-beat-sheet.md`, and 3 scene JSONs in `{PROD_DIR}\\03-scenes\\` (each >=4 beats with conflict, turn, >=1 B-Roll beat, >=1 close-up reaction beat).
Verify with `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"`.
Return scene IDs via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Dept 1 · Writers Room",
    )
    log("Scenes:", scenes)

    # Dept 2: Director (1 Agent)
    phase("2 · 导演部门（L4 蒙太奇 + 声明式角色与音画）")
    plan_path = os.path.join(PROD_DIR, "04-director-plan.json")
    stages = await agent(
        f"""You are the Film Director for "{TITLE}".
Read `{PROD_DIR}\\01-story-bible.md`, `{PROD_DIR}\\02-beat-sheet.md`, and `{PROD_DIR}\\03-scenes\\*.json`.
Write `{plan_path}` with:
- `canvas`: {{ "width": 1280, "height": 720, "full_bleed": true, "corner_badges": false, "subtitle_style": "borderless_shadow" }}
- `cast`: declarative `@cinevec/engine` multi-genre specs (headKind, accessory, outfit, hairColor, hairHi, irisColor, lipColor, colors). NEVER draw characters in SVG!
- `audio_tracks`: existing or synthesized BGM (with duck_to), SFX, and voices[] (with src, start, duration, speaker_cast_id, line).
- `shots`: 18-24 mature-paced montage shots (total 70-110s, avg shot duration >= 3.4s, each shot 2.2s-7.0s — NEVER a rushed 35s trailer; >=20% and <=38% EWS/BROLL with no consecutive B-Roll, >=30% ECU/CU/MCU/OTS, varied mature cams, zero consecutive duplicate size+cam), referencing shared `stage_id` (2-4 distinct stages) and declarative `actors[]` (mandatory on all non-B-Roll shots, human characters ONLY — props like magic mirror belong in stage/shot SVGs!) + `atmosphere`.
Verify ALL gates pass via `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"`.
Return the list of distinct `stage_id`s (2-4 items max) via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Dept 2 · Director",
    )
    # Cap distinct parallel artists to at most 3 location groups
    unique_stages = list(dict.fromkeys(stages))[:3]
    log("Distinct stages for Art Dept:", unique_stages)

    # Dept 3: Location Art Dept (2-3 Parallel Artists — 1 per Stage/Set!)
    phase("3 · 场景美术部门（按场景并行精绘背景与特写道具）")
    async def paint_stage(stage_id):
        return await agent(
            f"""You are a Location Background Artist for "{TITLE}".
Read `{PROD_DIR}\\01-story-bible.md` and `{plan_path}`.
Paint the high-craft 1280x720 pure-SVG layered background for stage `{stage_id}` to `{PROD_DIR}\\stages\\{stage_id}.svg` (plus any ECU prop shots belonging to `{stage_id}` to `{PROD_DIR}\\shots\\<shot_id>.svg`).
- DO NOT draw human characters (the engine renders all actors deterministically from `cast` + `actors[]`!).
- Use rich `<path>` geometry and soft `<radialGradient>`/`<linearGradient>` lighting (ZERO hard solid glow circles, ZERO corner HUD).
Return saved file paths via `finish`.""",
            schema={"type": "array", "items": {"type": "string"}},
            role=f"Dept 3 · Stage Artist ({stage_id})",
        )
    art_outputs = await parallel(unique_stages, paint_stage)
    log("Stages painted:", art_outputs)

    # MANDATORY ASSET REVIEW PAUSE GATE: build review gallery & pause for Director sign-off unless `approved_assets=True`!
    if not args.get("approved_assets", False):
        phase("3.5 · 素材审核暂停点（等待导演确认人物与场景）")
        review_html = await agent(
            f"""Build the Asset Review Gallery for "{TITLE}" by running:
`node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs asset-review "{PROD_DIR}"`
Return the generated `asset_review.html` path via `finish`.""",
            schema={"type": "string"},
            role="Asset Review Builder",
        )
        return {"status": "WAITING_FOR_ASSET_APPROVAL", "review_html": review_html, "prod_dir": PROD_DIR}

    # Dept 4: Built-in DirectorShell Entry & Critic QA (only runs AFTER Director approves assets!)
    phase("4 · 引擎自带 DirectorShell 总装 + 独立审片（Critic QA）")
    qa = await agent(
        f"""You are the Independent Critic & Finishing QA Engineer.
1. Generate standard `<DirectorShell>` entry (ZERO custom control bars!):
   `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs director-entry "{PROD_DIR}"`
2. Verify all gates pass via `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"`.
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
        role="Dept 4 · DirectorShell & Critic QA",
    )
    log("Total workflow tokens:", tokens_used(scope)["total_tokens"])
    return qa

result = await with_budget(run_studio_act, max_agents=7, max_seconds=900)
print(json.dumps(result, ensure_ascii=False, indent=2))
