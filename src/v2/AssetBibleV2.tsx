import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { PuppetV2, RoleV2, PoseV2 } from "./PuppetsV2";
import { StageV2, StageIdV2 } from "./StagesV2";
import { HeroPropV2, PropIdV2 } from "./PropsV2";
import { IMPORTED_SVG_ASSETS } from "../svg/imported";

const PlateHeader: React.FC<{ title: string; sub: string }> = ({ title, sub }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 66,
      background: "rgba(255, 250, 240, 0.94)",
      borderBottom: "2px solid #e6d5b8",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 34px",
      fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      zIndex: 10,
    }}
  >
    <div style={{ color: "#3d2c4d", fontSize: 22, fontWeight: 800, letterSpacing: 0.6 }}>{title}</div>
    <div style={{ color: "#7a6885", fontSize: 15, fontWeight: 600 }}>{sub}</div>
  </div>
);

const CharacterLineupPlate: React.FC<{
  title: string;
  sub: string;
  items: { role: RoleV2; pose: PoseV2; x: number; name: string; note: string }[];
}> = ({ title, sub, items }) => {
  const frame = useCurrentFrame();
  const t = Math.floor(frame / 2) / 12;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #fffcf5 0%, #f3e8d5 100%)" }}>
      <PlateHeader title={title} sub={sub} />
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        {[220, 320, 420, 520, 565].map((gy) => (
          <line
            key={gy}
            x1={60}
            y1={gy}
            x2={1220}
            y2={gy}
            stroke="#bfa98e"
            strokeOpacity={gy === 565 ? 0.75 : 0.28}
            strokeDasharray={gy === 565 ? undefined : "6,6"}
          />
        ))}
        {items.map((it) => (
          <g key={it.role}>
            <PuppetV2 role={it.role} pose={it.pose} t={t} x={it.x} y={565} scale={1.36} />
            <text x={it.x} y={615} textAnchor="middle" fill="#2e2338" fontSize={21} fontWeight={800} fontFamily="Microsoft YaHei">
              {it.name}
            </text>
            <text x={it.x} y={644} textAnchor="middle" fill="#7d6452" fontSize={14} fontWeight={600} fontFamily="Microsoft YaHei">
              {it.note}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const StagesGridPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const stages: { id: StageIdV2; label: string }[] = [
    { id: "ebony_window", label: "① 晴雪乌木窗（序幕）" },
    { id: "mirror_hall", label: "② 彩绘魔镜殿（Ch1/3/4/5）" },
    { id: "deep_forest", label: "③ 晨光翡翠密林（Ch1/2）" },
    { id: "dwarf_cottage", label: "④ 七山红顶木屋（Ch2–5）" },
    { id: "mountain_sanctuary", label: "⑤ 粉霞花拱水晶棺（Ch6/7）" },
    { id: "royal_wedding_hall", label: "⑥ 阳光王宫婚宴殿（Ch7）" },
  ];
  return (
    <AbsoluteFill style={{ background: "#f7efe0" }}>
      <PlateHeader
        title="🏰 V2 温暖童话绘本风 · 全片 6 大纯矢量场景"
        sub="Plate 3/4 · 明快通透色彩脚本（彻底告别阴森暗黑）"
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 18,
          padding: "88px 34px 26px",
          height: "100%",
        }}
      >
        {stages.map((st) => (
          <div
            key={st.id}
            style={{
              background: "#fffdf8",
              border: "2px solid #e0cfa8",
              borderRadius: 12,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 6px 18px rgba(92,72,52,0.12)",
            }}
          >
            <div style={{ flex: 1, overflow: "hidden" }}>
              <StageV2 id={st.id} t={t} />
            </div>
            <div style={{ padding: "8px 12px", color: "#362845", fontSize: 15, fontWeight: 700, textAlign: "center", fontFamily: "Microsoft YaHei" }}>
              {st.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const PropsGridPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const p = (frame % 96) / 96;
  const props: { id: PropIdV2; label: string }[] = [
    { id: "three_blood_drops", label: "序幕 · 三滴血落雪" },
    { id: "magic_mirror_spirit", label: "Ch1 · 琉璃发光魔镜" },
    { id: "velvet_boar_casket", label: "Ch1 · 红绒雕花木匣" },
    { id: "silk_laces", label: "Ch3 · 彩色紧身丝带" },
    { id: "poisoned_comb", label: "Ch4 · 翠绿雕花发梳" },
    { id: "half_red_apple", label: "Ch5 · 半白半红毒苹果" },
    { id: "gold_glass_coffin", label: "Ch6 · 金字水晶棺" },
    { id: "red_hot_iron_shoes", label: "Ch7 · 暖焰雕花铁鞋" },
  ];
  return (
    <AbsoluteFill style={{ background: "#f7efe0" }}>
      <PlateHeader
        title="🔎 V2 温暖童话绘本风 · 1857 原版 8 大核心道具"
        sub="Plate 4/4 · 奶油绘本底色 + 明亮宝石配色"
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16,
          padding: "92px 30px 30px",
          height: "100%",
        }}
      >
        {props.map((pr) => (
          <div
            key={pr.id}
            style={{
              background: "#fffdf8",
              border: "2px solid #e0cfa8",
              borderRadius: 12,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 6px 16px rgba(92,72,52,0.10)",
            }}
          >
            <div style={{ flex: 1, overflow: "hidden" }}>
              <HeroPropV2 id={pr.id} p={p} />
            </div>
            <div style={{ padding: "10px 8px", color: "#362845", fontSize: 15, fontWeight: 700, textAlign: "center", fontFamily: "Microsoft YaHei" }}>
              {pr.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const ImportedInboxPlate: React.FC = () => (
  <AbsoluteFill style={{ background: "#f7efe0" }}>
    <PlateHeader
      title="📦 0-Token 开源 SVG 自动入库画廊（inbox-svg/ → Storybook 色板统一）"
      sub="Plate 5/5 · 任意放入 SVG 跑 npm run sync:assets 即自动重着色 + 转 React & VectorSymbol"
    />
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(6, 1fr)",
        gap: 14,
        padding: "88px 28px 28px",
        height: "100%",
        alignItems: "center",
      }}
    >
      {IMPORTED_SVG_ASSETS.map((item) => (
        <div
          key={item.id}
          style={{
            background: "#fffdf8",
            border: "2px solid #e0cfa8",
            borderRadius: 12,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 4px 12px rgba(92,72,52,0.10)",
          }}
        >
          <div style={{ width: 118, height: 118 }}>
            <item.Component />
          </div>
          <div style={{ color: "#362845", fontSize: 13, fontWeight: 700, fontFamily: "Microsoft YaHei" }}>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const ASSET_BIBLE_V2_FRAMES = 480; // 5 plates x 4s @ 24fps

export const AssetBibleV2: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={96} name="V2_Plate01_0Token开源插画SVG(12件)">
      <ImportedInboxPlate />
    </Sequence>
    <Sequence from={96} durationInFrames={96} name="V2_Plate02_女性与伪装角色">
      <CharacterLineupPlate
        title="🎨 V2 温暖童话绘本纯矢量 · 主角定妆表（上）"
        sub="Plate 2/5 · 明亮彩绘剪纸风（奶油暖底 + 宝石配色 + 温柔五官）"
        items={[
          { role: "mother_queen", pose: "grace", x: 220, name: "生母王后", note: "天蓝礼服 · 象牙轻纱 · 金冠" },
          { role: "wicked_queen", pose: "command", x: 510, name: "继母皇后", note: "梅紫与酒红披风 · 鎏金王冠" },
          { role: "peddler_queen", pose: "offer", x: 790, name: "乔装老货郎", note: "酒红披肩 · 藤编货篮与红果" },
          { role: "snow_white", pose: "grace", x: 1065, name: "白雪公主", note: "宝蓝上衣 · 鹅黄蓬裙 · 红蝴蝶结" },
        ]}
      />
    </Sequence>
    <Sequence from={192} durationInFrames={96} name="V2_Plate03_守护者与骑士角色">
      <CharacterLineupPlate
        title="⚔️ V2 温暖童话绘本纯矢量 · 主角定妆表（下）"
        sub="Plate 3/5 · 森林绿猎人、红衣白须小矮人与蓝袍王子"
        items={[
          { role: "huntsman", pose: "hero", x: 290, name: "皇家猎人", note: "森林绿斗篷 · 羽翎帽 · 长弓" },
          { role: "dwarf", pose: "lantern", x: 640, name: "小矮人（矿工基准）", note: "红陶短袍 · 翠绿软帽 · 雪白长须" },
          { role: "prince", pose: "hero", x: 990, name: "骑士王子", note: "宝蓝战袍 · 绯红披风 · 金冠白羽" },
        ]}
      />
    </Sequence>
    <Sequence from={288} durationInFrames={96} name="V2_Plate04_六大明快童话场景">
      <StagesGridPlate />
    </Sequence>
    <Sequence from={384} durationInFrames={96} name="V2_Plate05_原版八大核心道具">
      <PropsGridPlate />
    </Sequence>
  </AbsoluteFill>
);
