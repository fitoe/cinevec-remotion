import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@remotion/player";
import { PrologueFilm, PROLOGUE_DURATION_FRAMES } from "../PrologueFilm";
import { ChapterPlayer } from "../engine/ChapterPlayer";
import {
  FullEpisodeFilm,
  FULL_EP01_DURATION_FRAMES,
  ch01Timeline,
  CH01_DURATION_FRAMES,
} from "../FullEpisodeFilm";
import { RebirthPilotFilm, REBIRTH_PILOT_FRAMES } from "../rebirth/RebirthPilotFilm";
import { RebirthPilotAssetBible, REBIRTH_ASSET_BIBLE_FRAMES } from "../rebirth/RebirthPilotAssetBible";
import { RebirthEp01Film, REBIRTH_EP01_FRAMES } from "../rebirth/ep01/RebirthEp01Film";
import { CinemaLabOpticsDemo, CINEMA_LAB_FRAMES } from "../cinema-lab/CinemaLabOpticsDemo";
import { CinemaLabHD2DStage, CINEMA_LAB_HD2D_FRAMES } from "../cinema-lab/CinemaLabHD2DStage";

type EpisodeId =
  | "CinemaLabOptics"
  | "CinemaLabHD2D"
  | "RebirthEp01"
  | "RebirthPilot"
  | "RebirthPilotAssetBible"
  | "GrimmFullEp01"
  | "GrimmPrologue"
  | "GrimmChapter1";
type ExportFmt = "html" | "vf" | "mp4" | "webm" | "gif" | "swf";

const Chapter1Wrapper: React.FC = () => <ChapterPlayer timeline={ch01Timeline} />;

const EPISODES: Record<
  EpisodeId,
  { title: string; label: string; subtitle: string; frames: number; component: React.ComponentType }
> = {
  CinemaLabOptics: {
    title: "电影感实验 · 方案一（2D 光学后期 + 拉焦 + 动态模糊）",
    label: "方案一：2D 光学后期",
    subtitle: "真·拉焦景深 · 体积圣光 · 胶片溢散 · 35mm 颗粒 · 180° 快门模糊",
    frames: CINEMA_LAB_FRAMES,
    component: CinemaLabOpticsDemo,
  },
  CinemaLabHD2D: {
    title: "电影感实验 · 方案二（Three.js HD-2D 实时 3D 光影舞台）",
    label: "方案二：HD-2D 3D 光影",
    subtitle: "真 3D 透视环绕运镜 · 实时点光源与体积雾 · 反射黑曜石地板",
    frames: CINEMA_LAB_HD2D_FRAMES,
    component: CinemaLabHD2DStage,
  },
  RebirthEp01: {
    title: "重生之回到40年前做医美 · 第一集",
    label: "第一集完整版（2009/2026/1987/1994）",
    subtitle: "25 镜音频先行 · 5 音素口型 · 2-Bone IK 骨骼 · 2.39:1",
    frames: REBIRTH_EP01_FRAMES,
    component: RebirthEp01Film,
  },
  RebirthPilot: {
    title: "重生之回到40年前做医美 · 试拍定调版",
    label: "医美试拍定调（序幕+三镜）",
    subtitle: "硬朗漫画线稿 × 年代单色情绪光 · 2.39:1 · 24fps 音频先行",
    frames: REBIRTH_PILOT_FRAMES,
    component: RebirthPilotFilm,
  },
  RebirthPilotAssetBible: {
    title: "重生之回到40年前做医美 · L4.5 美术圣经",
    label: "医美美术圣经（AssetBible）",
    subtitle: "阿焜跨年代锁脸骨架 · 三大年代舞台 · 四大原生矢量ECU",
    frames: REBIRTH_ASSET_BIBLE_FRAMES,
    component: RebirthPilotAssetBible,
  },
  GrimmFullEp01: {
    title: "白雪公主 · 乌木与琉璃",
    label: "白雪全片连播",
    subtitle: "2.39:1 琉璃宽银幕 · 24fps 原画质 · 多平面视差",
    frames: FULL_EP01_DURATION_FRAMES,
    component: FullEpisodeFilm,
  },
  GrimmPrologue: {
    title: "白雪公主 · 乌木与琉璃",
    label: "白雪序幕",
    subtitle: "12 镜无声诗意蒙太奇 · 独立精绘微距特写",
    frames: PROLOGUE_DURATION_FRAMES,
    component: PrologueFilm,
  },
  GrimmChapter1: {
    title: "白雪公主 · 乌木与琉璃",
    label: "白雪第一章",
    subtitle: "22 镜正反打与意象蒙太奇 · 精确 J/L-Cut 剪辑",
    frames: CH01_DURATION_FRAMES,
    component: Chapter1Wrapper,
  },
};

const DirectorApp: React.FC = () => {
  const isStandalone = Boolean((window as any).__STANDALONE_HTML5__);
  const initEp = ((window as any).__DEFAULT_EP__ as EpisodeId) || "RebirthEp01";
  const [epId, setEpId] = useState<EpisodeId>(initEp);
  const [modalOpen, setModalOpen] = useState(false);
  const [fmt, setFmt] = useState<ExportFmt>("html");
  const [resOpt, setResOpt] = useState<string>("orig");
  const [fps, setFps] = useState<string>("24");
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [modalMsg, setModalMsg] = useState("");
  const [lastDownload, setLastDownload] = useState<{ url: string; name: string } | null>(null);

  const cur = EPISODES[epId];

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
      const qs = new URLSearchParams({ id: epId, fmt, res: resOpt, fps }).toString();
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
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: "#7DD3FC" }}>
            {cur.title}
          </div>
          <div style={{ fontSize: 12, color: "#9da3b8", marginTop: 3 }}>
            {cur.subtitle} · 时长 {(cur.frames / 24).toFixed(1)}s
          </div>
        </div>

        {/* Episode Switcher + Unified Export Button */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {(Object.keys(EPISODES) as EpisodeId[]).map((id) => {
            const active = id === epId;
            return (
              <button
                key={id}
                onClick={() => setEpId(id)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: active ? "1px solid #f4c96b" : "1px solid rgba(255,255,255,0.14)",
                  background: active ? "rgba(244, 201, 107, 0.18)" : "rgba(255,255,255,0.04)",
                  color: active ? "#ffe8a3" : "#c6cad8",
                  fontSize: 13,
                  cursor: "pointer",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {EPISODES[id].label}
              </button>
            );
          })}
          {!isStandalone && (
            <button
              onClick={() => {
                setModalMsg("");
                setProgress(0);
                setModalOpen(true);
              }}
              style={{
                marginLeft: 6,
                padding: "8px 18px",
                borderRadius: 8,
                border: "none",
                background: "linear-gradient(135deg, #e5b858, #c98b2c)",
                color: "#0c0a06",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              导出 / 下载
            </button>
          )}
        </div>
      </div>

      {/* Main Cinema Player */}
      <div
        style={{
          width: "100%",
          maxWidth: 1120,
          aspectRatio: "16 / 9",
          borderRadius: 14,
          overflow: "hidden",
          border: "1px solid rgba(244, 201, 107, 0.25)",
          boxShadow: "0 24px 70px rgba(0, 0, 0, 0.72)",
          background: "#040408",
        }}
      >
        <Player
          key={epId}
          component={cur.component}
          durationInFrames={cur.frames}
          compositionWidth={1280}
          compositionHeight={720}
          fps={24}
          controls
          spaceKeyToPlayOrPause
          doubleClickToFullscreen
          style={{ width: "100%", height: "100%" }}
        />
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
                  <option value="mp4">MP4 视频（24fps 无损原画质）</option>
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
    </div>
  );
};

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(<DirectorApp />);
}
