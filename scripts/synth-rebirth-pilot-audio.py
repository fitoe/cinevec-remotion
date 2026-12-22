#!/usr/bin/env python3
"""
Audio-First TTS & Procedural Foley Synthesizer for
《重生之回到40年前做医美》 Pilot Look-Dev Pack (Prologue 01-02 + Test A/B/C: 10, 38, 54).
Uses edge-tts for character-distinct Chinese dialogue + Python wave/math for crisp foley SFX,
then probes exact durations via ffprobe and writes src/audio/rebirth-pilot-timings.json.
"""
import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts

ROOT = r"C:\Users\imjzq\Projects\cinevec-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "rebirth")
TIMING_PATH = os.path.join(ROOT, "src", "audio", "rebirth-pilot-timings.json")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(TIMING_PATH), exist_ok=True)

FPS = 24

DIALOGUE_CUES = [
    # Scene 00 · 序幕 (2009)
    {
        "id": "rb_p02_supplier",
        "scene": "sc00_prologue_2009",
        "speaker": "供应商（电话）",
        "voice": "zh-CN-YunjianNeural",
        "rate": "+12%",
        "pitch": "+0Hz",
        "phone_filter": True,
        "text": "焜总，老板联系上了吗？供应商说明天见不到货款，就过来搬设备！",
    },
    {
        "id": "rb_p02_akun",
        "scene": "sc00_prologue_2009",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "+2%",
        "pitch": "-3Hz",
        "text": "什么焜总？我就是个打工的！",
    },
    {
        "id": "rb_p03_finance",
        "scene": "sc00_prologue_2009",
        "speaker": "财务",
        "voice": "zh-CN-XiaoxiaoNeural",
        "rate": "+12%",
        "pitch": "+2Hz",
        "text": "焜总！老板出国了！公司现在归你管！",
    },
    {
        "id": "rb_p04_akun",
        "scene": "sc00_prologue_2009",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "-8%",
        "pitch": "-4Hz",
        "text": "我不是重生回来发财的吗？",
    },
    # Scene 02 · 测试镜A (1987 镜10)
    {
        "id": "rb_tA01_akun",
        "scene": "sc02_testA_1987_street",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "+0%",
        "pitch": "-2Hz",
        "text": "大姐，想不想让自己年轻十岁？",
    },
    {
        "id": "rb_tA02_auntie",
        "scene": "sc02_testA_1987_street",
        "speaker": "大姐",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "+4%",
        "pitch": "-5Hz",
        "text": "我家有镜子。",
    },
    {
        "id": "rb_tA03_akun",
        "scene": "sc02_testA_1987_street",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "+6%",
        "pitch": "-2Hz",
        "text": "了解一下医疗美容？双眼皮、隆鼻、面部年轻化，将来可火了！",
    },
    {
        "id": "rb_tA03_girl",
        "scene": "sc02_testA_1987_street",
        "speaker": "姑娘",
        "voice": "zh-CN-XiaoxiaoNeural",
        "rate": "+8%",
        "pitch": "+4Hz",
        "text": "医疗什么？",
    },
    # Scene 05 · 测试镜B (2002 镜38)
    {
        "id": "rb_tB02_akun",
        "scene": "sc05_testB_2002_crt_night",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "-8%",
        "pitch": "-4Hz",
        "text": "这个不够吸引人。那个又怕太夸张。",
    },
    # Scene 06 · 测试镜C (2009 镜54)
    {
        "id": "rb_tC02_akun",
        "scene": "sc06_testC_2009_collapse",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "-10%",
        "pitch": "-5Hz",
        "text": "我带着四十年后的经验回来……",
    },
    {
        "id": "rb_tC03_akun",
        "scene": "sc06_testC_2009_collapse",
        "speaker": "阿焜",
        "voice": "zh-CN-YunxiNeural",
        "rate": "-10%",
        "pitch": "-5Hz",
        "text": "市场是做起来了，账却没看明白。",
    },
]


def probe_dur(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        text=True,
    ).strip()
    return float(out)


def write_wav_samples(path: str, samples: list[float], sr: int = 24000):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for s in samples:
            v = max(-1.0, min(1.0, s))
            frames.extend(struct.pack("<h", int(v * 32767)))
        wf.writeframes(bytes(frames))


def synth_sfx():
    """Synthesize iconic procedural foley SFX (WAV -> MP3) for the Pilot Pack."""
    sr = 24000
    sfx_files = {}

    # 1. Three sharp metallic pocket-watch ticks + subtle rewind shimmer (3.2s)
    dur = 3.2
    n = int(sr * dur)
    buf = [0.0] * n
    tick_times = [0.25, 0.72, 1.19]
    for tt in tick_times:
        start = int(tt * sr)
        for i in range(int(0.14 * sr)):
            if start + i >= n:
                break
            t = i / sr
            env = math.exp(-t * 48.0)
            sig = (
                0.55 * math.sin(2 * math.pi * 2420 * t)
                + 0.35 * math.sin(2 * math.pi * 4180 * t)
                + 0.20 * math.sin(2 * math.pi * 6350 * t)
            ) * env
            buf[start + i] += sig * 0.85
    # Rewind sweep after 3rd tick
    sw_start = int(1.45 * sr)
    for i in range(int(1.4 * sr)):
        if sw_start + i >= n:
            break
        t = i / sr
        env = math.sin(math.pi * t / 1.4) * 0.32
        freq = 320 + 980 * (t / 1.4) ** 2
        buf[sw_start + i] += math.sin(2 * math.pi * freq * t) * env
    p_watch = os.path.join(OUT_DIR, "sfx_watch_three_ticks.wav")
    write_wav_samples(p_watch, buf, sr)
    sfx_files["sfx_watch_three_ticks"] = p_watch

    # 2. 2009 Black landline sharp double ring (2.6s)
    dur = 2.6
    n = int(sr * dur)
    buf = [0.0] * n
    for seg_start in [0.15, 1.25]:
        s0 = int(seg_start * sr)
        for i in range(int(0.75 * sr)):
            if s0 + i >= n:
                break
            t = i / sr
            mod = 0.5 + 0.5 * math.sin(2 * math.pi * 22 * t)
            sig = (math.sin(2 * math.pi * 920 * t) + 0.7 * math.sin(2 * math.pi * 1380 * t)) * 0.32 * mod
            buf[s0 + i] += sig
    p_phone = os.path.join(OUT_DIR, "sfx_landline_ring.wav")
    write_wav_samples(p_phone, buf, sr)
    sfx_files["sfx_landline_ring"] = p_phone

    # 3. 1987 Vintage bicycle bell ding-ding (1.6s)
    dur = 1.6
    n = int(sr * dur)
    buf = [0.0] * n
    for tt in [0.12, 0.34]:
        s0 = int(tt * sr)
        for i in range(int(0.95 * sr)):
            if s0 + i >= n:
                break
            t = i / sr
            env = math.exp(-t * 6.5)
            sig = (math.sin(2 * math.pi * 2150 * t) + 0.45 * math.sin(2 * math.pi * 4320 * t)) * 0.45 * env
            buf[s0 + i] += sig
    p_bike = os.path.join(OUT_DIR, "sfx_bicycle_bell.wav")
    write_wav_samples(p_bike, buf, sr)
    sfx_files["sfx_bicycle_bell"] = p_bike

    # 4. 2002 CRT mechanical keyboard typing + rapid backspace + clock ticks (4.0s)
    dur = 4.0
    n = int(sr * dur)
    buf = [0.0] * n
    key_times = [0.15 + k * 0.11 for k in range(10)] + [1.65 + k * 0.075 for k in range(10)] + [2.85, 3.65]
    for tt in key_times:
        s0 = int(tt * sr)
        for i in range(int(0.035 * sr)):
            if s0 + i >= n:
                break
            t = i / sr
            env = math.exp(-t * 140.0)
            sig = (math.sin(2 * math.pi * 1100 * t) + 0.6 * math.sin(2 * math.pi * 3100 * t)) * 0.55 * env
            buf[s0 + i] += sig
    p_crt = os.path.join(OUT_DIR, "sfx_crt_keys_clock.wav")
    write_wav_samples(p_crt, buf, sr)
    sfx_files["sfx_crt_keys_clock"] = p_crt

    # Convert WAVs to compact MP3 via ffmpeg
    out_meta = {}
    for sid, wpath in sfx_files.items():
        mpath = wpath.replace(".wav", ".mp3")
        subprocess.run(
            ["ffmpeg", "-y", "-i", wpath, "-b:a", "128k", mpath],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        os.remove(wpath)
        d = probe_dur(mpath)
        out_meta[sid] = {
            "id": sid,
            "file": f"audio/rebirth/{sid}.mp3",
            "durationSec": round(d, 3),
            "frames": int(math.ceil(d * FPS)),
        }
    return out_meta


async def synth_dialogue():
    results = []
    for c in DIALOGUE_CUES:
        raw_mp3 = os.path.join(OUT_DIR, f"{c['id']}_raw.mp3")
        final_mp3 = os.path.join(OUT_DIR, f"{c['id']}.mp3")
        comm = edge_tts.Communicate(c["text"], c["voice"], rate=c["rate"], pitch=c["pitch"])
        await comm.save(raw_mp3)

        if c.get("phone_filter"):
            # Authentic telephone bandpass (300Hz-3400Hz) + slight overdrive
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", raw_mp3,
                    "-af", "highpass=f=320,lowpass=f=3200,volume=1.15",
                    "-b:a", "128k", final_mp3,
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )
            os.remove(raw_mp3)
        else:
            if os.path.exists(final_mp3):
                os.remove(final_mp3)
            os.replace(raw_mp3, final_mp3)

        d = probe_dur(final_mp3)
        results.append(
            {
                "id": c["id"],
                "scene": c["scene"],
                "speaker": c["speaker"],
                "text": c["text"],
                "file": f"audio/rebirth/{c['id']}.mp3",
                "durationSec": round(d, 3),
                "frames": int(math.ceil(d * FPS)),
            }
        )
        print(f"  [TTS] {c['id']} ({c['speaker']}): {d:.2f}s ({int(math.ceil(d * FPS))}f)")
    return results


async def main():
    print("[RebirthAudio] Synthesizing multi-voice Chinese TTS...")
    dialogue = await synth_dialogue()
    print("[RebirthAudio] Synthesizing procedural foley SFX...")
    sfx = synth_sfx()
    payload = {
        "fps": FPS,
        "dialogue": {d["id"]: d for d in dialogue},
        "sfx": sfx,
    }
    with open(TIMING_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"[RebirthAudio] Wrote timings -> {TIMING_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
