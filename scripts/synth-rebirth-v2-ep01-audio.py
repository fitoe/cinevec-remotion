#!/usr/bin/env python3
"""
Audio-First TTS + SFX Synthesizer for 《重生之回到40年前做医美》V2 · EP01 (Shots 01–24, ZERO truncation)
Outputs:
  - public/audio/rebirth_v2/ep1v2_*.mp3
  - src/audio/rebirth-v2-ep01-timings.json
"""
import asyncio
import json
import math
import pathlib
import struct
import subprocess
import wave
import edge_tts

ROOT = pathlib.Path(r"C:\Users\imjzq\Projects\cinevec-remotion")
OUT_AUDIO = ROOT / "public" / "audio" / "rebirth_v2"
OUT_JSON = ROOT / "src" / "audio" / "rebirth-v2-ep01-timings.json"
OUT_AUDIO.mkdir(parents=True, exist_ok=True)
OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

FPS = 24

VOICES = {
    "akun": "zh-CN-YunxiNeural",
    "supplier": "zh-CN-YunjianNeural",
    "finance": "zh-CN-XiaoyiNeural",
    "sys": "zh-CN-XiaoxiaoNeural",
    "auntie": "zh-CN-XiaoxiaoNeural",
    "girl": "zh-CN-XiaoyiNeural",
    "barber": "zh-CN-YunyangNeural",
    "doctor": "zh-CN-YunjianNeural",
    "bystander1": "zh-CN-YunyangNeural",
    "bystander2": "zh-CN-YunxiaNeural",
    "father": "zh-CN-YunjianNeural",
    "mother": "zh-CN-XiaoxiaoNeural",
    "investor": "zh-CN-YunyangNeural",
}

DIALOGUE = [
    # ACT 00 · 2009 Prologue (Shots 01–02)
    ("v2_01_supplier", "supplier", "供应商（电话）", "焜总，老板联系上了吗？供应商说明天见不到货款，就过来搬设备！"),
    ("v2_01_akun", "akun", "阿焜", "什么焜总？我就是个打工的！"),
    ("v2_02_finance", "finance", "财务", "焜总！老板出国了！公司现在归你管！"),
    ("v2_02_akun", "akun", "阿焜", "我不是重生回来发财的吗？"),
    # ACT 01 · 2026 Hangzhou Office (Shots 03–08)
    ("v2_03_akun", "akun", "阿焜", "姿本论重启才一个多月，关注比以前积累的还多。这AI是真有点东西。"),
    ("v2_04_akun", "akun", "阿焜", "说得好像回到过去，钱就会自己往口袋里钻。"),
    ("v2_05_akun", "akun", "阿焜（旁白）", "我也想知道，带着今天的经验回到过去，医美到底有多好做。"),
    ("v2_06_sys", "sys", "系统", "重生体验已开启。保留未来行业记忆。请选择初始年代。"),
    ("v2_06_akun", "akun", "阿焜", "还有这好事？"),
    ("v2_07_akun", "akun", "阿焜", "给我来个最早的！1987！"),
    # ACT 02 · 1987 Street / Barbershop / Hospital (Shots 09–16)
    ("v2_09_akun", "akun", "阿焜（旁白）", "1987年。传说中遍地是机会的年代。懂点未来，应该能横着走吧？"),
    ("v2_10_akun1", "akun", "阿焜", "大姐，想不想让自己年轻十岁？"),
    ("v2_10_auntie", "auntie", "大姐", "我家有镜子。"),
    ("v2_10_akun2", "akun", "阿焜", "了解一下医疗美容？双眼皮、隆鼻、面部年轻化，将来可火了！"),
    ("v2_10_girl", "girl", "姑娘", "医疗什么？"),
    ("v2_11_akun1", "akun", "阿焜", "老板，咱俩合作。我负责医疗项目，你帮我找客户。"),
    ("v2_11_barber1", "barber", "理发店主", "我这儿剪头发两块钱，人家还嫌贵。你张嘴就要几百块，谁来？"),
    ("v2_11_akun2", "akun", "阿焜", "以后可不止几百！"),
    ("v2_11_barber2", "barber", "理发店主", "那你去以后卖吧。"),
    ("v2_12_akun", "akun", "阿焜", "医生，我开一家医疗美容机构。您负责技术，我负责市场。"),
    ("v2_12_doc1", "doctor", "整形医生", "烧伤后的修复、先天畸形、外伤后的重建。我们也开展美容整形。可你那份计划，从设备到人员，什么都没有。"),
    ("v2_13_doc2", "doctor", "整形医生", "这是一门医学。你要做生意可以，先把能安全做什么、由谁来做弄清楚。"),
    ("v2_14_akun", "akun", "阿焜", "我知道以后客户有多少，可现在上哪儿找第一个？"),
    ("v2_15_b1", "bystander1", "路人甲", "看病得去医院啊，你有执照吗？"),
    ("v2_15_b2", "bystander2", "路人乙", "这到底是医生，还是算命的？"),
    ("v2_16_akun", "akun", "阿焜", "这一局，市场教育期太早。往后调七年！"),
    # ACT 03 · 1994 Southern City (Shots 17–24)
    ("v2_17_akun", "akun", "阿焜", "这回对了！终于有人知道医美了！"),
    ("v2_18_akun1", "akun", "阿焜", "爸，我准备开一家医疗美容机构。你们把积蓄先借我，几年以后，咱们家就翻身了！"),
    ("v2_18_father1", "father", "父亲", "你原来那个工作呢？"),
    ("v2_18_akun2", "akun", "阿焜", "辞了。"),
    ("v2_18_father2", "father", "父亲", "辞了？！"),
    ("v2_19_father1", "father", "父亲", "好好的单位不待，你跑去给人割双眼皮？你会做手术吗？"),
    ("v2_19_akun", "akun", "阿焜", "我不做手术，我负责经营！"),
    ("v2_19_father2", "father", "父亲", "你连手术都不会，还想开医院？"),
    ("v2_19_mother", "mother", "母亲", "要不先去找个正经工作？"),
    ("v2_20_akun", "akun", "阿焜", "再过二十年，医美行业一定会发展得很快。"),
    ("v2_20_inv", "investor", "投资人", "你说的我能听懂。那我问三个问题：医生从哪里找？机构怎么审批？一个月能来多少付钱的客户？"),
    ("v2_21_akun", "akun", "阿焜", "场地要钱，设备要钱，医生也要钱……"),
    ("v2_22_akun", "akun", "阿焜", "我拿着未来三十年的答案，竟然连启动资金都弄不到？"),
    ("v2_24_akun1", "akun", "阿焜", "不行，这一局输在起点！再往后推三年，顺便给我一笔启动资金！"),
    ("v2_24_sys", "sys", "系统", "新手礼包已追加。"),
    ("v2_24_akun2", "akun", "阿焜", "这还差不多！"),
]


def probe_duration(path: pathlib.Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    return float(out)


def write_wav_as_mp3(wav_path: pathlib.Path, mp3_path: pathlib.Path):
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path), "-codec:a", "libmp3lame", "-qscale:a", "4", str(mp3_path)],
        check=True,
    )
    wav_path.unlink(missing_ok=True)


def synth_sfx():
    sr = 24000
    items = {}

    def make_tone(name: str, dur: float, fn):
        wav_p = OUT_AUDIO / f"{name}.wav"
        mp3_p = OUT_AUDIO / f"{name}.mp3"
        n = int(sr * dur)
        with wave.open(str(wav_p), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            buf = bytearray()
            for i in range(n):
                v = max(-1.0, min(1.0, fn(i / sr)))
                buf += struct.pack("<h", int(v * 26000))
            wf.writeframes(buf)
        write_wav_as_mp3(wav_p, mp3_p)
        d = probe_duration(mp3_p)
        items[name] = {"id": name, "file": f"audio/rebirth_v2/{name}.mp3", "durationSec": round(d, 3), "frames": math.ceil(d * FPS)}

    # 3 crisp metallic watch ticks
    make_tone("sfx_watch_three_ticks", 2.8, lambda t: sum(
        math.sin(2 * math.pi * 1680 * (t - k)) * math.exp(-(t - k) * 28) * 0.85
        for k in (0.15, 0.95, 1.75) if t >= k
    ))
    # Old landline double ring
    make_tone("sfx_landline_ring", 2.4, lambda t: (
        (math.sin(2 * math.pi * 440 * t) + math.sin(2 * math.pi * 480 * t)) * 0.42
        * (0.7 + 0.3 * math.sin(2 * math.pi * 18 * t))
        if (0.1 <= t <= 0.9 or 1.2 <= t <= 2.0) else 0.0
    ))
    # 1987 bicycle bell
    make_tone("sfx_bicycle_bell", 1.4, lambda t: (
        (math.sin(2 * math.pi * 2450 * t) + 0.5 * math.sin(2 * math.pi * 3920 * t))
        * math.exp(-t * 4.5) * (0.8 if t < 0.18 else 0.65)
    ))
    return items


async def main():
    dialogue_map = {}
    for cid, vkey, speaker, text in DIALOGUE:
        mp3_p = OUT_AUDIO / f"{cid}.mp3"
        rate = "+4%" if vkey != "sys" else "-4%"
        if not (mp3_p.exists() and mp3_p.stat().st_size > 1500):
            voice = VOICES[vkey]
            for attempt in range(3):
                try:
                    comm = edge_tts.Communicate(text, voice, rate=rate)
                    await comm.save(str(mp3_p))
                    break
                except Exception as exc:
                    if attempt == 2:
                        raise
                    print(f"  [RETRY {attempt + 1}] {cid} ({voice}): {exc}")
                    await asyncio.sleep(1.5)
        d = probe_duration(mp3_p)
        dialogue_map[cid] = {
            "id": cid,
            "speaker": speaker,
            "text": text,
            "file": f"audio/rebirth_v2/{cid}.mp3",
            "durationSec": round(d, 3),
            "frames": math.ceil(d * FPS),
        }
        print(f"  [TTS] {cid}: {d:.2f}s ({math.ceil(d * FPS)}f)")

    sfx_map = synth_sfx()
    OUT_JSON.write_text(json.dumps({"fps": FPS, "dialogue": dialogue_map, "sfx": sfx_map}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[DONE] Wrote {OUT_JSON} ({len(dialogue_map)} dialogue + {len(sfx_map)} sfx)")


if __name__ == "__main__":
    asyncio.run(main())
