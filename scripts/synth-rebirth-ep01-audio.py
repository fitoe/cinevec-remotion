#!/usr/bin/env python3
"""
Synthesizes complete Episode 1 (Shots 01-24: Prologue 2009 + Act 1 2026 + Act 2 1987 + Act 3 1994)
multi-voice Chinese neural TTS tracks via edge-tts + procedural foley SFX, probes exact durations via ffprobe,
and outputs src/audio/rebirth-ep01-timings.json.
Reuses existing pilot MP3s where identical to save time.
"""
import asyncio
import json
import math
import os
import shutil
import struct
import subprocess
import wave
import edge_tts

ROOT = r"C:\Users\imjzq\Projects\cinevec-remotion"
PILOT_DIR = os.path.join(ROOT, "public", "audio", "rebirth")
OUT_DIR = os.path.join(ROOT, "public", "audio", "rebirth_ep01")
TIMING_PATH = os.path.join(ROOT, "src", "audio", "rebirth-ep01-timings.json")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(TIMING_PATH), exist_ok=True)

FPS = 24

REUSE_MAP = {
    "ep1_p02_supplier": "rb_p02_supplier",
    "ep1_p02_akun": "rb_p02_akun",
    "ep1_p03_finance": "rb_p03_finance",
    "ep1_p04_akun": "rb_p04_akun",
    "ep1_s10_akun1": "rb_tA01_akun",
    "ep1_s10_auntie": "rb_tA02_auntie",
    "ep1_s10_akun2": "rb_tA03_akun",
    "ep1_s10_girl": "rb_tA03_girl",
}

DIALOGUE_CUES = [
    # Act 00 · Prologue (reused from pilot)
    {"id": "ep1_p02_supplier", "speaker": "供应商（电话）", "voice": "zh-CN-YunjianNeural", "rate": "+12%", "pitch": "+0Hz", "phone_filter": True, "text": "焜总，老板联系上了吗？供应商说明天见不到货款，就过来搬设备！"},
    {"id": "ep1_p02_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+2%", "pitch": "-3Hz", "text": "什么焜总？我就是个打工的！"},
    {"id": "ep1_p03_finance", "speaker": "财务", "voice": "zh-CN-XiaoxiaoNeural", "rate": "+12%", "pitch": "+2Hz", "text": "焜总！老板出国了！公司现在归你管！"},
    {"id": "ep1_p04_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "-8%", "pitch": "-4Hz", "text": "我不是重生回来发财的吗？"},

    # Act 01 · 2026 Hangzhou Office
    {"id": "ep1_s03_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+0%", "pitch": "-2Hz", "text": "姿本论重启才一个多月，关注比以前积累的还多。这AI是真有点东西。"},
    {"id": "ep1_s04_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+2%", "pitch": "-2Hz", "text": "说得好像回到过去，钱就会自己往口袋里钻。"},
    {"id": "ep1_s05_akun", "speaker": "阿焜（旁白）", "voice": "zh-CN-YunxiNeural", "rate": "-6%", "pitch": "-3Hz", "text": "我也想知道，带着今天的经验回到过去，医美到底有多好做。"},
    {"id": "ep1_s06_sys", "speaker": "系统", "voice": "zh-CN-YunyangNeural", "rate": "-6%", "pitch": "-6Hz", "text": "重生体验已开启。保留未来行业记忆。请选择初始年代。"},
    {"id": "ep1_s06_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+6%", "pitch": "+0Hz", "text": "还有这好事？给我来个最早的！1987！"},

    # Act 02 · 1987 Provincial City
    {"id": "ep1_s09_akun", "speaker": "阿焜（旁白）", "voice": "zh-CN-YunxiNeural", "rate": "+0%", "pitch": "-2Hz", "text": "1987年。传说中遍地是机会的年代。懂点未来，应该能横着走吧？"},
    {"id": "ep1_s10_akun1", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+0%", "pitch": "-2Hz", "text": "大姐，想不想让自己年轻十岁？"},
    {"id": "ep1_s10_auntie", "speaker": "大姐", "voice": "zh-CN-XiaoyiNeural", "rate": "+4%", "pitch": "-5Hz", "text": "我家有镜子。"},
    {"id": "ep1_s10_akun2", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+6%", "pitch": "-2Hz", "text": "了解一下医疗美容？双眼皮、隆鼻、面部年轻化，将来可火了！"},
    {"id": "ep1_s10_girl", "speaker": "姑娘", "voice": "zh-CN-XiaoxiaoNeural", "rate": "+8%", "pitch": "+4Hz", "text": "医疗什么？"},
    {"id": "ep1_s11_barber", "speaker": "理发店主", "voice": "zh-CN-YunjianNeural", "rate": "+4%", "pitch": "-4Hz", "text": "我这儿剪头发两块钱，人家还嫌贵。你张嘴就要几百块？那你去以后卖吧。"},
    {"id": "ep1_s12_doc", "speaker": "整形医生", "voice": "zh-CN-YunyangNeural", "rate": "-6%", "pitch": "-5Hz", "text": "我们科室做烧伤修复和畸形重建。这是一门医学，先把能安全做什么弄清楚。"},
    {"id": "ep1_s14_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "-8%", "pitch": "-4Hz", "text": "我知道以后客户有多少，可现在上哪儿找第一个？"},
    {"id": "ep1_s15_crowd", "speaker": "路人", "voice": "zh-CN-YunjianNeural", "rate": "+8%", "pitch": "+2Hz", "text": "看病得去医院啊，你有执照吗？这到底是医生，还是算命的？"},
    {"id": "ep1_s16_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+2%", "pitch": "-2Hz", "text": "这一局，市场教育期太早。往后调七年！"},

    # Act 03 · 1994 Southern City
    {"id": "ep1_s17_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+6%", "pitch": "+0Hz", "text": "这回对了！终于有人知道医美了！"},
    {"id": "ep1_s18_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+4%", "pitch": "-2Hz", "text": "爸，把积蓄借我开医美机构，几年后咱们就翻身！原来工作？辞了。"},
    {"id": "ep1_s19_father", "speaker": "父亲", "voice": "zh-CN-YunjianNeural", "rate": "+6%", "pitch": "-8Hz", "text": "辞了？你连手术都不会，还想开医院？"},
    {"id": "ep1_s19_mother", "speaker": "母亲", "voice": "zh-CN-XiaoyiNeural", "rate": "-6%", "pitch": "-3Hz", "text": "要不先去找个正经工作？"},
    {"id": "ep1_s20_inv", "speaker": "投资人", "voice": "zh-CN-YunyangNeural", "rate": "-2%", "pitch": "-3Hz", "text": "我问三个问题：医生从哪里找？机构怎么审批？一个月能来多少付钱的客户？"},
    {"id": "ep1_s22_akun", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "-6%", "pitch": "-3Hz", "text": "我拿着未来三十年的答案，竟然连启动资金都弄不到？"},
    {"id": "ep1_s24_akun1", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+4%", "pitch": "-2Hz", "text": "不行，这一局输在起点！再往后推三年，顺便给我一笔启动资金！"},
    {"id": "ep1_s24_sys", "speaker": "系统", "voice": "zh-CN-YunyangNeural", "rate": "-4%", "pitch": "-6Hz", "text": "新手礼包已追加。"},
    {"id": "ep1_s24_akun2", "speaker": "阿焜", "voice": "zh-CN-YunxiNeural", "rate": "+2%", "pitch": "+0Hz", "text": "这还差不多！有了钱，我总能成功吧？"},
]


def probe_dur(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        text=True,
    ).strip()
    return float(out)


def copy_or_reuse_sfx():
    sfx_out = {}
    for name in ["sfx_watch_three_ticks", "sfx_landline_ring", "sfx_bicycle_bell"]:
        src = os.path.join(PILOT_DIR, f"{name}.mp3")
        dst = os.path.join(OUT_DIR, f"{name}.mp3")
        shutil.copy2(src, dst)
        d = probe_dur(dst)
        sfx_out[name] = {
            "id": name,
            "file": f"audio/rebirth_ep01/{name}.mp3",
            "durationSec": round(d, 3),
            "frames": int(math.ceil(d * FPS)),
        }
    return sfx_out


async def synth_dialogue():
    results = []
    for c in DIALOGUE_CUES:
        final_mp3 = os.path.join(OUT_DIR, f"{c['id']}.mp3")
        reuse_id = REUSE_MAP.get(c["id"])
        if reuse_id:
            src = os.path.join(PILOT_DIR, f"{reuse_id}.mp3")
            if os.path.exists(src):
                shutil.copy2(src, final_mp3)
                d = probe_dur(final_mp3)
                results.append({"id": c["id"], "speaker": c["speaker"], "text": c["text"], "file": f"audio/rebirth_ep01/{c['id']}.mp3", "durationSec": round(d, 3), "frames": int(math.ceil(d * FPS))})
                continue

        raw_mp3 = os.path.join(OUT_DIR, f"{c['id']}_raw.mp3")
        comm = edge_tts.Communicate(c["text"], c["voice"], rate=c["rate"], pitch=c["pitch"])
        await comm.save(raw_mp3)
        if os.path.exists(final_mp3):
            os.remove(final_mp3)
        os.replace(raw_mp3, final_mp3)
        d = probe_dur(final_mp3)
        results.append({"id": c["id"], "speaker": c["speaker"], "text": c["text"], "file": f"audio/rebirth_ep01/{c['id']}.mp3", "durationSec": round(d, 3), "frames": int(math.ceil(d * FPS))})
        print(f"  [TTS] {c['id']} ({c['speaker']}): {d:.2f}s ({int(math.ceil(d * FPS))}f)")
    return results


async def main():
    print("[RebirthEP01Audio] Synthesizing 28 multi-voice Chinese cues...")
    dialogue = await synth_dialogue()
    sfx = copy_or_reuse_sfx()
    with open(TIMING_PATH, "w", encoding="utf-8") as f:
        json.dump({"fps": FPS, "dialogue": {d["id"]: d for d in dialogue}, "sfx": sfx}, f, ensure_ascii=False, indent=2)
    print(f"[RebirthEP01Audio] Wrote timings -> {TIMING_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
