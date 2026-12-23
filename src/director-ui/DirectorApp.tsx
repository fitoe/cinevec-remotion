import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, PlayerRef } from "@remotion/player";
import { PrologueFilm, PROLOGUE_DURATION_FRAMES } from "../PrologueFilm";
import { ChapterPlayer } from "../engine/ChapterPlayer";
import {
  FullEpisodeFilm,
  FULL_EP01_DURATION_FRAMES,
  ch01Timeline,
  CH01_DURATION_FRAMES,
} from "../FullEpisodeFilm";
import { RebirthV2Ep01Film, REBIRTH_V2_EP01_FRAMES } from "../rebirth_v2/RebirthV2Ep01Film";
import { Rebirth3DEp01Film, REBIRTH_3D_EP01_FRAMES } from "../rebirth_3d/Rebirth3DEp01Film";
import { HuobaoAiEp01Film, HUOBAO_AI_EP01_FRAMES } from "../huobao_ep01/HuobaoAiEp01Film";
import { CinemaLabOpticsDemo, CINEMA_LAB_FRAMES } from "../cinema-lab/CinemaLabOpticsDemo";
import { CinemaLabHD2DStage, CINEMA_LAB_HD2D_FRAMES } from "../cinema-lab/CinemaLabHD2DStage";
import { SnowWhiteV3Film, SNOW_WHITE_V3_FRAMES } from "../snow-white-v3/SnowWhiteV3Film";
import { SnowWhiteV3Act2Film, SNOW_WHITE_V3_ACT2_FRAMES } from "../snow-white-v3/SnowWhiteV3Act2Film";
import { SnowWhiteV4Film, SNOW_WHITE_V4_FRAMES } from "../snow-white-v4/SnowWhiteV4Film";

type EpisodeId =
  | "SnowWhiteV4"
  | "SnowWhiteV3"
  | "SnowWhiteV3Act2"
  | "HuobaoAiEp01"
  | "Rebirth3DEp01"
  | "RebirthV2Ep01"
  | "GrimmFullEp01"
  | "GrimmPrologue"
  | "GrimmChapter1"
  | "CinemaLabOptics"
  | "CinemaLabHD2D";
type ProjectId = "huobao_ai" | "rebirth_3d" | "rebirth_v2" | "grimm" | "lab";
type ExportFmt = "html" | "vf" | "mp4" | "webm" | "gif" | "swf";

const Chapter1Wrapper: React.FC = () => <ChapterPlayer timeline={ch01Timeline} />;

interface EpisodeMeta {
  projectId: ProjectId;
  title: string;
  label: string;
  subtitle: string;
  frames: number;
  component: React.ComponentType;
}

const PROJECTS: Array<{ id: ProjectId; name: string; episodes: EpisodeId[] }> = [
  {
    id: "huobao_ai",
    name: "重生之回到40年前做医美（火宝AI分镜 × 纯矢量）",
    episodes: ["HuobaoAiEp01"],
  },
  {
    id: "rebirth_3d",
    name: "重生之回到40年前做医美（3D 电影版 · Cine3D）",
    episodes: ["Rebirth3DEp01"],
  },
  {
    id: "rebirth_v2",
    name: "重生之回到40年前做医美（2D 纯矢量 V2）",
    episodes: ["RebirthV2Ep01"],
  },
  {
    id: "grimm",
    name: "白雪公主 · 乌木与琉璃",
    episodes: ["SnowWhiteV4", "SnowWhiteV3", "SnowWhiteV3Act2", "GrimmFullEp01", "GrimmPrologue", "GrimmChapter1"],
  },
  {
    id: "lab",
    name: "引擎实验室（Demo）",
    episodes: ["CinemaLabOptics", "CinemaLabHD2D"],
  },
];

const EPISODES: Record<EpisodeId, EpisodeMeta> = {
  SnowWhiteV4: {
    projectId: "grimm",
    title: "白雪公主 · 乌木与琉璃（v4 完整院线版）",
    label: "v4 完整院线版（38 镜 · v14.0 全栈旗舰版）",
    subtitle: "多画幅真导出 · 一键剧本直出 · 真实波形口型 · 姿态融合 · 插画级眼神/手势",
    frames: SNOW_WHITE_V4_FRAMES,
    component: SnowWhiteV4Film,
  },
  SnowWhiteV3: {
    projectId: "grimm",
    title: "白雪公主 · 乌木与琉璃（v3 第一幕：序幕与密林）",
    label: "v3 第一幕（25 镜）",
    subtitle: "16:9 全画幅 · HD-2D 3D 魔镜殿 · 拉焦景深 · 4 视图无缝骨架 · 蒙太奇与空镜",
    frames: SNOW_WHITE_V3_FRAMES,
    component: SnowWhiteV3Film,
  },
  SnowWhiteV3Act2: {
    projectId: "grimm",
    title: "白雪公主 · 乌木与琉璃（v3 第二幕与终章：木屋/毒果/水晶棺/婚宴）",
    label: "v3 第二幕与终章（17 镜）",
    subtitle: "七矮人木屋 · 红白毒苹果 · 山巅水晶棺 · 32 人阳光婚宴大场面",
    frames: SNOW_WHITE_V3_ACT2_FRAMES,
    component: SnowWhiteV3Act2Film,
  },
  HuobaoAiEp01: {
    projectId: "huobao_ai",
    title: "重生之回到40年前做医美 · 火宝AI分镜 × 纯矢量",
    label: "火宝AI 第一集（21 镜）",
    subtitle: "Huobao Mastra + DeepSeek-V4.1-Flash 分镜（0-3s/3-6s/6-9s 三段蒙太奇）× CineVec 纯矢量资产",
    frames: HUOBAO_AI_EP01_FRAMES,
    component: HuobaoAiEp01Film,
  },
  Rebirth3DEp01: {
    projectId: "rebirth_3d",
    title: "重生之回到40年前做医美（3D 电影版）· 第一集完整版",
    label: "3D 第一集（镜 01–24）",
    subtitle: "Blender 5.4 + MPFB2 + Draco 52 骨角色 · 6 轨动作 + 3 面部表情 · 42 句全对白 · 16:9",
    frames: REBIRTH_3D_EP01_FRAMES,
    component: Rebirth3DEp01Film,
  },
  RebirthV2Ep01: {
    projectId: "rebirth_v2",
    title: "重生之回到40年前做医美（V2）· 第一集完整版",
    label: "第一集（镜 01–24 零删减）",
    subtitle: "忠实原剧本 42 句全对白 · Route 3 双母版 Rig · V2 10 锁门禁 · 16:9 全画幅",
    frames: REBIRTH_V2_EP01_FRAMES,
    component: RebirthV2Ep01Film,
  },
  GrimmFullEp01: {
    projectId: "grimm",
    title: "白雪公主 · 乌木与琉璃",
    label: "全片连播",
    subtitle: "琉璃宽银幕 · 24fps 原画质 · 多平面视差",
    frames: FULL_EP01_DURATION_FRAMES,
    component: FullEpisodeFilm,
  },
  GrimmPrologue: {
    projectId: "grimm",
    title: "白雪公主 · 序幕",
    label: "序幕",
    subtitle: "12 镜无声诗意蒙太奇 · 独立精绘微距特写",
    frames: PROLOGUE_DURATION_FRAMES,
    component: PrologueFilm,
  },
  GrimmChapter1: {
    projectId: "grimm",
    title: "白雪公主 · 第一章",
    label: "第一章",
    subtitle: "22 镜正反打与意象蒙太奇 · 精确 J/L-Cut 剪辑",
    frames: CH01_DURATION_FRAMES,
    component: Chapter1Wrapper,
  },
  CinemaLabOptics: {
    projectId: "lab",
    title: "引擎实验室 · 2D 光学后期",
    label: "2D 光学后期",
    subtitle: "拉焦景深 · 体积圣光 · 胶片溢散 · 35mm 颗粒",
    frames: CINEMA_LAB_FRAMES,
    component: CinemaLabOpticsDemo,
  },
  CinemaLabHD2D: {
    projectId: "lab",
    title: "引擎实验室 · HD-2D 3D 光影",
    label: "HD-2D 光影舞台",
    subtitle: "3D 透视环绕运镜 · 实时点光源与体积雾 · 反射地板",
    frames: CINEMA_LAB_HD2D_FRAMES,
    component: CinemaLabHD2DStage,
  },
};

const DirectorApp: React.FC = () => {
  const isStandalone = Boolean((window as any).__STANDALONE_HTML5__);
  const rawInitEp = (window as any).__DEFAULT_EP__ as EpisodeId | undefined;
  const initEp: EpisodeId = rawInitEp && rawInitEp in EPISODES ? rawInitEp : "Rebirth3DEp01";
  const [epId, setEpId] = useState<EpisodeId>(initEp);
  const [baseRate, setBaseRate] = useState<number>(1);
  const [holdBoost, setHoldBoost] = useState<boolean>(false);
  const holdTimerRef = useRef<number | null>(null);
  const playerRef = useRef<PlayerRef | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [fmt, setFmt] = useState<ExportFmt>("html");
  const [resOpt, setResOpt] = useState<string>("orig");
  const [fps, setFps] = useState<string>("24");
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [modalMsg, setModalMsg] = useState("");
  const [lastDownload, setLastDownload] = useState<{ url: string; name: string } | null>(null);
  const [cyclesOpen, setCyclesOpen] = useState(false);
  const [cyclesManifest, setCyclesManifest] = useState<{
    engine: string;
    samples: number;
    resolution: string;
    keyframes: Array<{ shot: string; frame: number; url: string }>;
  } | null>(null);
  const [cyclesIdx, setCyclesIdx] = useState(0);
  const [aspectMode, setAspectMode] = useState<"16:9" | "9:16" | "4:5" | "1:1">("16:9");
  const ASPECT_OPTIONS: Array<{ id: "16:9" | "9:16" | "4:5" | "1:1"; label: string; ratio: string; maxW: number }> = [
    { id: "16:9", label: "16:9 院线", ratio: "16 / 9", maxW: 1120 },
    { id: "9:16", label: "9:16 竖屏", ratio: "9 / 16", maxW: 360 },
    { id: "4:5", label: "4:5 小红书", ratio: "4 / 5", maxW: 510 },
    { id: "1:1", label: "1:1 方形", ratio: "1 / 1", maxW: 620 },
  ];
  const curAspect = ASPECT_OPTIONS.find((a) => a.id === aspectMode) || ASPECT_OPTIONS[0];

  useEffect(() => {
    fetch("/cycles_preview/manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.keyframes) && d.keyframes.length > 0) setCyclesManifest(d);
      })
      .catch(() => {});
  }, []);

  const SPEED_OPTIONS = [1, 2, 3, 4] as const;
  const effectiveRate = holdBoost ? (baseRate >= 3 ? 4 : 3) : baseRate;

  const stopHoldBoost = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldBoost(false);
  };

  const startHoldBoost = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    stopHoldBoost();
    holdTimerRef.current = window.setTimeout(() => {
      setHoldBoost(true);
      if (playerRef.current && !playerRef.current.isPlaying()) {
        playerRef.current.play();
      }
    }, 180);
  };

  useEffect(() => {
    const onGlobalUp = () => stopHoldBoost();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "1") setBaseRate(1);
      else if (e.key === "2") setBaseRate(2);
      else if (e.key === "3") setBaseRate(3);
      else if (e.key === "4") setBaseRate(4);
      else if (e.key === "a" || e.key === "A") {
        setAspectMode((prev) => (prev === "16:9" ? "9:16" : prev === "9:16" ? "4:5" : prev === "4:5" ? "1:1" : "16:9"));
      }
    };
    window.addEventListener("pointerup", onGlobalUp);
    window.addEventListener("blur", onGlobalUp);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerup", onGlobalUp);
      window.removeEventListener("blur", onGlobalUp);
      window.removeEventListener("keydown", onKeyDown);
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    };
  }, []);

  const cur = EPISODES[epId];
  const curProject = PROJECTS.find((p) => p.id === cur.projectId) || PROJECTS[0];

  const handleProjectChange = (nextProjectId: ProjectId) => {
    const proj = PROJECTS.find((p) => p.id === nextProjectId);
    if (proj && proj.episodes.length > 0) {
      setEpId(proj.episodes[0]);
    }
  };

  const triggerBrowserDownload = (url: string, name: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleStartExport = async () => {
    setExporting(true);
    setLastDownload(null);
    setProgress(4);
    setModalMsg("正在启动导出任务...");

    try {
      const qs = new URLSearchParams({ id: epId, fmt, res: resOpt, fps, aspect: aspectMode }).toString();
      const res = await fetch(`/api/export?${qs}`, { method: "POST" });
      const init = await res.json();
      if (!res.ok || !init.ok || !init.jobId) throw new Error(init.error || "启动失败");

      // Poll real frame-by-frame progress every 600ms
      const poll = async () => {
        const sr = await fetch(`/api/export-status?jobId=${encodeURIComponent(init.jobId)}`);
        const st = await sr.json();
        setProgress(st.percent || 0);
        setModalMsg(st.stageText || "处理中...");
        if (st.status === "done") {
          setExporting(false);
          if (st.downloadUrl) {
            setLastDownload({ url: st.downloadUrl, name: st.fileName || "" });
            triggerBrowserDownload(st.downloadUrl, st.fileName || "");
          }
          return;
        }
        if (st.status === "error") {
          setExporting(false);
          setModalMsg(`❌ 导出失败：${st.error || "未知错误"}`);
          return;
        }
        window.setTimeout(poll, 600);
      };
      window.setTimeout(poll, 500);
    } catch (e: any) {
      setProgress(0);
      setModalMsg(`❌ 导出失败：${e?.message || e}`);
      setExporting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at 50% 0%, #151426 0%, #07070d 70%)",
        color: "#f4f1ea",
        fontFamily: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px 24px 32px",
        boxSizing: "border-box",
      }}
    >
      {/* Top Minimal Header */}
      <div
        style={{
          width: "100%",
          maxWidth: 1120,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          marginBottom: 16,
        }}
      >
        {/* Row 1: Project Selector + Episode Tabs + Export */}
        {!isStandalone && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              padding: "10px 14px",
              borderRadius: 12,
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.09)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              {/* Project Dropdown */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: "#8e96ad", fontWeight: 500 }}>项目</span>
                <select
                  value={curProject.id}
                  onChange={(e) => handleProjectChange(e.target.value as ProjectId)}
                  style={{
                    background: "#0d0f1a",
                    color: "#f4f1ea",
                    border: "1px solid rgba(125, 211, 252, 0.35)",
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    outline: "none",
                  }}
                >
                  {PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.12)" }} />

              {/* Episode Tabs (Current Project Only) */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                {curProject.episodes.map((id) => {
                  const active = id === epId;
                  return (
                    <button
                      key={id}
                      onClick={() => setEpId(id)}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        border: active ? "1px solid #f4c96b" : "1px solid rgba(255,255,255,0.12)",
                        background: active ? "rgba(244, 201, 107, 0.18)" : "transparent",
                        color: active ? "#ffe8a3" : "#b8bfd4",
                        fontSize: 13,
                        cursor: "pointer",
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      {EPISODES[id].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {cyclesManifest && epId === "Rebirth3DEp01" && (
                <button
                  onClick={() => {
                    setCyclesIdx(0);
                    setCyclesOpen(true);
                  }}
                  style={{
                    padding: "7px 14px",
                    borderRadius: 8,
                    border: "1px solid rgba(56, 189, 248, 0.55)",
                    background: "rgba(56, 189, 248, 0.16)",
                    color: "#bae6fd",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Cycles 路径追踪剧照 ({cyclesManifest.keyframes.length})
                </button>
              )}
              <button
                onClick={() => {
                  setModalMsg("");
                  setProgress(0);
                  setModalOpen(true);
                }}
                style={{
                  padding: "7px 18px",
                  borderRadius: 8,
                  border: "none",
                  background: "linear-gradient(135deg, #e5b858, #c98b2c)",
                  color: "#0c0a06",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                导出 / 下载
              </button>
            </div>
          </div>
        )}

        {/* Row 2: Active Title & Metadata */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap", padding: "0 2px" }}>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: 0.6, color: "#7DD3FC" }}>
            {cur.title}
          </div>
          <div style={{ fontSize: 12.5, color: "#9da3b8" }}>
            {cur.subtitle} · 时长 {(cur.frames / 24).toFixed(1)}s
          </div>
        </div>
      </div>

      {/* Main Cinema Player */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 1120,
          aspectRatio: "16 / 9",
          borderRadius: 14,
          overflow: "hidden",
          border: "1px solid rgba(244, 201, 107, 0.25)",
          boxShadow: "0 24px 70px rgba(0, 0, 0, 0.72)",
          background: "#040408",
          userSelect: "none",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: aspectMode === "16:9" ? "100%" : `${curAspect.maxW}px`,
              height: "100%",
              aspectRatio: curAspect.ratio,
              overflow: "hidden",
              position: "relative",
              borderRadius: aspectMode === "16:9" ? 0 : 12,
              boxShadow: aspectMode === "16:9" ? "none" : "0 0 0 1px rgba(244,201,107,0.35)",
            }}
          >
            <Player
              ref={playerRef}
              key={epId}
              component={cur.component}
              durationInFrames={cur.frames}
              compositionWidth={1280}
              compositionHeight={720}
              fps={24}
              playbackRate={effectiveRate}
              controls
              spaceKeyToPlayOrPause
              doubleClickToFullscreen
              style={{
                width: aspectMode === "16:9" ? "100%" : "auto",
                height: "100%",
                minWidth: "100%",
                position: "relative",
                left: "50%",
                transform: "translateX(-50%)",
              }}
            />
          </div>
        </div>

        {/* Right-Side Hold-to-Fast-Play Zone (leaves bottom 56px free for timeline controls) */}
        <div
          title="按住右侧区域快进播放"
          onPointerDown={startHoldBoost}
          onPointerUp={stopHoldBoost}
          onPointerLeave={stopHoldBoost}
          onPointerCancel={stopHoldBoost}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 56,
            width: "28%",
            zIndex: 10,
            cursor: holdBoost ? "ew-resize" : "pointer",
            background: holdBoost ? "linear-gradient(270deg, rgba(125,211,252,0.18), transparent)" : "transparent",
            transition: "background 0.15s ease",
            touchAction: "none",
          }}
        />

        {/* Active Speed Boost Indicator Pill */}
        {holdBoost && (
          <div
            style={{
              position: "absolute",
              top: 18,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 20,
              padding: "6px 16px",
              borderRadius: 999,
              background: "rgba(7, 10, 20, 0.82)",
              border: "1px solid rgba(125, 211, 252, 0.5)",
              color: "#7DD3FC",
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: 0.5,
              pointerEvents: "none",
              boxShadow: "0 6px 24px rgba(0,0,0,0.45)",
            }}
          >
            {effectiveRate}× 快速播放中 · 松开恢复 {baseRate}×
          </div>
        )}
      </div>

      {/* Speed Selector Bar */}
      <div
        style={{
          width: "100%",
          maxWidth: 1120,
          marginTop: 12,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          padding: "0 4px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12.5, color: "#8e96ad" }}>倍速</span>
          {SPEED_OPTIONS.map((rate) => {
            const active = baseRate === rate;
            return (
              <button
                key={rate}
                onClick={() => setBaseRate(rate)}
                style={{
                  padding: "5px 13px",
                  borderRadius: 999,
                  border: active ? "1px solid #7DD3FC" : "1px solid rgba(255,255,255,0.14)",
                  background: active ? "rgba(125, 211, 252, 0.2)" : "rgba(255,255,255,0.04)",
                  color: active ? "#E0F2FE" : "#b8bfd4",
                  fontSize: 12.5,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                }}
              >
                {rate}×
              </button>
            );
          })}
          <span style={{ fontSize: 12.5, color: "#8e96ad", marginLeft: 10 }}>画幅</span>
          {ASPECT_OPTIONS.map((opt) => {
            const active = aspectMode === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setAspectMode(opt.id)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  border: active ? "1px solid #f4c96b" : "1px solid rgba(255,255,255,0.14)",
                  background: active ? "rgba(244, 201, 107, 0.2)" : "rgba(255,255,255,0.04)",
                  color: active ? "#fde7ad" : "#b8bfd4",
                  fontSize: 12.5,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 12, color: "#7f879e" }}>
          快捷键：<span style={{ color: "#7DD3FC" }}>1-4</span> 倍速 · <span style={{ color: "#f4c96b" }}>A</span> 切换画幅 · 按住右侧临时快进
        </div>
      </div>

      {/* Unified Export Modal Dialog (7879 Studio Style) */}
      {modalOpen && (
        <div
          onClick={() => !exporting && setModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(4, 4, 10, 0.76)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 460,
              background: "#131320",
              border: "1px solid rgba(244, 201, 107, 0.3)",
              borderRadius: 14,
              padding: "22px 24px",
              boxShadow: "0 24px 64px rgba(0,0,0,0.8)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#f6d88b" }}>导出成片 · {cur.label}</div>
              <button
                disabled={exporting}
                onClick={() => setModalOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#8f96ad",
                  fontSize: 20,
                  cursor: exporting ? "not-allowed" : "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "#cfd5e4" }}>
                导出格式
                <select
                  disabled={exporting}
                  value={fmt}
                  onChange={(e) => setFmt(e.target.value as ExportFmt)}
                  style={{
                    background: "#0b0b14",
                    color: "#f4f1ea",
                    border: "1px solid rgba(255,255,255,0.16)",
                    borderRadius: 8,
                    padding: "9px 12px",
                    fontSize: 13,
                  }}
                >
                  <option value="html">HTML5 矢量包（独立网页 · 60fps 超轻量）</option>
                  <option value="vf">VF 原生矢量包 (.vf · 类 SWF 超小二进制)</option>
                  <option value="mp4">MP4 视频（当前画幅 {aspectMode} · 无损原画质）</option>
                  <option value="webm">WebM 视频</option>
                  <option value="gif">GIF 动图</option>
                  <option value="swf">SWF 矢量动画 (.swf · CWS 压缩)</option>
                </select>
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "#cfd5e4" }}>
                  输出分辨率
                  <select
                    disabled={exporting}
                    value={resOpt}
                    onChange={(e) => setResOpt(e.target.value)}
                    style={{
                      background: "#0b0b14",
                      color: "#f4f1ea",
                      border: "1px solid rgba(255,255,255,0.16)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      fontSize: 13,
                    }}
                  >
                    <option value="orig">工程原始分辨率 (1280×720)</option>
                    <option value="1920x1080">1080p (1920×1080)</option>
                    <option value="1280x720">720p (1280×720)</option>
                    <option value="854x480">480p (854×480)</option>
                  </select>
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "#cfd5e4" }}>
                  帧率 (FPS)
                  <select
                    disabled={exporting}
                    value={fps}
                    onChange={(e) => setFps(e.target.value)}
                    style={{
                      background: "#0b0b14",
                      color: "#f4f1ea",
                      border: "1px solid rgba(255,255,255,0.16)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      fontSize: 13,
                    }}
                  >
                    <option value="12">12 fps（轻量/GIF推荐）</option>
                    <option value="24">24 fps（电影标准）</option>
                    <option value="30">30 fps（流畅视频）</option>
                    <option value="60">60 fps（高帧率）</option>
                  </select>
                </label>
              </div>

              {(exporting || progress > 0 || modalMsg) && (
                <div style={{ marginTop: 4 }}>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 99,
                      background: "rgba(255,255,255,0.08)",
                      overflow: "hidden",
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #e5b858, #48d1ff)",
                        transition: "width 0.35s ease",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 12.5, color: "#d7dceb", lineHeight: 1.5 }}>{modalMsg}</div>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
                {lastDownload && !exporting && (
                  <button
                    onClick={() => triggerBrowserDownload(lastDownload.url, lastDownload.name)}
                    style={{
                      padding: "9px 16px",
                      borderRadius: 8,
                      border: "1px solid rgba(244, 201, 107, 0.5)",
                      background: "rgba(244, 201, 107, 0.14)",
                      color: "#ffe8a3",
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    重新下载
                  </button>
                )}
                <button
                  disabled={exporting}
                  onClick={handleStartExport}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: exporting ? "#4a4d5c" : "linear-gradient(135deg, #e5b858, #c98b2c)",
                    color: exporting ? "#b7bccd" : "#0c0a06",
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: exporting ? "wait" : "pointer",
                  }}
                >
                  {exporting ? "导出中..." : "开始导出并下载"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {cyclesOpen && cyclesManifest && (
        <div
          onClick={() => setCyclesOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(4, 5, 10, 0.88)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9998,
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 1080,
              background: "#0f121d",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              borderRadius: 14,
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#7dd3fc" }}>
                  Blender 5.4 Cycles 路径追踪电影级样片（Random Walk SSS · AgX · OIDN）
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                  当前镜头：{cyclesManifest.keyframes[cyclesIdx]?.shot}（第 {cyclesManifest.keyframes[cyclesIdx]?.frame} 帧） · {cyclesManifest.resolution} · {cyclesManifest.samples} Samples
                </div>
              </div>
              <button
                onClick={() => setCyclesOpen(false)}
                style={{ background: "transparent", border: "none", color: "#cbd5e1", fontSize: 22, cursor: "pointer" }}
              >
                ×
              </button>
            </div>
            <img
              src={`${cyclesManifest.keyframes[cyclesIdx]?.url}?t=${Date.now()}`}
              alt="Cycles Path Traced Cinema Frame"
              style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 10, background: "#05070d" }}
            />
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
              {cyclesManifest.keyframes.map((kf, i) => (
                <button
                  key={kf.shot + kf.frame}
                  onClick={() => setCyclesIdx(i)}
                  style={{
                    flex: "0 0 auto",
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: i === cyclesIdx ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.12)",
                    background: i === cyclesIdx ? "rgba(56, 189, 248, 0.2)" : "rgba(255,255,255,0.04)",
                    color: i === cyclesIdx ? "#e0f2fe" : "#94a3b8",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  {kf.shot}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(<DirectorApp />);
}
