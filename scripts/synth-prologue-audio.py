#!/usr/bin/env python3
"""
Audio-First TTS & WordBoundary Millisecond Alignment Bridge for CineVec-Remotion.
Generates expressive Chinese neural MP3 voice tracks + exact word-level timestamps (`prologue-timings.json`).
"""
import asyncio
import json
import os
import subprocess
import edge_tts

ROOT = r"C:\Users\imjzq\Projects\cinevec-remotion"
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
TIMING_OUT = os.path.join(ROOT, "src", "audio", "prologue-timings.json")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(os.path.dirname(TIMING_OUT), exist_ok=True)

FPS = 24

# Anchored at exact L-Cut cue start frames (deliberately straddling shot transitions!)
CUES = [
    {
        "id": "dlg_01",
        "speaker": "生母王后",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "-10%",
        "pitch": "+2Hz",
        "start_frame": 264,
        "text": "但愿我能有一个孩子……",
    },
    {
        "id": "dlg_02",
        "speaker": "",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "-8%",
        "pitch": "+2Hz",
        "start_frame": 332,
        "text": "肌肤如雪一般洁白，",
    },
    {
        "id": "dlg_03",
        "speaker": "",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "-8%",
        "pitch": "+2Hz",
        "start_frame": 378,
        "text": "双唇如血一般鲜红，",
    },
    {
        "id": "dlg_04",
        "speaker": "",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "-10%",
        "pitch": "+1Hz",
        "start_frame": 424,
        "text": "乌发如这窗框的乌木一般漆黑。",
    },
    {
        "id": "nar_01",
        "speaker": "",
        "voice": "zh-CN-YunjianNeural",
        "rate": "-6%",
        "pitch": "-2Hz",
        "start_frame": 484,
        "text": "白雪如愿降生，王后却随冬雪消逝。一年后，王宫迎来了新的女主人。",
    },
]


def probe_duration_sec(mp3_path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            mp3_path,
        ],
        text=True,
    ).strip()
    return float(out)


async def synth_cue(cue: dict) -> dict:
    mp3_name = f"{cue['id']}.mp3"
    mp3_path = os.path.join(AUDIO_DIR, mp3_name)
    comm = edge_tts.Communicate(
        cue["text"],
        voice=cue["voice"],
        rate=cue["rate"],
        pitch=cue["pitch"],
    )
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "start_ms": round(chunk["offset"] / 10000),
                    "duration_ms": round(chunk["duration"] / 10000),
                })
    dur_sec = probe_duration_sec(mp3_path)
    dur_frames = max(18, round(dur_sec * FPS))
    return {
        "id": cue["id"],
        "speaker": cue["speaker"],
        "text": cue["text"],
        "audioFile": f"audio/{mp3_name}",
        "startFrame": cue["start_frame"],
        "durationSec": round(dur_sec, 3),
        "durationInFrames": dur_frames,
        "words": words,
    }


async def main():
    results = []
    # Auto-prevent any overlap between consecutive audio tracks!
    cursor_frame = 0
    for cue in CUES:
        item = await synth_cue(cue)
        if item["startFrame"] < cursor_frame + 4:
            item["startFrame"] = cursor_frame + 4
        cursor_frame = item["startFrame"] + item["durationInFrames"]
        results.append(item)
        print(
            f"[TTS] {item['id']} ({item['audioFile']}): {item['durationSec']}s "
            f"({item['durationInFrames']}f @ frame {item['startFrame']}..{cursor_frame}, {len(item['words'])} word marks)"
        )
    payload = {"fps": FPS, "totalEndFrame": cursor_frame, "cues": results}
    with open(TIMING_OUT, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"[TTS] Saved exact timings -> {TIMING_OUT}")


if __name__ == "__main__":
    asyncio.run(main())
