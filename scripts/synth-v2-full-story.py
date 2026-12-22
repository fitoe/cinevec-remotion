#!/usr/bin/env python3
"""
Synthesizes complete 1857 Brothers Grimm Snow White V2 (Prologue + Chapters 1-7)
multi-voice Chinese neural TTS tracks via edge-tts and probes exact durations via ffprobe.
"""
import asyncio
import json
import os
import subprocess
import edge_tts

ROOT = r"C:\Users\imjzq\Projects\cinevec-remotion"
OUT_DIR = os.path.join(ROOT, "public", "audio", "v2")
TIMING_PATH = os.path.join(ROOT, "src", "audio", "snowwhite-v2-timings.json")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(TIMING_PATH), exist_ok=True)

FPS = 24

CUES = [
    # Prologue: 《乌木窗三滴血》
    {"id": "v2_p1", "chapter": 0, "speaker": "生母王后", "voice": "zh-CN-XiaoyiNeural", "rate": "-10%", "pitch": "+1Hz",
     "text": "但愿我能有一个孩子，肌肤如雪一般洁白，双唇如血一般鲜红，乌发如这乌木窗框一般漆黑。"},
    {"id": "v2_p2", "chapter": 0, "speaker": "旁白", "voice": "zh-CN-YunjianNeural", "rate": "-6%", "pitch": "-2Hz",
     "text": "白雪如愿降生，生母却随冬雪消逝。一年后，虚荣的新皇后踏入了王宫。"},

    # Chapter 1: 《魔镜与野猪心》
    {"id": "v2_c1_q1", "chapter": 1, "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-6%", "pitch": "-4Hz",
     "text": "魔镜啊魔镜，告诉我，这片国度里最美的女人是谁？"},
    {"id": "v2_c1_m1", "chapter": 1, "speaker": "魔镜", "voice": "zh-CN-YunyangNeural", "rate": "-10%", "pitch": "-6Hz",
     "text": "王后啊，您固然美艳动人，可七岁的白雪公主，比您美上一千倍。"},
    {"id": "v2_c1_q2", "chapter": 1, "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-6%", "pitch": "-5Hz",
     "text": "猎人，把她带进幽暗密林处决，把她的肺与心装进木匣带回来！"},
    {"id": "v2_c1_sw1", "chapter": 1, "speaker": "白雪公主", "voice": "zh-CN-XiaoyiNeural", "rate": "+2%", "pitch": "+6Hz",
     "text": "求求你，好心的猎人，饶了我吧！我会跑进荒野，永远不再回王宫！"},
    {"id": "v2_c1_h1", "chapter": 1, "speaker": "皇家猎人", "voice": "zh-CN-YunxiNeural", "rate": "-6%", "pitch": "-3Hz",
     "text": "快往七座山那边跑吧，可怜的孩子！我猎一头野猪取心去向皇后交差。"},
    {"id": "v2_c1_q3", "chapter": 1, "speaker": "继母皇后", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-6%", "pitch": "-4Hz",
     "text": "很好。把这副心肝交给御厨加盐煮熟，世间最美的宝座永远属于我。"},

    # Chapter 2: 《七座山与七小矮人》
    {"id": "v2_c2_n1", "chapter": 2, "speaker": "旁白", "voice": "zh-CN-YunjianNeural", "rate": "-6%", "pitch": "-2Hz",
     "text": "白雪公主翻越七座高山，在林间发现一座亮着暖灯的小木屋，精疲力竭地睡在了第七张小床上。"},
    {"id": "v2_c2_d1", "chapter": 2, "speaker": "小矮人", "voice": "zh-CN-YunxiNeural", "rate": "+4%", "pitch": "+8Hz",
     "text": "天哪，谁坐了我的小椅子，谁吃了我的小面包？快看，床上睡着一位美丽的姑娘！"},
    {"id": "v2_c2_d2", "chapter": 2, "speaker": "小矮人", "voice": "zh-CN-YunxiNeural", "rate": "+2%", "pitch": "+7Hz",
     "text": "你安心住下吧！但切记——我们去山里挖矿时，千万不要给任何陌生人开门！"},

    # Chapter 3: 《第一次暗杀：彩色紧身丝带》
    {"id": "v2_c3_m1", "chapter": 3, "speaker": "魔镜", "voice": "zh-CN-YunyangNeural", "rate": "-8%", "pitch": "-6Hz",
     "text": "王后啊，七座山那头的小矮人家中，白雪公主依然比您美上一千倍。"},
    {"id": "v2_c3_p1", "chapter": 3, "speaker": "乔装老货郎", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-12%", "pitch": "-8Hz",
     "text": "漂亮的姑娘，看看这五彩缤纷的丝带吧！来，婆婆帮你把胸衣系得漂漂亮亮的……"},
    {"id": "v2_c3_d1", "chapter": 3, "speaker": "小矮人", "voice": "zh-CN-YunxiNeural", "rate": "+6%", "pitch": "+8Hz",
     "text": "不好！是继母皇后的毒计！快剪断这勒得死紧的丝带——公主终于喘过气来了！"},

    # Chapter 4: 《第二次暗杀：毒发梳》
    {"id": "v2_c4_p1", "chapter": 4, "speaker": "乔装老货郎", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-12%", "pitch": "-8Hz",
     "text": "再看这把翠绿雕花的发梳呀，我只给你理一理乌发——"},
    {"id": "v2_c4_d1", "chapter": 4, "speaker": "小矮人", "voice": "zh-CN-YunxiNeural", "rate": "+4%", "pitch": "+8Hz",
     "text": "毒梳刚一拔出，公主就醒了。下次无论谁敲门，都绝对不能开！"},

    # Chapter 5: 《第三次暗杀：半白半红毒苹果》
    {"id": "v2_c5_p1", "chapter": 5, "speaker": "乔装老货郎", "voice": "zh-CN-XiaoxiaoNeural", "rate": "-10%", "pitch": "-7Hz",
     "text": "怕有毒？你看，我把苹果切开，自己吃掉白色这半——红色这半送给你，多诱人啊！"},
    {"id": "v2_c5_n1", "chapter": 5, "speaker": "旁白", "voice": "zh-CN-YunjianNeural", "rate": "-8%", "pitch": "-2Hz",
     "text": "白雪刚咬下那半红苹果，便悄然倒下。小矮人们搜遍全身再无丝带与毒梳，痛哭三日无力回天。"},

    # Chapter 6: 《山巅鎏金水晶棺》
    {"id": "v2_c6_n1", "chapter": 6, "speaker": "旁白", "voice": "zh-CN-YunjianNeural", "rate": "-8%", "pitch": "-2Hz",
     "text": "因她容颜宛若安睡，小矮人们打造了一座全透明鎏金刻字水晶棺，安放在山巅日夜守候。"},

    # Chapter 7: 《树根颠簸苏醒与红铁鞋终局》
    {"id": "v2_c7_pr1", "chapter": 7, "speaker": "骑士王子", "voice": "zh-CN-YunyangNeural", "rate": "-6%", "pitch": "+1Hz",
     "text": "小矮人们，请把这水晶棺交给我吧，我发誓会像爱护生命一样珍重她。"},
    {"id": "v2_c7_n1", "chapter": 7, "speaker": "旁白", "voice": "zh-CN-YunjianNeural", "rate": "-6%", "pitch": "-2Hz",
     "text": "侍从抬棺行进时被树根猛然绊倒！剧烈一震，卡在公主喉间的毒苹果块骤然吐出，白雪睁眼苏醒！"},
    {"id": "v2_c7_sw1", "chapter": 7, "speaker": "白雪公主", "voice": "zh-CN-XiaoyiNeural", "rate": "-2%", "pitch": "+4Hz",
     "text": "我这是在哪里？谢谢你，善良的王子，还有一直守护我的小矮人们！"},
    {"id": "v2_c7_n2", "chapter": 7, "speaker": "旁白", "voice": "zh-CN-YunjianNeural", "rate": "-8%", "pitch": "-2Hz",
     "text": "盛大的阳光婚宴上，恶毒的继母被识破，踏上炽热的红铁鞋不停狂舞，终至力竭消散。从此，白雪与王子幸福相伴。"},
]


def probe_dur(mp3_path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3_path],
        text=True,
    ).strip()
    return float(out)


async def synth_one(cue: dict) -> dict:
    mp3_path = os.path.join(OUT_DIR, f"{cue['id']}.mp3")
    comm = edge_tts.Communicate(cue["text"], voice=cue["voice"], rate=cue["rate"], pitch=cue["pitch"])
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
    d = probe_dur(mp3_path)
    return {
        "id": cue["id"],
        "chapter": cue["chapter"],
        "speaker": cue["speaker"],
        "text": cue["text"],
        "audioFile": f"audio/v2/{cue['id']}.mp3",
        "durationSec": round(d, 3),
        "durationInFrames": max(24, round(d * FPS)),
    }


async def main():
    results = []
    # Run in small concurrent batches for speed
    for i in range(0, len(CUES), 4):
        batch = await asyncio.gather(*(synth_one(c) for c in CUES[i : i + 4]))
        for item in batch:
            print(f"[V2 TTS] {item['id']} (Ch{item['chapter']}): {item['durationSec']:.2f}s ({item['durationInFrames']}f)")
            results.append(item)
    with open(TIMING_PATH, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    total_s = sum(r["durationSec"] for r in results)
    print(f"[V2 TTS] Completed {len(results)} cues ({total_s:.1f}s pure speech) -> {TIMING_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
