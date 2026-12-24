"""
VectorFilm Studio Lean Auto-Production Workflow (`run_workflow` entry script)

Strict Lean Budget: <= 8 total fresh-context agents per Act/Episode (hard-capped via `with_budget(max_agents=10)`).
Zero quality drift: ALL characters use declarative JSON `cast` + `actors` rendered by
`c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs assemble` (`renderHighCraftActorSvg` + `evaluateSnappyCamera`).
"""
import os
import json

SLUG = args.get("slug", "auto-film")
TITLE = args.get("title", SLUG)
SOURCE_TEXT = args.get("source_text", "")
SOURCE_PATH = args.get("source_path", "")
PROD_DIR = args.get("prod_dir") or os.path.join(r"X:\films", SLUG)
os.makedirs(PROD_DIR, exist_ok=True)
os.makedirs(os.path.join(PROD_DIR, "03-scenes"), exist_ok=True)
os.makedirs(os.path.join(PROD_DIR, "shots"), exist_ok=True)
os.makedirs(os.path.join(PROD_DIR, "stills"), exist_ok=True)

source_ref = f"Read source file: {SOURCE_PATH}" if SOURCE_PATH else f"Source story:\n{SOURCE_TEXT}"

async def run_lean_act(scope):
    # ==========================================================================
    # AGENT 1: Showrunner & Canon-Faithful Writers' Room (L1 + L2 + L3)
    # ==========================================================================
    phase("1 · 编剧室（忠实原著 L1–L3）")
    scenes = await agent(
        f"""You are the Showrunner & Screenwriter for "{TITLE}".
{source_ref}
STRICT RULES:
- Stay 100% faithful to the original story. ZERO invented subplots, ZERO extra characters, ZERO melodramatic filler.
- Write `{PROD_DIR}\\01-story-bible.md`, `{PROD_DIR}\\02-beat-sheet.md`, and 3 scene JSONs in `{PROD_DIR}\\03-scenes\\` (each >=4 beats with conflict, turn, >=1 B-Roll beat, >=1 close-up reaction beat).
- Run `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"` to verify L3 gates pass.
Return the list of scene IDs via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Writers Room (L1-L3)",
    )
    log(f"Scenes locked: {scenes}")

    # ==========================================================================
    # AGENT 2: Director & Declarative Cast/Montage Plan (L4)
    # ==========================================================================
    phase("2 · 导演分镜与声明式角色配置（L4）")
    plan_path = os.path.join(PROD_DIR, "04-director-plan.json")
    shot_ids = await agent(
        f"""You are the Executive Director for "{TITLE}".
Read `{PROD_DIR}\\01-story-bible.md`, `{PROD_DIR}\\02-beat-sheet.md`, and `{PROD_DIR}\\03-scenes\\*.json`.
Write `{plan_path}` with:
- `canvas`: {{ "width": 1280, "height": 720, "full_bleed": true, "corner_badges": false, "subtitle_style": "borderless_shadow" }}
- `cast`: declarative `@cinevec/engine` FlatActorSpec configs (headKind, hairColor, hairHi, irisColor, lipColor, build, outfit, hasCape, hasCollar, hasPuffSleeves, colors). NEVER hand-draw character SVG limbs!
- `shots`: 12-16 montage shots (>=20% EWS/BROLL, >=30% ECU/CU/MCU/OTS, varied snappy cams like crane_down/snap_push/whip_push/dolly_track/handheld_tension, zero consecutive duplicate size+cam), each with declarative `actors: [{{ cast_id, x, toX, y, scale, view, facing, action, expr }}]`.
Run `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs check "{PROD_DIR}"` until ALL gates PASS.
Return the list of shot IDs via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Director & Cast Spec (L4)",
    )
    log(f"Director locked {len(shot_ids)} shots.")

    # ==========================================================================
    # AGENT 3: Stage & ECU Prop Background Artist (Backgrounds ONLY — Actors are engine-rendered!)
    # ==========================================================================
    phase("3 · 场景背景与特写道具精绘（L4.5）")
    await agent(
        f"""You are the Background & ECU Prop Concept Artist for "{TITLE}".
Read `{PROD_DIR}\\01-story-bible.md` and `{plan_path}`.
For EVERY shot in `{plan_path}`, write its pure-SVG background/prop layer to `{PROD_DIR}\\shots\\<shot_id>.svg` (1280x720 inner SVG layers ONLY — DO NOT draw human characters; the engine renders them from `actors[]`!).
Use rich multi-path geometry and soft `<radialGradient>`/`<linearGradient>` lighting (ZERO hard-edged solid glow circles, ZERO corner HUD).
Return "OK" via `finish`.""",
        schema={"type": "string"},
        role="Background & ECU Artist",
    )

    # ==========================================================================
    # AGENT 4: Deterministic Assembly & Keyframe Capture (L5)
    # ==========================================================================
    phase("4 · 确定性总装与截图（L5）")
    out_html = os.path.join(PROD_DIR, "previews", f"{SLUG}_cinema.html")
    os.makedirs(os.path.dirname(out_html), exist_ok=True)
    stills = await agent(
        f"""You are the Finishing Assembly Engineer.
1. Run `node c:\\Users\\imjzq\\Projects\\cinevec-engine\\bin\\cinevec-studio.mjs assemble "{PROD_DIR}" --out "{out_html}"` (this automatically inlines the locked high-craft `flat-vector-runtime.mjs` + pre-mounted zero-jank 60fps layers!).
2. Capture 6-8 representative keyframe PNG stills from `{out_html}?hud=0` into `{PROD_DIR}\\stills\\` via headless Edge CDP.
Do NOT render MP4. Return the list of captured PNG paths via `finish`.""",
        schema={"type": "array", "items": {"type": "string"}},
        role="Assembler & Capture",
    )

    # ==========================================================================
    # AGENT 5: Single Independent Critic Visual Audit (QA)
    # ==========================================================================
    phase("5 · 独立审片质检（QA）")
    qa = await agent(
        f"""You are an independent Animation Director Critic.
Inspect these rendered PNG stills via `read_file`: {json.dumps(stills)}.
Check: character craft, zero backward elbows/knees, soft radial glows, zero corner HUD, clean framing.
Return {{ passed, summary, issues }} via `finish`.""",
        schema={
            "type": "object",
            "properties": {
                "passed": {"type": "boolean"},
                "summary": {"type": "string"},
                "issues": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["passed", "summary", "issues"],
        },
        role="Independent Critic QA",
    )
    log("QA Result:", qa)
    log("Total workflow tokens:", tokens_used(scope)["total_tokens"])
    return {"html": out_html, "stills": stills, "qa": qa}

result = await with_budget(run_lean_act, max_agents=8, max_seconds=900)
print(json.dumps(result, ensure_ascii=False, indent=2))
