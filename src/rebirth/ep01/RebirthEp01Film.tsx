import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { CinemaOpticsLayer } from "@cinevec/engine";
import timings from "../../audio/rebirth-ep01-timings.json";
import { AkunPuppet, Finance2009Puppet, Auntie1987Puppet, YoungWomen1987Puppet } from "../ComicPuppets";
import { Stage2009ClinicNight, Stage1987StreetMorning } from "../ComicStages";
import { EcuPocketWatch, EcuLandlineRefunds2009, EcuMirrorGraying } from "../ComicECUs";
import { SupportPuppet } from "./Ep01Puppets";
import {
  Stage2026OfficeNight,
  Stage1987Barbershop,
  Stage1987Hospital,
  Stage1994Street,
  Stage1994Dinner,
  Stage1994Teahouse,
  Stage1994Park,
  Stage1994HallwayMidnight,
} from "./Ep01Stages";
import { EcuWechat2026, EcuBrokenPencilChart, EcuFatherNoteColdRice } from "./Ep01ECUs";

export const EP01_FPS = 24;
const FADE_T = 12;

const dl = timings.dialogue;
const sx = timings.sfx;

// Audio-First Shot Durations (frames @ 24fps) — 24 complete shots across Acts 00–03
export const EP01_SHOT_DURS = {
  s01: 72,
  s02_phone: dl.ep1_p02_supplier.frames + dl.ep1_p02_akun.frames + 24,
  s02_fin: dl.ep1_p03_finance.frames + 20,
  s02_mir: dl.ep1_p04_akun.frames + 32,
  s02_watch: 118,

  s03: dl.ep1_s03_akun.frames + 22,
  s04: dl.ep1_s04_akun.frames + 28,
  s05: dl.ep1_s05_akun.frames + 20,
  s06: dl.ep1_s06_sys.frames + dl.ep1_s06_akun.frames + 26,

  s09: dl.ep1_s09_akun.frames + 20,
  s10a: dl.ep1_s10_akun1.frames + 18,
  s10b: dl.ep1_s10_auntie.frames + 18,
  s10c: dl.ep1_s10_akun2.frames + dl.ep1_s10_girl.frames + 24,
  s11: dl.ep1_s11_barber.frames + 24,
  s12: dl.ep1_s12_doc.frames + 24,
  s14: dl.ep1_s14_akun.frames + 28,
  s15: dl.ep1_s15_crowd.frames + 20,
  s16: dl.ep1_s16_akun.frames + 34,

  s17: dl.ep1_s17_akun.frames + 20,
  s18: dl.ep1_s18_akun.frames + 18,
  s19: dl.ep1_s19_father.frames + dl.ep1_s19_mother.frames + 26,
  s20: dl.ep1_s20_inv.frames + 26,
  s22: dl.ep1_s22_akun.frames + 26,
  s23: 78, // Silent emotional beat: father's note + cold rice
  s24: dl.ep1_s24_akun1.frames + dl.ep1_s24_sys.frames + dl.ep1_s24_akun2.frames + 42,
};

const ORDER: [keyof typeof EP01_SHOT_DURS, boolean][] = [
  ["s01", false], ["s02_phone", false], ["s02_fin", false], ["s02_mir", false], ["s02_watch", false],
  ["s03", true], ["s04", false], ["s05", false], ["s06", false],
  ["s09", true], ["s10a", false], ["s10b", false], ["s10c", false], ["s11", false], ["s12", false], ["s14", false], ["s15", false], ["s16", false],
  ["s17", true], ["s18", false], ["s19", false], ["s20", false], ["s22", false], ["s23", false], ["s24", false],
];

export const REBIRTH_EP01_FRAMES =
  ORDER.reduce((acc, [k, hasFade]) => acc + EP01_SHOT_DURS[k] - (hasFade ? FADE_T : 0), 0);

const START: Record<string, number> = {};
{
  let cur = 0;
  for (const [k, hasFade] of ORDER) {
    if (hasFade) cur -= FADE_T;
    START[k] = cur;
    cur += EP01_SHOT_DURS[k];
  }
}

// Full-bleed 16:9 production framing (no black letterbox bars or corner scene labels per @cinevec/engine v1.1.0)
const Letterbox: React.FC<{ badge?: string; color?: string; fact?: string }> = ({ fact }) =>
  fact ? (
    <div style={{ position: "absolute", top: 18, right: 28, zIndex: 25, background: "rgba(5,8,15,0.68)", padding: "4px 12px", borderRadius: 4, color: "#CBD5E1", fontSize: 12, fontFamily: "Microsoft YaHei" }}>
      {fact}
    </div>
  ) : null;

const SubBar: React.FC<{ speaker: string; text: string }> = ({ speaker, text }) => (
  <div style={{ position: "absolute", bottom: 22, left: 72, right: 72, zIndex: 30, textAlign: "center", fontFamily: "Microsoft YaHei", pointerEvents: "none" }}>
    <span style={{ display: "inline-block", padding: "4px 14px", color: "#F8FAFC", fontSize: 23, fontWeight: 700, letterSpacing: 0.6, textShadow: "0 2px 8px rgba(0,0,0,0.96), 0 0 3px rgba(0,0,0,0.95)" }}>
      <span style={{ color: "#7DD3FC", marginRight: 10, fontSize: 18 }}>{speaker}</span>
      {text}
    </span>
  </div>
);

export const RebirthEp01Film: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const mkShot = (key: keyof typeof EP01_SHOT_DURS, node: (f: number, t: number) => React.ReactNode) => {
    const Comp: React.FC = () => {
      const f = useCurrentFrame();
      return <AbsoluteFill>{node(f, f / EP01_FPS)}</AbsoluteFill>;
    };
    return <TransitionSeries.Sequence key={key} durationInFrames={EP01_SHOT_DURS[key]}><Comp /></TransitionSeries.Sequence>;
  };

  const dialogueTracks = [
    { from: START.s02_phone + 4, cue: dl.ep1_p02_supplier },
    { from: START.s02_phone + 8 + dl.ep1_p02_supplier.frames, cue: dl.ep1_p02_akun },
    { from: START.s02_fin + 8, cue: dl.ep1_p03_finance },
    { from: START.s02_mir + 10, cue: dl.ep1_p04_akun },
    { from: START.s03 + 8, cue: dl.ep1_s03_akun },
    { from: START.s04 + 8, cue: dl.ep1_s04_akun },
    { from: START.s05 + 8, cue: dl.ep1_s05_akun },
    { from: START.s06 + 6, cue: dl.ep1_s06_sys },
    { from: START.s06 + 12 + dl.ep1_s06_sys.frames, cue: dl.ep1_s06_akun },
    { from: START.s09 + 8, cue: dl.ep1_s09_akun },
    { from: START.s10a + 6, cue: dl.ep1_s10_akun1 },
    { from: START.s10b + 6, cue: dl.ep1_s10_auntie },
    { from: START.s10c + 6, cue: dl.ep1_s10_akun2 },
    { from: START.s10c + 12 + dl.ep1_s10_akun2.frames, cue: dl.ep1_s10_girl },
    { from: START.s11 + 8, cue: dl.ep1_s11_barber },
    { from: START.s12 + 8, cue: dl.ep1_s12_doc },
    { from: START.s14 + 8, cue: dl.ep1_s14_akun },
    { from: START.s15 + 6, cue: dl.ep1_s15_crowd },
    { from: START.s16 + 8, cue: dl.ep1_s16_akun },
    { from: START.s17 + 8, cue: dl.ep1_s17_akun },
    { from: START.s18 + 6, cue: dl.ep1_s18_akun },
    { from: START.s19 + 6, cue: dl.ep1_s19_father },
    { from: START.s19 + 12 + dl.ep1_s19_father.frames, cue: dl.ep1_s19_mother },
    { from: START.s20 + 8, cue: dl.ep1_s20_inv },
    { from: START.s22 + 8, cue: dl.ep1_s22_akun },
    { from: START.s24 + 6, cue: dl.ep1_s24_akun1 },
    { from: START.s24 + 12 + dl.ep1_s24_akun1.frames, cue: dl.ep1_s24_sys },
    { from: START.s24 + 18 + dl.ep1_s24_akun1.frames + dl.ep1_s24_sys.frames, cue: dl.ep1_s24_akun2 },
  ];

  const sfxTracks = [
    { from: START.s01 + 4, cue: sx.sfx_landline_ring, vol: 0.72 },
    { from: START.s02_watch + 4, cue: sx.sfx_watch_three_ticks, vol: 0.9 },
    { from: START.s06 + 6, cue: sx.sfx_watch_three_ticks, vol: 0.55 },
    { from: START.s09 + 2, cue: sx.sfx_bicycle_bell, vol: 0.6 },
    { from: START.s16 + dl.ep1_s16_akun.frames + 4, cue: sx.sfx_watch_three_ticks, vol: 0.75 },
    { from: START.s24 + dl.ep1_s24_akun1.frames + dl.ep1_s24_sys.frames + 8, cue: sx.sfx_watch_three_ticks, vol: 0.85 },
  ];

  return (
    <AbsoluteFill style={{ background: "#05080F" }}>
      <CinemaOpticsLayer
        frame={globalFrame}
        lut="noir_gothic"
        grain={0.055}
        godRays={0.32}
        lightX={640}
        lightY={90}
        rayColor="#8ed4ff"
        halationColor="#ffb86c"
        halation={0.26}
        anamorphicFlare={0.18}
        flareColor="#62d2ff"
        vignette={0.44}
        bokehCount={10}
      >
        <TransitionSeries>
        {/* ACT 00 · PROLOGUE (2009) */}
        {mkShot("s01", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuLandlineRefunds2009 t={t} /></svg><Letterbox badge="序幕 · 2009年 凌晨两点" color="#B8D4E3" /></>)}
        {mkShot("s02_phone", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage2009ClinicNight t={t} /><AkunPuppet era="2009_night" pose="phone_hold" t={t} x={540} y={505} scale={1.36} grayTemple={0.35} speaking={f > dl.ep1_p02_supplier.frames + 8} /><rect x={120} y={505} width={760} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} /><rect x={120} y={505} width={760} height={18} fill="#2F4661" stroke="#0E1A33" strokeWidth={2.5} /></svg><Letterbox badge="序幕 · 2009年 凌晨两点" color="#B8D4E3" /></>)}
        {mkShot("s02_fin", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage2009ClinicNight t={t} doorOpen={interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" })} /><AkunPuppet era="2009_night" pose="phone_hold" t={t} x={390} y={505} scale={1.25} grayTemple={0.45} /><rect x={120} y={505} width={520} height={155} fill="#1E2F44" stroke="#0E1A33" strokeWidth={3} /><Finance2009Puppet t={t} x={interpolate(f, [0, 20], [1040, 820], { extrapolateRight: "clamp" })} y={575} scale={1.28} speaking={f > 8} /></svg><Letterbox badge="序幕 · 2009年 凌晨两点" color="#B8D4E3" /></>)}
        {mkShot("s02_mir", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuMirrorGraying t={t} grayStart={0.25} speaking={f > 10} /></svg><Letterbox badge="序幕 · 2009年 凌晨两点" color="#B8D4E3" /></>)}
        {mkShot("s02_watch", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuPocketWatch t={t} showTitle /></svg><Letterbox badge="《重生之回到40年前做医美》第一集" color="#38BDF8" /></>)}

        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

        {/* ACT 01 · 2026 HANGZHOU OFFICE */}
        {mkShot("s03", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage2026OfficeNight t={t} /><AkunPuppet era="2009_night" pose="calm" t={t} x={480} y={505} scale={1.32} speaking={f > 8} /><rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} /></svg><Letterbox badge="第一幕 · 2026年 杭州 · 现代办公室" color="#38BDF8" /></>)}
        {mkShot("s04", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuWechat2026 t={t} /><text x={640} y={156} textAnchor="middle" fill="#0E1A33" fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">医美行业交流群 (386)</text><text x={498} y={252} fill="#0E1A33" fontSize={17} fontFamily="Microsoft YaHei">今年医美真的太难做了。</text><text x={498} y={354} fill="#0E1A33" fontSize={17} fontFamily="Microsoft YaHei">以前随便开个店都赚钱。</text><text x={498} y={456} fill="#0E1A33" fontSize={17} fontFamily="Microsoft YaHei">早十几年入行早财富自由了。</text></svg><Letterbox badge="第一幕 · 2026年 微信群" color="#38BDF8" /></>)}
        {mkShot("s05", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage2026OfficeNight t={t + 3} /><AkunPuppet era="2009_night" pose="rub_forehead" t={t} x={480} y={505} scale={1.32} speaking={f > 8} /><rect x={140} y={505} width={1000} height={160} fill="#14233B" stroke="#0E1A33" strokeWidth={3} /></svg><Letterbox badge="第一幕 · 2026年 深夜" color="#38BDF8" /></>)}
        {mkShot("s06", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuPocketWatch t={t} showTitle={false} /><text x={640} y={150} textAnchor="middle" fill="#7DD3FC" fontSize={26} fontWeight={800} fontFamily="Microsoft YaHei" letterSpacing={6}>1987   1994   1997   2002   2009</text></svg><Letterbox badge="第一幕 · 怀表开启 · 选择 1987" color="#38BDF8" /></>)}

        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

        {/* ACT 02 · 1987 PROVINCIAL CITY */}
        {mkShot("s09", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987StreetMorning t={t} /><AkunPuppet era="1987" pose="confident_offer" t={t} x={520} y={588} scale={1.22} /></svg><Letterbox badge="第二幕 · 1987年 省会老街" color="#C8B078" fact="史实字幕：1987年中国修复重建外科相关学术组织筹备" /></>)}
        {mkShot("s10a", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987StreetMorning t={t} /><AkunPuppet era="1987" pose="confident_offer" t={t} x={430} y={588} scale={1.26} speaking={f > 6} /><Auntie1987Puppet t={t} x={790} y={588} scale={1.22} waving={false} /></svg><Letterbox badge="第二幕 · 1987年 街头" color="#C8B078" /></>)}
        {mkShot("s10b", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987StreetMorning t={t + 4} /><AkunPuppet era="1987" pose="awkward_freeze" t={t} x={360} y={592} scale={1.32} /><Auntie1987Puppet t={t} x={740 + interpolate(f, [20, 62], [0, 120], { extrapolateLeft: "clamp" })} y={590} scale={1.3} waving speaking={f > 6} /></svg><Letterbox badge="第二幕 · 1987年 街头" color="#C8B078" /></>)}
        {mkShot("s10c", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987StreetMorning t={t + 7} /><AkunPuppet era="1987" pose="talk_urgent" t={t} x={410} y={588} scale={1.26} speaking={f < dl.ep1_s10_akun2.frames} /><YoungWomen1987Puppet t={t} x={810 + interpolate(f, [dl.ep1_s10_akun2.frames, EP01_SHOT_DURS.s10c], [0, 160], { extrapolateLeft: "clamp" })} y={588} scale={1.24} speaking={f >= dl.ep1_s10_akun2.frames} /></svg><Letterbox badge="第二幕 · 1987年 街头" color="#C8B078" /></>)}
        {mkShot("s11", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987Barbershop t={t} /><AkunPuppet era="1987" pose="awkward_freeze" t={t} x={430} y={540} scale={1.28} /><SupportPuppet role="barber_1987" t={t} x={810} y={540} scale={1.28} speaking={f > 8} mood="worried" /></svg><Letterbox badge="第二幕 · 1987年 理发店" color="#C8B078" /></>)}
        {mkShot("s12", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987Hospital t={t} /><AkunPuppet era="1987" pose="awkward_freeze" t={t} x={430} y={565} scale={1.28} /><SupportPuppet role="doctor_1987" t={t} x={810} y={565} scale={1.28} speaking={f > 8} /></svg><Letterbox badge="第二幕 · 1987年 医院走廊" color="#9BA8A2" /></>)}
        {mkShot("s14", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuBrokenPencilChart t={t} /></svg><Letterbox badge="第二幕 · 1987年 夜晚出租屋" color="#C8B078" /></>)}
        {mkShot("s15", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1987StreetMorning t={t + 12} /><AkunPuppet era="1987" pose="awkward_freeze" t={t} x={420} y={588} scale={1.28} /><SupportPuppet role="bystander_1987" t={t} x={800} y={588} scale={1.25} speaking={f > 6} mood="worried" /></svg><Letterbox badge="第二幕 · 1987年 街头围观" color="#C8B078" /></>)}
        {mkShot("s16", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuPocketWatch t={t} showTitle={false} /><text x={640} y={160} textAnchor="middle" fill="#7DD3FC" fontSize={32} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={4}>1987  →  1994</text></svg><Letterbox badge="第二幕 → 调表前往 1994" color="#38BDF8" /></>)}

        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_T })} />

        {/* ACT 03 · 1994 SOUTHERN CITY */}
        {mkShot("s17", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1994Street t={t} /><AkunPuppet era="1987" pose="confident_offer" t={t} x={520} y={585} scale={1.26} speaking={f > 8} /></svg><Letterbox badge="第三幕 · 1994年 南方城市" color="#D99B43" fact="史实字幕：1994年《医疗机构基本标准（试行）》发布" /></>)}
        {mkShot("s18", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1994Dinner t={t} /><AkunPuppet era="2009_night" pose="talk_urgent" t={t} x={410} y={525} scale={1.24} speaking={f > 6} /><SupportPuppet role="father_1994" t={t} x={720} y={525} scale={1.22} mood="worried" /><SupportPuppet role="mother_1994" t={t} x={920} y={525} scale={1.18} mood="worried" /><rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke="#0E1A33" strokeWidth={3} /></svg><Letterbox badge="第三幕 · 1994年 家庭饭桌" color="#D99B43" /></>)}
        {mkShot("s19", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1994Dinner t={t + 3} /><SupportPuppet role="father_1994" t={t} x={500} y={530} scale={1.34} speaking={f < dl.ep1_s19_father.frames + 8} mood="shock" /><SupportPuppet role="mother_1994" t={t} x={820} y={530} scale={1.26} speaking={f >= dl.ep1_s19_father.frames + 10} mood="worried" /><rect x={220} y={505} width={840} height={155} fill="#5E4023" stroke="#0E1A33" strokeWidth={3} /></svg><Letterbox badge="第三幕 · 1994年 家庭饭桌" color="#D99B43" /></>)}
        {mkShot("s20", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1994Teahouse t={t} /><AkunPuppet era="2009_night" pose="awkward_freeze" t={t} x={430} y={520} scale={1.26} /><SupportPuppet role="investor_1994" t={t} x={820} y={520} scale={1.28} speaking={f > 8} threeFingers /><rect x={200} y={505} width={880} height={155} fill="#4F3820" stroke="#0E1A33" strokeWidth={3} /></svg><Letterbox badge="第三幕 · 1994年 茶楼谈投资" color="#D99B43" /></>)}
        {mkShot("s22", (f, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1994Park t={t} /><AkunPuppet era="2009_night" pose="slump_chair" t={t} x={640} y={520} scale={1.28} speaking={f > 8} /></svg><Letterbox badge="第三幕 · 1994年 清晨公园" color="#C9A660" /></>)}
        {mkShot("s23", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><EcuFatherNoteColdRice t={t} /><text x={445} y={325} textAnchor="middle" fill="#0E1A33" fontSize={26} fontWeight={800} fontFamily="Microsoft YaHei">工作辞了也别怕，</text><text x={445} y={375} textAnchor="middle" fill="#0E1A33" fontSize={26} fontWeight={800} fontFamily="Microsoft YaHei">先回来吃饭。</text></svg><Letterbox badge="第三幕 · 深夜静默" color="#5C6C7D" /></>)}
        {mkShot("s24", (_, t) => <><svg viewBox="0 0 1280 720" width="100%" height="100%"><Stage1994HallwayMidnight t={t} /><EcuPocketWatch t={t} showTitle={false} /><text x={640} y={145} textAnchor="middle" fill="#7DD3FC" fontSize={30} fontWeight={900} fontFamily="Microsoft YaHei" letterSpacing={4}>1994  →  1997 · 已追加启动资金</text><text x={640} y={592} textAnchor="middle" fill="#E2E8F0" fontSize={22} fontWeight={700} fontFamily="Microsoft YaHei" letterSpacing={2}>第一集 完 · 下集：《1997年，有钱也未必开得成》</text></svg><Letterbox badge="第一集片尾悬念 · 前往 1997" color="#38BDF8" /></>)}
        </TransitionSeries>
      </CinemaOpticsLayer>

      {dialogueTracks.map((tr) => (
        <Sequence key={tr.cue.id} from={tr.from} durationInFrames={tr.cue.frames + 6}>
          <Audio src={staticFile(tr.cue.file)} volume={1.0} />
          <SubBar speaker={tr.cue.speaker} text={tr.cue.text} />
        </Sequence>
      ))}
      {sfxTracks.map((tr, i) => (
        <Sequence key={`sfx_${i}`} from={tr.from} durationInFrames={tr.cue.frames}>
          <Audio src={staticFile(tr.cue.file)} volume={tr.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
