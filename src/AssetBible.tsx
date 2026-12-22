import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SilhouettePuppet } from "./svg/Puppets";
import { MirrorHallEntrance, DeepForestStage, MirrorHallHorizonStage } from "./svg/Stages";
import { QueenHandClenchInsert, DaggerDrawInsert, VelvetBoxInsert } from "./svg/MontageInserts";

const HeaderBar: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 68,
      background: "linear-gradient(180deg, rgba(8,9,15,0.92), rgba(8,9,15,0.55))",
      borderBottom: "1px solid rgba(244,201,107,0.28)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 36px",
      fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      zIndex: 10,
    }}
  >
    <div style={{ color: "#f4c96b", fontSize: 24, fontWeight: 700, letterSpacing: 1 }}>{title}</div>
    <div style={{ color: "#b6c2dc", fontSize: 16 }}>{subtitle}</div>
  </div>
);

/** Plate 1: Character Lineup & Live Motion Scale Turnaround */
const CharacterPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.floor(frame / 2) / 12;
  const cast = [
    { role: "queen" as const, action: "command" as const, x: 220, name: "继母皇后", tag: "REUSE · 1.05x", prop: null },
    { role: "snow_white" as const, action: "plead" as const, x: 510, name: "白雪公主 (7岁)", tag: "DELTA NEW · 0.90x", prop: null },
    { role: "huntsman" as const, action: "raise_dagger" as const, x: 790, name: "皇家猎人 (持匕首)", tag: "DELTA NEW · 1.03x", prop: "dagger" as const },
    { role: "boar" as const, action: "charge" as const, x: 1065, name: "幽林小野猪", tag: "DELTA NEW · 野兽", prop: null },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #242142 0%, #0d0e18 100%)" }}>
      <HeaderBar
        title="🎨 L4.5 物料定妆台 · 第一章《魔镜与野猪心》角色定妆表"
        subtitle="Plate 1/3 · 剪影比例、轮廓光与骨骼动作验收（12fps 拍二）"
      />
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        {/* Studio Height Reference Grid */}
        {[220, 320, 420, 520, 560].map((gy) => (
          <line key={gy} x1={60} y1={gy} x2={1220} y2={gy} stroke="#f4c96b" strokeOpacity={gy === 560 ? 0.55 : 0.14} strokeDasharray={gy === 560 ? undefined : "6,6"} />
        ))}
        {cast.map((c) => (
          <g key={c.role}>
            <SilhouettePuppet
              role={c.role}
              action={c.action}
              t={t}
              x={c.x}
              y={560}
              facingRight={c.role !== "boar"}
              scale={1.32}
              rimColor="#b8e8ff"
              propInHand={c.prop}
            />
            <text x={c.x} y={610} textAnchor="middle" fill="#fff6e0" fontSize={22} fontWeight={700} fontFamily="Microsoft YaHei">
              {c.name}
            </text>
            <text x={c.x} y={638} textAnchor="middle" fill="#f4c96b" fontSize={14} fontFamily="Microsoft YaHei">
              {c.tag}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Plate 2: 3 Pure-Vector Parallax Stages Side-by-Side */
const StagePlate: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const p = (frame % 96) / 96;
  const cards = [
    { label: "① 魔镜宫殿 (REUSE)", el: <MirrorHallEntrance t={t} progress={p} /> },
    { label: "② 幽暗密林 (DELTA NEW)", el: <DeepForestStage t={t} zoom={1.0} /> },
    { label: "③ 远眺七山 (DELTA NEW)", el: <MirrorHallHorizonStage t={t} zoom={1.0} /> },
  ];
  return (
    <AbsoluteFill style={{ background: "#0b0c14" }}>
      <HeaderBar
        title="🏰 L4.5 物料定妆台 · 第一章纯矢量场景美术（3 套）"
        subtitle="Plate 2/3 · 琉璃色彩脚本与多层视差景深验收"
      />
      <div style={{ display: "flex", gap: 22, padding: "108px 34px 40px", height: "100%", alignItems: "center" }}>
        {cards.map((c) => (
          <div
            key={c.label}
            style={{
              flex: 1,
              background: "#121524",
              border: "1px solid rgba(244,201,107,0.35)",
              borderRadius: 12,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ aspectRatio: "16 / 9", width: "100%", overflow: "hidden" }}>{c.el}</div>
            <div style={{ padding: "14px 16px", color: "#fff6e0", fontSize: 18, fontWeight: 700, textAlign: "center", fontFamily: "Microsoft YaHei" }}>
              {c.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Plate 3: 3 Hero ECU Macro Inserts Side-by-Side */
const EcuPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const p = (frame % 96) / 96;
  const cards = [
    { label: "S03 · 皇后攥皱披风 ECU", el: <QueenHandClenchInsert progress={p} t={t} /> },
    { label: "S08 · 猎人缓抽匕首 ECU", el: <DaggerDrawInsert progress={p} /> },
    { label: "S13 · 红绒漆黑木匣 ECU", el: <VelvetBoxInsert progress={p} /> },
  ];
  return (
    <AbsoluteFill style={{ background: "#0b0c14" }}>
      <HeaderBar
        title="🔎 L4.5 物料定妆台 · 第一章核心特写道具 ECU（3 组）"
        subtitle="Plate 3/3 · 诗意暗黑隐喻微距动态验收"
      />
      <div style={{ display: "flex", gap: 22, padding: "108px 34px 40px", height: "100%", alignItems: "center" }}>
        {cards.map((c) => (
          <div
            key={c.label}
            style={{
              flex: 1,
              background: "#121524",
              border: "1px solid rgba(244,201,107,0.35)",
              borderRadius: 12,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ aspectRatio: "16 / 9", width: "100%", overflow: "hidden" }}>{c.el}</div>
            <div style={{ padding: "14px 16px", color: "#fff6e0", fontSize: 18, fontWeight: 700, textAlign: "center", fontFamily: "Microsoft YaHei" }}>
              {c.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ASSET_BIBLE_FRAMES = 288; // 12s @ 24fps (3 plates x 4s)

export const AssetBible: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={96} name="Plate01_角色定妆表">
      <CharacterPlate />
    </Sequence>
    <Sequence from={96} durationInFrames={96} name="Plate02_场景定妆表">
      <StagePlate />
    </Sequence>
    <Sequence from={192} durationInFrames={96} name="Plate03_道具ECU定妆表">
      <EcuPlate />
    </Sequence>
  </AbsoluteFill>
);
