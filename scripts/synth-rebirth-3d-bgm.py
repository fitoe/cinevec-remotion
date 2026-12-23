#!/usr/bin/env python3
"""
Procedural Cinema Score & Era Room-Tone Synthesizer (`scripts/synth-rebirth-3d-bgm.py`)
Generates 4 atmospheric, dialogue-friendly BGM beds (pure Python PCM + FFmpeg -> MP3, zero external deps):
  1. bgm_2009_nocturne.mp3   (2009 2am clinic bankruptcy: dark cello drone + nocturnal rain/fluorescent undertone + sparse minor piano)
  2. bgm_2026_cyber_pulse.mp3(2026 Hangzhou skyline office: warm low synth pad + gentle glass marimba harmonic pulse)
  3. bgm_1987_morning.mp3    (1987 golden morning street: nostalgic acoustic guitar/harp arpeggio + warm reed pad)
  4. bgm_1994_amber_home.mp3 (1994 autumn street, family dinner & teahouse: lyrical warm cello + gentle Rhodes piano chords)
"""
import math
import os
import random
import struct
import subprocess
import wave

ROOT = r"C:\Users\imjzq\Projects\cinevec-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "rebirth_v2")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 44100


def save_mp3(samples: list[float], filename: str):
    out_mp3 = os.path.join(OUT_DIR, filename)
    wav_tmp = out_mp3 + ".tmp.wav"
    with wave.open(wav_tmp, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            v = max(-0.96, min(0.96, s))
            buf += struct.pack("<h", int(v * 32767))
        wf.writeframes(buf)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_tmp, "-b:a", "128k", out_mp3],
        check=True,
    )
    os.remove(wav_tmp)
    print(f"[BGM] Wrote {filename} ({len(samples)/SR:.1f}s)")


def env_loop(t: float, dur: float) -> float:
    return min(1.0, t / 1.8) * min(1.0, (dur - t) / 2.2)


def soft_piano(freq: float, dt: float) -> float:
    if dt < 0:
        return 0.0
    return (
        0.58 * math.sin(2 * math.pi * freq * dt)
        + 0.24 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.8)
        + 0.09 * math.sin(2 * math.pi * freq * 3.0 * dt) * math.exp(-dt * 3.2)
    ) * math.exp(-dt * 1.35)


def synth_all():
    random.seed(1987)

    # 1. 2009 Nocturne Tension (36s) — A minor / F7 moody late-night cinema score
    dur = 36.0
    s1 = []
    lp = 0.0
    roots = [55.0, 43.65, 49.0, 55.0]  # A1, F1, G1, A1
    notes = [220.0, 261.63, 329.63, 293.66, 261.63, 246.94, 220.0, 196.0]
    for i in range(int(SR * dur)):
        t = i / SR
        f0 = roots[int(t / 6.0) % len(roots)]
        swell = 0.65 + 0.35 * math.sin(t * 0.45)
        pad = (
            0.34 * math.sin(2 * math.pi * f0 * t)
            + 0.18 * math.sin(2 * math.pi * f0 * 1.5 * t)
            + 0.10 * math.sin(2 * math.pi * f0 * 2.0 * t)
        ) * swell
        # Subtle filtered midnight rain room-tone
        lp = 0.985 * lp + 0.015 * (random.random() * 2 - 1)
        note_dt = t % 3.0
        nf = notes[int(t / 3.0) % len(notes)]
        pno = 0.22 * soft_piano(nf, note_dt)
        s1.append(env_loop(t, dur) * (pad + pno + lp * 0.12) * 0.55)
    save_mp3(s1, "bgm_2009_nocturne.mp3")

    # 2. 2026 Cyber Skyline & Chronometer Awakening (48s) — Dbmaj7 / Cmaj7 suspended glass pad
    dur = 48.0
    s2 = []
    chords = [
        (65.41, 164.81, 246.94),  # Cmaj7
        (55.00, 164.81, 261.63),  # Am7
        (43.65, 174.61, 261.63),  # Fmaj7
        (49.00, 146.83, 246.94),  # G6
    ]
    arp = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25]
    for i in range(int(SR * dur)):
        t = i / SR
        c0, c1, c2 = chords[int(t / 6.0) % len(chords)]
        pad = (
            0.26 * math.sin(2 * math.pi * c0 * t)
            + 0.18 * math.sin(2 * math.pi * c1 * t)
            + 0.14 * math.sin(2 * math.pi * c2 * t)
        ) * (0.7 + 0.3 * math.sin(t * 0.55))
        bt = t % 0.75
        af = arp[int(t / 0.75) % len(arp)]
        pulse = 0.14 * math.exp(-bt * 4.2) * math.sin(2 * math.pi * af * bt)
        s2.append(env_loop(t, dur) * (pad + pulse) * 0.52)
    save_mp3(s2, "bgm_2026_cyber_pulse.mp3")

    # 3. 1987 Golden Morning Street (90s) — Warm G major nostalgic acoustic pluck & soft strings
    dur = 90.0
    s3 = []
    g_chords = [
        (98.00, [196.0, 246.94, 293.66, 392.0]),   # G
        (73.42, [220.0, 293.66, 369.99, 440.0]),   # D/F#
        (82.41, [196.0, 246.94, 329.63, 392.0]),   # Em7
        (65.41, [196.0, 261.63, 329.63, 392.0]),   # Cadd9
    ]
    for i in range(int(SR * dur)):
        t = i / SR
        bass_f, arp_list = g_chords[int(t / 4.0) % len(g_chords)]
        warm_bass = 0.25 * math.sin(2 * math.pi * bass_f * t) + 0.10 * math.sin(2 * math.pi * bass_f * 2 * t)
        step_dt = t % 0.5
        nf = arp_list[int(t / 0.5) % len(arp_list)]
        pluck = (
            0.22 * math.sin(2 * math.pi * nf * step_dt)
            + 0.11 * math.sin(2 * math.pi * nf * 2 * step_dt) * math.exp(-step_dt * 4.0)
        ) * math.exp(-step_dt * 3.0)
        s3.append(env_loop(t, dur) * (warm_bass * 0.8 + pluck) * 0.50)
    save_mp3(s3, "bgm_1987_morning.mp3")

    # 4. 1994 Amber Autumn & Family Warmth (96s) — Warm F major / Dm7 emotional cinema piano & cello
    dur = 96.0
    s4 = []
    f_chords = [
        (87.31, [261.63, 349.23, 440.0, 523.25]),  # Fmaj7
        (65.41, [246.94, 329.63, 392.0, 493.88]),  # C/E
        (73.42, [220.00, 293.66, 349.23, 440.0]),  # Dm7
        (58.27, [233.08, 293.66, 349.23, 440.0]),  # Bbmaj7
    ]
    for i in range(int(SR * dur)):
        t = i / SR
        cf, notes4 = f_chords[int(t / 5.0) % len(f_chords)]
        cello = (
            0.28 * math.sin(2 * math.pi * cf * t)
            + 0.14 * math.sin(2 * math.pi * cf * 2 * t)
            + 0.06 * math.sin(2 * math.pi * cf * 3 * t)
        ) * (0.72 + 0.28 * math.sin(t * 0.5))
        ndt = t % 1.25
        nf = notes4[int(t / 1.25) % len(notes4)]
        rhodes = 0.20 * soft_piano(nf, ndt)
        s4.append(env_loop(t, dur) * (cello + rhodes) * 0.52)
    save_mp3(s4, "bgm_1994_amber_home.mp3")


if __name__ == "__main__":
    synth_all()
