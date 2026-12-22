import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { AkunPuppet, Finance2009Puppet, Auntie1987Puppet, YoungWomen1987Puppet, INK_PRIMARY } from "./ComicPuppets";
import { Stage2009ClinicNight, Stage1987StreetMorning, Stage2002OfficeCrtNight } from "./ComicStages";
import { EcuPocketWatch, EcuLandlineRefunds2009, EcuMirrorGraying, EcuCrtAdCopy2002 } from "./ComicECUs";

export const REBIRTH_ASSET_BIBLE_FRAMES = 180; // 3 plates x 60f @ 24fps

const HeaderBar: React.FC<{ title: string; sub: string }> = ({ title, sub }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 62,
      background: "#0B162C",
      borderBottom: "2px solid #38BDF8",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 34px",
      fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      zIndex: 10,
    }}
  >
    <div style={{ color: "#FFFFFF", fontSize: 21, fontWeight: 800, letterSpacing: 1 }}>{title}</div>
    <div style={{ color: "#7DD3FC", fontSize: 14, fontWeight: 600 }}>{sub}</div>
  </div>
);

const Plate1Characters: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  return (
    <AbsoluteFill style={{ background: "#F2EFE9" }}>
      <HeaderBar
        title="L4.5 美术定妆 ① · 阿焜跨年代 100% 锁脸骨架 + 试拍配角矩阵"
        sub="风格 2：硬朗漫画线稿 × 年代单色情绪光"
      />
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        {[240, 360, 480, 585].map((gy) => (
          <line key={gy} x1={60} y1={gy} x2={1220} y2={gy} stroke="#94A3B8" strokeDasharray={gy === 585 ? undefined : "6,6"} opacity={0.45} />
        ))}
        <AkunPuppet era="1987" pose="confident_offer" t={t} x={190} y={585} scale={1.15} />
        <text x={190} y={628} textAnchor="middle" fill={INK_PRIMARY} fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">阿焜 · 1987</text>
        <text x={190} y={652} textAnchor="middle" fill="#475569" fontSize={13} fontFamily="Microsoft YaHei">灰旧夹克 + 手写计划书</text>

        <AkunPuppet era="2002_night" pose="rub_forehead" t={t} x={410} y={585} scale={1.15} />
        <text x={410} y={628} textAnchor="middle" fill={INK_PRIMARY} fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">阿焜 · 2002夜</text>
        <text x={410} y={652} textAnchor="middle" fill="#475569" fontSize={13} fontFamily="Microsoft YaHei">白衬衫松领带 · 焦虑内耗</text>

        <AkunPuppet era="2009_night" pose="phone_hold" t={t} x={630} y={585} scale={1.15} grayTemple={0.9} />
        <text x={630} y={628} textAnchor="middle" fill={INK_PRIMARY} fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">阿焜 · 2009夜</text>
        <text x={630} y={652} textAnchor="middle" fill="#475569" fontSize={13} fontFamily="Microsoft YaHei">两鬓渐白 · 接盘危机</text>

        <Finance2009Puppet t={t} x={855} y={585} scale={1.12} speaking />
        <text x={855} y={628} textAnchor="middle" fill={INK_PRIMARY} fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">2009 惊慌财务</text>

        <Auntie1987Puppet t={t} x={1065} y={585} scale={1.08} />
        <text x={1065} y={628} textAnchor="middle" fill={INK_PRIMARY} fontSize={18} fontWeight={800} fontFamily="Microsoft YaHei">1987 菜篮大姐</text>
      </svg>
    </AbsoluteFill>
  );
};

const Plate2Stages: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  return (
    <AbsoluteFill style={{ background: "#091120" }}>
      <HeaderBar
        title="L4.5 舞台定调 ② · 三大年代单色情绪光多平面舞台"
        sub="1987 灰土黄 #C8B078 ｜ 2002 CRT冷蓝 #2C7BE5 ｜ 2009 冷白荧光 #B8D4E3"
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18, padding: "92px 26px 26px", height: "100%", boxSizing: "border-box" }}>
        {[
          { label: "① 1987 清晨省会老街（灰土黄）", comp: <Stage1987StreetMorning t={t} /> },
          { label: "② 2002 深夜老板办公室（CRT冷蓝×暖灯）", comp: <Stage2002OfficeCrtNight t={t} /> },
          { label: "③ 2009 凌晨医美机构（惨白荧光灯）", comp: <Stage2009ClinicNight t={t} doorOpen={0.45} /> },
        ].map((item, idx) => (
          <div key={idx} style={{ display: "flex", flexDirection: "column", background: "#111C30", border: "1px solid #334155", borderRadius: 10, overflow: "hidden" }}>
            <svg viewBox="0 0 1280 720" style={{ width: "100%", flex: 1 }}>{item.comp}</svg>
            <div style={{ padding: "12px 14px", color: "#E2E8F0", fontSize: 15, fontWeight: 700, fontFamily: "Microsoft YaHei" }}>{item.label}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Plate3Ecus: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  return (
    <AbsoluteFill style={{ background: "#091120" }}>
      <HeaderBar
        title="L4.5 原生矢量真微距 ECU ③ · 零暴力放大 / 高清零乱码"
        sub="古铜裂纹怀表 ｜ 2009座机退款单 ｜ 镜中白发形变 ｜ 2002 CRT删改文案"
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 16, padding: "82px 28px 22px", height: "100%", boxSizing: "border-box" }}>
        {[
          { label: "ECU 1 · 古铜裂纹怀表 + 幽蓝脉冲", comp: <EcuPocketWatch t={t} showTitle={false} /> },
          { label: "ECU 2 · 2009 黑色座机 + 红戳退款单", comp: <EcuLandlineRefunds2009 t={t} /> },
          { label: "ECU 3 · 墙面镜子 · 两鬓渐白形变", comp: <EcuMirrorGraying t={t} /> },
          { label: "ECU 4 · 2002 CRT 文案输入与退格清空", comp: <EcuCrtAdCopy2002 t={t * 1.5} /> },
        ].map((item, idx) => (
          <div key={idx} style={{ position: "relative", border: "1px solid #334155", borderRadius: 10, overflow: "hidden", background: "#0B1320" }}>
            <svg viewBox="0 0 1280 720" width="100%" height="100%">{item.comp}</svg>
            <div style={{ position: "absolute", bottom: 8, left: 12, background: "rgba(9,17,32,0.82)", color: "#7DD3FC", padding: "4px 10px", borderRadius: 6, fontSize: 13, fontWeight: 700, fontFamily: "Microsoft YaHei" }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const RebirthPilotAssetBible: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={60}><Plate1Characters /></Sequence>
      <Sequence from={60} durationInFrames={60}><Plate2Stages /></Sequence>
      <Sequence from={120} durationInFrames={60}><Plate3Ecus /></Sequence>
    </AbsoluteFill>
  );
};
