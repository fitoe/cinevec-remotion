#!/usr/bin/env python3
"""
Generic Audio-First TTS & SFX Binder for any `cinevec.director-ir/v1` JSON.
Usage:
  python scripts/synth-director-ir-audio.py src/huobao_ep01/director-ir.json huobao_ep01
"""
import asyncio
import json
import pathlib
import subprocess
import sys
import edge_tts

ROOT = pathlib.Path(r"C:\Users\imjzq\Projects\cinevec-remotion")
IR_PATH = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "src" / "huobao_ep01" / "director-ir.json"
if not IR_PATH.is_absolute():
    IR_PATH = ROOT / IR_PATH
SLUG = sys.argv[2] if len(sys.argv) > 2 else "huobao_ep01"
OUT_DIR = ROOT / "public" / "audio" / SLUG
OUT_DIR.mkdir(parents=True, exist_ok=True)


def pick_voice(speaker: str) -> str:
    s = speaker or ""
    if "阿焜" in s:
        return "zh-CN-YunxiNeural"
    if "财务" in s:
        return "zh-CN-XiaoyiNeural"
    if "系统" in s:
        return "zh-CN-XiaoxiaoNeural"
    if "大姐" in s or "母亲" in s or "妈妈" in s:
        return "zh-CN-XiaoxiaoNeural"
    if "姑娘" in s or "咨询" in s:
        return "zh-CN-XiaoyiNeural"
    if "医生" in s or "父亲" in s or "爸爸" in s or "电话" in s or "供应商" in s:
        return "zh-CN-YunjianNeural"
    if "店主" in s or "投资" in s or "老板" in s:
        return "zh-CN-YunyangNeural"
    if "乙" in s:
        return "zh-CN-YunxiaNeural"
    return "zh-CN-YunyangNeural"


def probe_duration(mp3_path: pathlib.Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(mp3_path),
        ],
        text=True,
    ).strip()
    return float(out)


async def synth_one(sem: asyncio.Semaphore, sub: dict, idx: int):
    dlg = sub.get("dialogue")
    if not dlg or not dlg.get("text"):
        return None
    text = str(dlg["text"]).strip()
    speaker = str(dlg.get("speaker") or "旁白")
    voice = pick_voice(speaker)
    safe_id = "".join(ch if ch.isalnum() or ch in ("_", "-") else "_" for ch in str(sub.get("id") or f"s{idx}"))
    out_file = OUT_DIR / f"{safe_id}.mp3"

    async with sem:
        if not out_file.exists() or out_file.stat().st_size < 1000:
            rate = "+6%" if "系统" in speaker else "+2%"
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await comm.save(str(out_file))
    dur = probe_duration(out_file)
    sub["audioUrl"] = f"audio/{SLUG}/{safe_id}.mp3"
    sub["audioDurationSec"] = round(dur, 2)
    # Audio-First: ensure sub-shot duration cleanly holds the spoken line + breathing tail
    target = max(2.4, round(dur + 0.55, 2))
    sub["durationSec"] = max(target, float(sub.get("durationSec") or 2.4))
    return (sub.get("id"), speaker, voice, round(dur, 2))


async def main():
    ir = json.loads(IR_PATH.read_text(encoding="utf-8"))
    sem = asyncio.Semaphore(5)
    tasks = []
    idx = 0
    landline_done = False
    bell_done = False
    for seg in ir.get("segments", []):
        for sub in seg.get("subShots", []):
            idx += 1
            tasks.append(synth_one(sem, sub, idx))
            # Bind native SFX to key story beats
            ecu = sub.get("ecuProp") or "none"
            beat = sub.get("visualBeat") or ""
            if ecu == "landline_refunds" and not landline_done:
                sub["sfxUrl"] = "audio/rebirth_v2/sfx_landline_ring.mp3"
                landline_done = True
            elif ecu in ("pocket_watch", "pocket_watch_years"):
                sub["sfxUrl"] = "audio/rebirth_v2/sfx_watch_three_ticks.mp3"
            elif not bell_done and ("1987" in beat or "自行车" in beat):
                sub["sfxUrl"] = "audio/rebirth_v2/sfx_bicycle_bell.mp3"
                bell_done = True

    results = [r for r in await asyncio.gather(*tasks) if r]
    IR_PATH.write_text(json.dumps(ir, ensure_ascii=False, indent=2), encoding="utf-8")
    total_sec = sum(
        float(sub.get("durationSec") or 0)
        for seg in ir.get("segments", [])
        for sub in seg.get("subShots", [])
    )
    print(f"[Audio-First] Synthesized {len(results)} dialogue tracks -> {OUT_DIR}")
    print(f"[Audio-First] Updated {IR_PATH} | Total duration: {total_sec:.1f}s")


asyncio.run(main())
