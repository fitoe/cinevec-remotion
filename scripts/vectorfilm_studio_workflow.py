"""
VectorFilm Studio Auto-Production Workflow (`run_workflow` entry script)

User drops ANY short story, prompt, or long novel file path -> this script
automatically orchestrates fresh-context specialist agents across 6 phases
(zero context rot, zero manual prompt pasting):

  Phase 1: Showrunner & Chapter Chunker (L1 Story Bible + L2 Beat Sheet)
  Phase 2: Parallel Sharded Scene Writers (L3 `03-scenes/scXX.json`)
  Phase 3: Art Dept Asset Factory + Independent Critic Audit (L4.5)
  Phase 4: Director Montage Plan & Audio-First Timing (L4 `04-director-plan.json`)
  Phase 5: Parallel Single-Scene Craft (<=6 shots/agent) + Per-Scene Critic (L5)
  Phase 6: Post-Production Assembly, Color/Audio Finishing & Final QA

Args:
  slug (str): Production folder slug under `cinevec-remotion/productions/<slug>`
  title (str): Film or series title
  source_text (str, optional): Inline short story / synopsis
  source_path (str, optional): Absolute path to a novel / script file
  episode_limit (int, optional): Max episodes/acts to produce in this run (default 1)
  render_mp4 (bool, optional): Whether to export MP4 (default False; outputs HTML5 + PNG stills)
"""
import os
import json

SLUG = args.get("slug", "auto-film")
TITLE = args.get("title", SLUG)
SOURCE_TEXT = args.get("source_text", "")
SOURCE_PATH = args.get("source_path", "")
EPISODE_LIMIT = int(args.get("episode_limit", 1))
RENDER_MP4 = bool(args.get("render_mp4", False))

PROD_DIR = os.path.join(r"C:\Users\imjzq\Projects\cinevec-remotion\productions", SLUG)
OUT_DIR = os.path.join(r"X:\flat-vector-test", SLUG)
os.makedirs(PROD_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

source_ref = f"Read source file: {SOURCE_PATH}" if SOURCE_PATH else f"Source story:\n{SOURCE_TEXT}"

# ==============================================================================
# PHASE 1: Showrunner & Story Architect (Fresh Context)
# ==============================================================================
phase("1 · 编剧室总控（L1 故事圣经 + L2 节拍表）")
showrunner_plan = await agent(
    f"""You are the Showrunner & Story Architect for "{TITLE}".
{source_ref}

Tasks (NO visuals, NO code in this phase):
1. **STRICT CANON FIDELITY (严禁魔改加戏)**: Stay 100% faithful to the original story/source text. Do NOT invent extra subplots, melodramatic filler, or unrequested characters. Express cinematic depth through visual montage, lighting, and micro-acting — NEVER by bloating or rewriting the plot.
2. Write `{PROD_DIR}\\01-story-bible.md`: theme, color script, visual motifs, character arcs, and unified flat-vector style bible (`@cinevec/engine v15.2`).
3. Write `{PROD_DIR}\\02-beat-sheet.md`: dramatic beat sheet with tension curve (1-10), Hero Moments, B-Roll pillow shots (>=20%), and close-ups (>=30%).
4. Split the work into scenes (for long novels, plan up to {EPISODE_LIMIT} episode(s) first, 3-4 scenes per episode, <=6 shots per scene).
5. Return the structured episode/scene breakdown via `finish`.""",
    schema={
        "type": "object",
        "properties": {
            "episodes": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "episode_id": {"type": "string"},
                        "title": {"type": "string"},
                        "scenes": {
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": {
                                    "scene_id": {"type": "string"},
                                    "title": {"type": "string"},
                                    "goal": {"type": "string"},
                                    "setting": {"type": "string"},
                                },
                                "required": ["scene_id", "title", "goal", "setting"],
                            },
                        },
                    },
                    "required": ["episode_id", "title", "scenes"],
                },
            }
        },
        "required": ["episodes"],
    },
    role="Showrunner & Story Architect",
)
episodes = showrunner_plan["episodes"][:EPISODE_LIMIT]
log(f"Showrunner locked {len(episodes)} episode(s): {[e['episode_id'] for e in episodes]}")

# ==============================================================================
# PHASE 2: Parallel Sharded Scene Writers (1 Fresh Writer per Scene)
# ==============================================================================
phase("2 · 并行分场编剧（L3 独立分场剧本）")
all_scenes = [sc for ep in episodes for sc in ep["scenes"]]

async def write_scene(sc):
    out_path = os.path.join(PROD_DIR, "03-scenes", f"{sc['scene_id']}.json")
    return await agent(
        f"""You are a dedicated Scene Writer. Read `{PROD_DIR}\\01-story-bible.md` and `{PROD_DIR}\\02-beat-sheet.md`.
Write ONLY scene `{sc['scene_id']}` ("{sc['title']}", setting: {sc['setting']}, goal: {sc['goal']}) to `{out_path}`.
Include rich subtext-driven dialogue, emotional turns, physical micro-acting (`walk`, `run`, `talk`, `wave`, `command`, `shock`, `bow`), prop handoffs, and at least 1 silent atmospheric B-Roll beat + 1 close-up reaction beat.
NO code, NO visuals. Return the saved file path via `finish`.""",
        schema={"type": "string"},
        role=f"Scene Writer · {sc['scene_id']}",
    )

scene_files = await parallel(all_scenes, write_scene)
log(f"Written {len(scene_files)} scene scripts.")

# ==============================================================================
# PHASE 3: Art Dept Asset Factory + Independent Critic Loop (L4.5)
# ==============================================================================
phase("3 · 美术资产工坊 + 独立质检闭环（L4.5）")
manifest = await agent(
    f"""You are the Art Director. Read `{PROD_DIR}\\01-story-bible.md` and all scene JSONs in `{PROD_DIR}\\03-scenes\\`.
Write `{PROD_DIR}\\asset-manifest.json` listing every bespoke pure-vector asset needed (characters, layered stages, ECU hero props).
Return the list of hero assets to craft as dedicated reusable SVG/JS modules.""",
    schema={
        "type": "object",
        "properties": {
            "assets": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "id": {"type": "string"},
                        "kind": {"type": "string"},
                        "description": {"type": "string"},
                    },
                    "required": ["id", "kind", "description"],
                },
            }
        },
        "required": ["assets"],
    },
    role="Art Director",
)

async def craft_asset(asset):
    asset_path = os.path.join(PROD_DIR, "assets", f"{asset['id']}.mjs")
    return await agent(
        f"""You are a Pure-Vector Concept Artist (`@cinevec/engine v15.2` flat-vector style).
Read `{PROD_DIR}\\01-story-bible.md`.
- **CRITICAL**: For `character` assets, DO NOT hand-draw raw arm/leg SVGs from scratch! Output a clean `@cinevec/engine` `FlatActorSpec` config module that uses `c:\\Users\\imjzq\\Projects\\cinevec-engine\\src\\flat-vector-runtime.mjs` (`evaluateFlatVectorPose`) so character quality, 2-bone knees, forward-only elbows, and thin talking mouths stay 100% locked.
- For `stage` & `prop_ecu` assets, craft rich multi-path pure-SVG modules with soft `<radialGradient>`/`<linearGradient>` lighting (NO hard solid-opacity glow circles).
Write `{asset_path}` for `{asset['id']}` ({asset['kind']}): {asset['description']}.
Return the saved module path via `finish`.""",
        schema={"type": "string"},
        role=f"Artist · {asset['id']}",
    )

asset_paths = await parallel(manifest["assets"], craft_asset)
log(f"Crafted {len(asset_paths)} bespoke vector asset modules.")

# ==============================================================================
# PHASE 4: Director Montage Plan & Audio-First Timings (L4)
# ==============================================================================
phase("4 · 导演分镜与音画先行（L4 蒙太奇运镜锁版）")
director_plan_path = os.path.join(PROD_DIR, "04-director-plan.json")
plan_summary = await agent(
    f"""You are the Executive Director & 1st AD.
Read `{PROD_DIR}\\02-beat-sheet.md`, `{PROD_DIR}\\03-scenes\\*.json`, and `{PROD_DIR}\\asset-manifest.json`.
1. Locate or synthesize Audio-First voice/BGM/SFX files into `{OUT_DIR}\\audio\\` and probe exact durations.
2. Write `{director_plan_path}` breaking each scene into 4-6 cinematic shots (`EWS`/`WS`/`MS`/`MCU`/`CU`/`ECU`/`OTS`), enforcing:
   - >=20% silent atmospheric B-Roll / establishing cuts
   - >=30% ECU/CU/MCU/OTS close-ups
   - Real camera moves (`crane_down`, `slow_push_in`, `macro_drift`, `dolly_track`, `handheld_tension`, `pan_right`, `whip_push`)
   - Cross-dissolves + J-Cut/L-Cut audio overlaps
   - 100% full-bleed 16:9, ZERO corner badges, borderless bottom subtitles.
Return a brief summary of shot count and total duration via `finish`.""",
    schema={"type": "string"},
    role="Director & Audio-First Planner",
)
log("Director Plan:", plan_summary)

# ==============================================================================
# PHASE 5: Parallel Single-Scene Craft + Independent Per-Scene Critic (L5)
# ==============================================================================
phase("5 · 单场精修动画 + 独立审片质检（L5 · 每智能体限 1 场）")

async def craft_and_audit_scene(sc):
    sid = sc["scene_id"]
    scene_mod = os.path.join(PROD_DIR, "scenes", f"{sid}.mjs")
    preview_dir = os.path.join(OUT_DIR, "stills", sid)
    os.makedirs(preview_dir, exist_ok=True)

    animator = agent(
        f"""You are a Senior 2D Vector Cinematographer crafting ONLY scene `{sid}` ("{sc['title']}").
Read `{director_plan_path}` (ONLY the shots belonging to `{sid}`), `{PROD_DIR}\\03-scenes\\{sid}.json`, and `{PROD_DIR}\\assets\\*.mjs`.
1. **MANDATORY**: Reuse `c:\\Users\\imjzq\\Projects\\cinevec-engine\\src\\flat-vector-runtime.mjs` (`evaluateFlatVectorPose` + `evaluateSnappyCamera`) for ALL characters and ALL camera moves! NEVER hand-code arm/leg angles (prevents backward elbows) and NEVER use sluggish linear/easeInOut camera drift (use snappy `easeOutQuart` push/crane/whip + clean hold).
2. Author `{scene_mod}` implementing every shot of `{sid}` with 4-plane parallax, soft radial lighting, and zero corner HUD.
3. Render PNG keyframe stills for every shot in `{sid}` into `{preview_dir}` via headless Edge CDP.
Return the list of rendered PNG paths.""",
        role=f"Scene Animator · {sid}",
    )
    stills = await animator(
        f"Build `{scene_mod}` and render keyframe stills to `{preview_dir}`.",
        {"type": "array", "items": {"type": "string"}},
    )

    # Independent zero-bias Critic inspects rendered PNGs visually!
    critic = await agent(
        f"""You are an independent, brutally honest Animation Director Critic.
Visually inspect ALL PNG stills in this list using `read_file`: {json.dumps(stills)}.
Check strictly for:
1. Ugly/primitive placeholder shapes (props/fists/roses looking like crude circles/rects).
2. Hard-edged solid glow circles instead of soft radial gradients.
3. Clipped feet, black edge seams, corner HUD badges, or boxed subtitle panels.
4. Stiff legs (no knee bend), wrong near/far Z-order, ipsilateral pacing, or thick donut mouths.
Return pass=true ONLY if every still is cinema-grade; otherwise list concrete fixes.""",
        schema={
            "type": "object",
            "properties": {
                "passed": {"type": "boolean"},
                "issues": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["passed", "issues"],
        },
        role=f"Critic QA · {sid}",
    )

    if not critic["passed"] and critic["issues"]:
        log(f"[{sid}] Critic requested fixes: {critic['issues']}")
        stills = await animator(
            f"Independent Critic found these visual defects in `{sid}`:\n"
            + "\n".join(f"- {x}" for x in critic["issues"])
            + f"\nFix ALL of them in `{scene_mod}` and re-render stills into `{preview_dir}`.",
            {"type": "array", "items": {"type": "string"}},
        )
    del animator
    return {"scene_id": sid, "module": scene_mod, "stills": stills, "critic_passed": critic["passed"]}

scene_results = await parallel(all_scenes, craft_and_audit_scene)
log(f"Completed {len(scene_results)} scenes with Critic QA.")

# ==============================================================================
# PHASE 6: Post-Production Assembly, Finishing & Final Delivery
# ==============================================================================
phase("6 · 总剪辑、调色与最终交付")
final_html = os.path.join(OUT_DIR, f"{SLUG}_cinema.html")
delivery = await agent(
    f"""You are the Finishing Editor & Mastering Engineer.
Assemble all approved scene modules ({json.dumps([r['module'] for r in scene_results])}) according to `{director_plan_path}` into a single self-contained, full-bleed 16:9 interactive HTML5 cinema player at `{final_html}` with:
- Real cross-dissolve transitions between shots
- Decoupled Audio-First J-Cut/L-Cut playback with automatic BGM ducking
- Soft organic film vignette & borderless bottom subtitles (ZERO corner HUD badges)
- Clean play/pause/scrubber/shot-jump controls (`?hud=0` hides controls for capture)
{'- Also render final HD MP4.' if RENDER_MP4 else '- Do NOT render MP4 (interactive HTML5 + PNG stills only).'}
Verify `{final_html}` loads cleanly with zero JS errors and return the final delivery summary.""",
    schema={"type": "string"},
    role="Post-Production & Final QA",
)

log("FINAL DELIVERY:", delivery)
print(json.dumps({"final_html": final_html, "scenes": scene_results, "summary": delivery}, ensure_ascii=False, indent=2))
