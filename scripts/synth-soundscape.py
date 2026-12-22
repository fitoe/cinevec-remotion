#!/usr/bin/env python3
"""
Gap 1 — Cinema Soundscape Engine (BGM + Procedural Foley SFX + Multi-Voice Emotional TTS)
Generates:
  1. Procedural cinema Foley SFX & atmospheric BGM MP3s via pure Python PCM + FFmpeg (zero external deps!)
  2. Multi-voice Chinese neural TTS for Chapter 1 (Queen, Mirror, Snow White, Huntsman) + exact timings JSON.
"""
import asyncio
import json
import math
import os
import random
import struct
import subprocess
import wave
import edge_tts

ROOT = r"C:\Users\imjzq\Projects\cinevec-remotion"
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
SFX_DIR = os.path.join(AUDIO_DIR, "sfx")
BGM_DIR = os.path.join(AUDIO_DIR, "bgm")
CH1_AUDIO_DIR = os.path.join(AUDIO_DIR, "ch01")
TIMING_DIR = os.path.join(ROOT, "src", "audio")
for d in (SFX_DIR, BGM_DIR, CH1_AUDIO_DIR, TIMING_DIR):
    os.makedirs(d, exist_ok=True)

SR = 44100
FPS = 24


def save_mp3_from_pcm(samples: list[float], out_mp3: str):
    wav_tmp = out_mp3 + ".tmp.wav"
    with wave.open(wav_tmp, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            v = max(-0.98, min(0.98, s))
            frames += struct.pack("<h", int(v * 32767))
        wf.writeframes(frames)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_tmp, "-b:a", "128k", out_mp3],
        check=True,
    )
    os.remove(wav_tmp)


def synth_foley_and_bgm():
    random.seed(42)

    # 1. Atmospheric Dark Fairy-Tale Cello & Harp Drone BGM (48s loopable)
    dur = 48.0
    n = int(SR * dur)
    bgm = []
    # D minor / gothic modal chords: D2 (73.4), A2 (110), F3 (174.6), A3 (220), Bb3 (233.1)
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 2.5) * min(1.0, (dur - t) / 3.0)
        swell = 0.65 + 0.35 * math.sin(t * 0.42)
        # Warm bowed cello fundamental + harmonics
        f0 = 73.42 if (int(t / 12) % 2 == 0) else 65.41  # D2 -> C2
        cello = (
            0.34 * math.sin(2 * math.pi * f0 * t)
            + 0.16 * math.sin(2 * math.pi * f0 * 2 * t)
            + 0.08 * math.sin(2 * math.pi * f0 * 3 * t)
        )
        # Delicate music-box/celesta arpeggio notes every 2.0s
        beat_t = t % 2.0
        notes = [293.66, 349.23, 440.0, 523.25, 466.16, 440.0, 349.23, 329.63]
        nf = notes[int(t / 2.0) % len(notes)]
        chime = 0.14 * math.exp(-beat_t * 2.4) * math.sin(2 * math.pi * nf * beat_t)
        bgm.append(env * (cello * swell + chime) * 0.52)
    save_mp3_from_pcm(bgm, os.path.join(BGM_DIR, "fairytale_cello_noir.mp3"))

    # 2. SFX: Winter Wind (3.5s soft filtered noise)
    n = int(SR * 3.5)
    wind, lp = [], 0.0
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * t / 3.5)
        lp = lp * 0.965 + random.uniform(-1, 1) * 0.035
        wind.append(lp * env * 1.4)
    save_mp3_from_pcm(wind, os.path.join(SFX_DIR, "winter_wind.mp3"))

    # 3. SFX: Three Glass-Like Blood Drop Chimes (2.8s)
    n = int(SR * 2.8)
    drops = [0.0] * n
    for dt_s, freq in [(0.48, 987.77), (1.28, 880.0), (2.05, 783.99)]:
        start_i = int(dt_s * SR)
        for j in range(int(0.55 * SR)):
            if start_i + j >= n:
                break
            lt = j / SR
            drops[start_i + j] += 0.45 * math.exp(-lt * 8.5) * math.sin(2 * math.pi * freq * lt)
    save_mp3_from_pcm(drops, os.path.join(SFX_DIR, "blood_drops.mp3"))

    # 4. SFX: Magic Mirror Eerie Resonance Hum (2.2s)
    n = int(SR * 2.2)
    mirror = []
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * t / 2.2)
        v = 0.25 * math.sin(2 * math.pi * 220 * t) + 0.18 * math.sin(2 * math.pi * 331.5 * t) + 0.12 * math.sin(2 * math.pi * 660 * t)
        mirror.append(v * env)
    save_mp3_from_pcm(mirror, os.path.join(SFX_DIR, "mirror_shimmer.mp3"))

    # 5. SFX: Cold Silver Dagger Unsheathe "Qiang--" (1.6s metallic sweep)
    n = int(SR * 1.6)
    dag, hp = [], 0.0
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.12) * math.exp(-max(0, t - 0.12) * 2.6)
        sweep = 1800 + 2400 * min(1.0, t / 0.55)
        ring = 0.28 * math.sin(2 * math.pi * sweep * t) + 0.22 * math.sin(2 * math.pi * (sweep * 1.47) * t)
        noise = random.uniform(-0.18, 0.18) * math.exp(-t * 4.0)
        hp = ring + noise
        dag.append(hp * env)
    save_mp3_from_pcm(dag, os.path.join(SFX_DIR, "dagger_draw.mp3"))

    # 6. SFX: Dramatic Impact Cut-to-Black (1.0s low boom + whoosh)
    n = int(SR * 1.0)
    imp = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 5.2)
        f = 95 * math.exp(-t * 2.5) + 32
        imp.append((0.68 * math.sin(2 * math.pi * f * t) + random.uniform(-0.22, 0.22) * math.exp(-t * 8)) * env)
    save_mp3_from_pcm(imp, os.path.join(SFX_DIR, "dramatic_impact.mp3"))

    # 7. SFX: Wooden Casket Latch Click (0.8s)
    n = int(SR * 0.8)
    clk = [0.0] * n
    for ct in [0.22, 0.34]:
        si = int(ct * SR)
        for j in range(int(0.06 * SR)):
            lt = j / SR
            clk[si + j] += 0.55 * math.exp(-lt * 75) * (math.sin(2 * math.pi * 1200 * lt) + random.uniform(-0.4, 0.4))
    save_mp3_from_pcm(clk, os.path.join(SFX_DIR, "box_latch.mp3"))
    print("[Soundscape] Synthesized 1 Cinema BGM + 6 Foley SFX MP3s.")


def probe_dur(mp3_path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3_path],
        text=True,
    ).strip()
    return float(out)


CH1_CUES = [
    {"id": "c1_q1", "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-6%", "pitch": "-4Hz", "text": "魔镜啊魔镜，告诉我——这片国度里，最美的女人是谁？"},
    {"id": "c1_m1", "speaker": "魔镜", "voice": "zh-CN-YunyangNeural", "rate": "-10%", "pitch": "-6Hz", "text": "王后啊，您固然美艳动人——可七岁的白雪公主，比您美上一千倍。"},
    {"id": "c1_q2", "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-4%", "pitch": "-5Hz", "text": "带那个女孩进幽暗密林——我再也不想看见她。"},
    {"id": "c1_q3", "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-8%", "pitch": "-6Hz", "text": "杀了她。把她的肺与心装进木匣带回来，我要亲眼验明正身。"},
    {"id": "c1_sw1", "speaker": "白雪公主", "voice": "zh-CN-XiaoyiNeural", "rate": "-2%", "pitch": "+5Hz", "text": "猎人叔叔，林子越来越暗了……我们为什么不走了？"},
    {"id": "c1_sw2", "speaker": "白雪公主", "voice": "zh-CN-XiaoyiNeural", "rate": "+2%", "pitch": "+6Hz", "text": "求求你，好心的猎人，饶了我吧！我会跑进荒野深处，永远不再回王宫！"},
    {"id": "c1_h1", "speaker": "皇家猎人", "voice": "zh-CN-YunxiNeural", "rate": "-8%", "pitch": "-4Hz", "text": "……去吧，可怜的孩子。快往七座山那边跑，别回头！"},
    {"id": "c1_q4", "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-6%", "pitch": "-4Hz", "text": "很好。把这副心肝交给御厨，加盐煮熟——今晚，我要亲口尝尝世间最美的滋味。"},
]


async def synth_ch1_voices():
    out = {}
    for cue in CH1_CUES:
        mp3_path = os.path.join(CH1_AUDIO_DIR, f"{cue['id']}.mp3")
        comm = edge_tts.Communicate(cue["text"], voice=cue["voice"], rate=cue["rate"], pitch=cue["pitch"])
        with open(mp3_path, "wb") as f:
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
        d = probe_dur(mp3_path)
        out[cue["id"]] = {
            "id": cue["id"],
            "speaker": cue["speaker"],
            "text": cue["text"],
            "audioFile": f"audio/ch01/{cue['id']}.mp3",
            "durationSec": round(d, 3),
            "durationInFrames": max(20, round(d * FPS)),
        }
        print(f"[Ch1 TTS] {cue['id']}: {d:.2f}s ({out[cue['id']]['durationInFrames']}f)")
    tp = os.path.join(TIMING_DIR, "ch01-timings.json")
    with open(tp, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"[Ch1 TTS] Saved exact timings -> {tp}")


async def main():
    synth_foley_and_bgm()
    await synth_ch1_voices()


if __name__ == "__main__":
    asyncio.run(main())
