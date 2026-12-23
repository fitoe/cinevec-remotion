/**
 * 通用纯矢量电影导演播放器 (`src/director-ir/DirectorIRPlayer.tsx`)
 *
 * 100% 确定性读取 `CineVecDirectorIR`（零正则猜测！）：
 *   1. Audio-First 音画同步：多角色 Edge-TTS 配音 + 关键音效（电话铃/怀表三滴答/自行车铃）+ 极轻氛围 BGM
 *   2. 景深虚化分层（`<RackFocusPlane>`）：中近景自动柔和虚化背景舞台，人物从空间中立体跳出
 *   3. 院线级字体排印：无底框细影电影字幕 + 跨年代自动暗场年份字卡（2009/2026/1987/1994）
 *   4. 确定性蒙太奇与克制运镜：三脚架稳构图、单次微推、户外全身一致性、室内半身防踩桌面、零气泡
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  CinemaOpticsLayer,
  RackFocusPlane,
  FullBodyRig,
  ShotCamera,
  CharacterLOD,
  type ShotFraming,
} from "@cinevec/engine";
import { ParameterizedHalfBodyRig } from "../engine/rig/ParameterizedHalfBodyRig";
import { V2_FULL_SKINS, V2_HALF_SKINS } from "../rebirth_v2/Ep01V2Skins";
import {
  V2Stage2009ClinicNight,
  V2Stage2026OfficeNight,
  V2Stage1987StreetMorning,
  V2Bicycles1987Layer,
  V2Stage1987Barbershop,
  V2Stage1987Hospital,
  V2Stage1994Street,
  V2Stage1994Dinner,
  V2Stage1994Teahouse,
  V2Stage1994Park,
} from "../rebirth_v2/Ep01V2Stages";
import {
  V2EcuLandlineRefunds,
  V2EcuMirrorGraying,
  V2EcuPocketWatch,
  V2EcuWechat2026,
  V2EcuBrokenPencilChart,
  V2EcuPolicyDocs1994,
  V2EcuFatherNoteColdRice,
} from "../rebirth_v2/Ep01V2ECUs";
import type {
  CineVecDirectorIR,
  IRCharacter,
  IREcuPropKey,
  IRScene,
  IRSegment,
  IRStageKey,
  IRSubShot,
} from "./schema";

const SEG_FADE_FRAMES = 8;

const ERA_LABELS: Partial<Record<IRStageKey, { year: string; sub: string }>> = {
  clinic_2009_night: { year: "2009", sub: "凌晨两点 · 某医美机构" },
  office_2026_night: { year: "2026", sub: "杭州 · 深夜办公室" },
  street_1987_morning: { year: "1987", sub: "清晨 · 省会老街" },
  street_1994: { year: "1994", sub: "南方城市 · 街头" },
};

export function computeDirectorIRFrames(ir: CineVecDirectorIR): number {
  const fps = ir.fps || 24;
  const raw = ir.segments.reduce((acc, seg) => {
    const segFrames = seg.subShots.reduce((s, sub) => s + Math.max(24, Math.round(sub.durationSec * fps)), 0);
    return acc + Math.max(24, segFrames);
  }, 0);
  return Math.max(24, raw - Math.max(0, ir.segments.length - 1) * SEG_FADE_FRAMES);
}

function renderStageByKey(stageKey: IRStageKey, t: number): React.ReactNode {
  switch (stageKey) {
    case "clinic_2009_night":
      return <V2Stage2009ClinicNight t={t} />;
    case "office_2026_night":
      return <V2Stage2026OfficeNight t={t} />;
    case "street_1987_morning":
      return (
        <>
          <V2Stage1987StreetMorning t={t} />
          <V2Bicycles1987Layer t={t} />
        </>
      );
    case "barbershop_1987":
      return <V2Stage1987Barbershop t={t} />;
    case "hospital_1987":
      return <V2Stage1987Hospital t={t} />;
    case "street_1994":
      return <V2Stage1994Street t={t} />;
    case "dinner_1994":
      return <V2Stage1994Dinner t={t} />;
    case "teahouse_1994":
      return <V2Stage1994Teahouse />;
    case "park_1994":
      return <V2Stage1994Park t={t} />;
    default:
      return <V2Stage1987StreetMorning t={t} />;
  }
}

function renderEcuByKey(ecuKey: IREcuPropKey | undefined, t: number): React.ReactNode | null {
  switch (ecuKey) {
    case "landline_refunds":
      return <V2EcuLandlineRefunds t={t} />;
    case "mirror_graying":
      return <V2EcuMirrorGraying grayProgress={0.82} />;
    case "pocket_watch":
      return <V2EcuPocketWatch t={t} years={false} />;
    case "pocket_watch_years":
      return <V2EcuPocketWatch t={t} years={true} />;
    case "wechat_phone":
      return <V2EcuWechat2026 t={t} />;
    case "broken_pencil":
      return <V2EcuBrokenPencilChart t={t} />;
    case "policy_docs":
      return <V2EcuPolicyDocs1994 />;
    case "father_note_rice":
      return <V2EcuFatherNoteColdRice />;
    default:
      return null;
  }
}

function resolveSkinKey(charMap: Map<string, IRCharacter>, characterId: string, stylingId?: string): string {
  const ch = charMap.get(characterId);
  if (!ch) return "akun_1987";
  if (stylingId && ch.stylings?.length) {
    const found = ch.stylings.find((s) => s.id === stylingId);
    if (found?.skinKey) return found.skinKey;
  }
  return ch.defaultSkinKey || "akun_1987";
}

function resolveCameraDefaults(sub: IRSubShot, subIdx: number) {
  const move = sub.camera?.move || "static";
  let zoomFrom = sub.camera?.zoomFrom;
  let zoomTo = sub.camera?.zoomTo;
  let panXFrom = sub.camera?.panXFrom ?? 0;
  let panXTo = sub.camera?.panXTo ?? 0;

  if (zoomFrom === undefined || zoomTo === undefined) {
    if (move === "pull_out") {
      zoomFrom = 1.06;
      zoomTo = 1.0;
    } else if (move === "pan_right") {
      zoomFrom = 1.04;
      zoomTo = 1.04;
      if (panXFrom === 0 && panXTo === 0) {
        panXFrom = -26;
        panXTo = 26;
      }
    } else if (move === "pan_left") {
      zoomFrom = 1.04;
      zoomTo = 1.04;
      if (panXFrom === 0 && panXTo === 0) {
        panXFrom = 26;
        panXTo = -26;
      }
    } else if (move === "track") {
      zoomFrom = 1.03;
      zoomTo = 1.03;
      if (panXFrom === 0 && panXTo === 0) {
        panXFrom = -20;
        panXTo = 20;
      }
    } else if (move === "push_in" && subIdx === 0) {
      zoomFrom = 1.0;
      zoomTo = 1.04;
    } else {
      zoomFrom = 1.0;
      zoomTo = 1.0;
    }
  }
  return { zoomFrom, zoomTo, panXFrom, panXTo };
}

const SegmentStage: React.FC<{
  segment: IRSegment;
  scene: IRScene;
  charMap: Map<string, IRCharacter>;
  fps: number;
  eraCard: { year: string; sub: string } | null;
}> = ({ segment, scene, charMap, fps, eraCard }) => {
  const frame = useCurrentFrame();
  const t = frame / fps;

  // Locate active sub-shot + precompute sub-shot frame ranges for Audio `<Sequence>` tracks
  const ranges: Array<{ sub: IRSubShot; start: number; dur: number }> = [];
  let acc = 0;
  for (const s of segment.subShots) {
    const d = Math.max(24, Math.round(s.durationSec * fps));
    ranges.push({ sub: s, start: acc, dur: d });
    acc += d;
  }

  let activeIdx = ranges.length - 1;
  let localFrame = 0;
  let activeDur = 48;
  for (let i = 0; i < ranges.length; i++) {
    if (frame < ranges[i].start + ranges[i].dur || i === ranges.length - 1) {
      activeIdx = i;
      localFrame = Math.max(0, frame - ranges[i].start);
      activeDur = ranges[i].dur;
      break;
    }
  }

  const sub = ranges[activeIdx].sub;
  const progress = Math.min(1, localFrame / Math.max(1, activeDur));
  const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;

  const cam = resolveCameraDefaults(sub, activeIdx);
  const zoom = cam.zoomFrom + (cam.zoomTo - cam.zoomFrom) * ease;
  const panX = cam.panXFrom + (cam.panXTo - cam.panXFrom) * ease;

  const framing: ShotFraming = sub.framing || "MS";
  const focusY = framing === "CU" || framing === "MCU" ? 295 : framing === "MS" ? 340 : 360;
  // Pass sub-shot local time (`localFrame / fps`) so ECU animations (e.g. WeChat messages popping in) start right on cut!
  const ecuNode = renderEcuByKey(sub.ecuProp, localFrame / fps);

  // Subtle optical background blur on MS/MCU/CU so characters pop with cinema depth
  const bgFocusDepth = framing === "WS" || framing === "FS" || ecuNode ? 0.0 : framing === "MS" ? 0.5 : 0.9;

  // Outgoing special transitions (`flash_white` / `warp_blue`)
  const remain = activeDur - localFrame;
  const outFlash =
    sub.transitionOut === "flash_white" && remain <= 6
      ? { color: "#ffffff", alpha: (1 - remain / 6) * 0.72 }
      : sub.transitionOut === "warp_blue" && remain <= 10
        ? { color: "#bae6fd", alpha: (1 - remain / 10) * 0.8 }
        : null;

  // Era title card opacity (first 2.2s when entering a new era)
  const cardAlpha =
    eraCard && frame < fps * 2.4
      ? frame < fps * 0.35
        ? frame / (fps * 0.35)
        : frame > fps * 1.75
          ? Math.max(0, (fps * 2.4 - frame) / (fps * 0.65))
          : 1
      : 0;

  // Cinema frameless subtitle (ONLY when real dialogue exists — never internal visualBeat notes!)
  const subtitleText = sub.dialogue?.text
    ? `${sub.dialogue.speaker}：${sub.dialogue.text}`
    : "";

  return (
    <AbsoluteFill style={{ background: "#04060a", overflow: "hidden" }}>
      {/* Audio-First TTS & SFX tracks synced per sub-shot */}
      {ranges.map((r) => (
        <React.Fragment key={r.sub.id}>
          {r.sub.audioUrl && (
            <Sequence from={r.start + 3} durationInFrames={Math.max(12, r.dur)}>
              <Audio src={staticFile(r.sub.audioUrl)} volume={1.0} />
            </Sequence>
          )}
          {r.sub.sfxUrl && (
            <Sequence from={r.start} durationInFrames={Math.max(12, r.dur)}>
              <Audio src={staticFile(r.sub.sfxUrl)} volume={0.48} />
            </Sequence>
          )}
        </React.Fragment>
      ))}

      <CinemaOpticsLayer
        frame={frame}
        lut={scene.lut || "retro_1987"}
        grain={0.045}
        vignette={0.38}
        bokehCount={0}
        godRays={scene.lut === "retro_1987" || scene.lut === "kodak2383" ? 0.14 : 0.08}
      >
        <svg
          viewBox="0 0 1280 720"
          width="1280"
          height="720"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <ShotCamera framing={framing} focusX={640} focusY={focusY} progress={0} push={0}>
            <g
              transform={`translate(${(640 + panX).toFixed(2)}, ${focusY.toFixed(2)}) scale(${zoom.toFixed(4)}) translate(-640, ${(-focusY).toFixed(2)})`}
            >
              {ecuNode ? (
                ecuNode
              ) : (
                <>
                  {/* Optical shallow depth-of-field backdrop */}
                  <RackFocusPlane planeDepth={0} focusDepth={bgFocusDepth} aperture={4.2}>
                    {renderStageByKey(scene.stageKey, t)}
                  </RackFocusPlane>
                  {(() => {
                    const actors = sub.actors || [];
                    const isOutdoor =
                      scene.stageKey === "street_1987_morning" ||
                      scene.stageKey === "street_1994" ||
                      scene.stageKey === "park_1994";
                    const hasIndoorDesk =
                      scene.stageKey === "clinic_2009_night" ||
                      scene.stageKey === "office_2026_night" ||
                      scene.stageKey === "barbershop_1987" ||
                      scene.stageKey === "dinner_1994" ||
                      scene.stageKey === "teahouse_1994";
                    const anyMissingHalf = actors.some(
                      (a) => !V2_HALF_SKINS[resolveSkinKey(charMap, a.characterId, a.stylingId)]
                    );
                    const anyWalking = actors.some((a) => a.fullAction === "walk");
                    const groupForceFull = !hasIndoorDesk && (anyMissingHalf || anyWalking);

                    return actors.map((act, idx) => {
                      const skinKey = resolveSkinKey(charMap, act.characterId, act.stylingId);
                      const hasHalfSkin = Boolean(V2_HALF_SKINS[skinKey]);
                      const effectiveFraming: ShotFraming =
                        groupForceFull || !hasHalfSkin
                          ? "WS"
                          : hasIndoorDesk
                            ? framing === "WS" || framing === "FS"
                              ? "MS"
                              : framing
                            : framing === "WS" || framing === "FS"
                              ? "WS"
                              : framing;
                      const isFull = effectiveFraming === "WS";
                      const y = isFull ? 650 : isOutdoor ? 660 : 545;
                      const scale = act.scale ?? 1;
                      const walkOffset =
                        isFull && act.fullAction === "walk" ? act.facing * progress * 95 : 0;
                      const renderX = act.x + walkOffset;
                      return (
                        <CharacterLOD
                          key={`${act.characterId}-${idx}`}
                          framing={effectiveFraming}
                          renderFull={() => (
                            <FullBodyRig
                              x={renderX}
                              groundY={y}
                              facing={act.facing}
                              t={t}
                              action={act.fullAction || (act.speaking ? "talk" : "idle")}
                              scale={1.08 * scale}
                              speaking={act.speaking ? 0.85 : 0}
                              skin={V2_FULL_SKINS[skinKey] || V2_FULL_SKINS.akun_1987}
                            />
                          )}
                          renderMedium={() => (
                            <ParameterizedHalfBodyRig
                              skin={V2_HALF_SKINS[skinKey] || V2_HALF_SKINS.akun_1987}
                              pose={act.halfPose || (act.speaking ? "talk" : "idle")}
                              t={t}
                              x={renderX}
                              y={y}
                              scale={1.3 * scale}
                              flipX={act.facing === -1}
                              speaking={Boolean(act.speaking)}
                              seed={idx + skinKey.length}
                            />
                          )}
                        />
                      );
                    });
                  })()}
                </>
              )}
            </g>
          </ShotCamera>
        </svg>
      </CinemaOpticsLayer>

      {/* Subtle indoor foreground framing depth (soft doorway/pillar edge shadows) */}
      {!ecuNode &&
        (scene.stageKey === "clinic_2009_night" ||
          scene.stageKey === "office_2026_night" ||
          scene.stageKey === "barbershop_1987" ||
          scene.stageKey === "hospital_1987" ||
          scene.stageKey === "dinner_1994" ||
          scene.stageKey === "teahouse_1994") && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              boxShadow: "inset 48px 0 72px -18px rgba(0,0,0,0.42), inset -48px 0 72px -18px rgba(0,0,0,0.42)",
            }}
          />
        )}

      {/* Era Title Card overlay (restrained cinema serif typography) */}
      {cardAlpha > 0.01 && eraCard && (
        <div
          style={{
            position: "absolute",
            left: 52,
            top: 46,
            opacity: cardAlpha,
            pointerEvents: "none",
            fontFamily: 'Georgia, "Noto Serif SC", "Songti SC", serif',
          }}
        >
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "rgba(255, 245, 224, 0.94)",
              textShadow: "0 3px 16px rgba(0,0,0,0.85)",
              lineHeight: 1.05,
            }}
          >
            {eraCard.year}
          </div>
          <div
            style={{
              fontSize: 14,
              letterSpacing: "0.22em",
              color: "rgba(226, 232, 240, 0.82)",
              marginTop: 6,
              textShadow: "0 2px 10px rgba(0,0,0,0.9)",
            }}
          >
            {eraCard.sub}
          </div>
        </div>
      )}

      {outFlash && (
        <AbsoluteFill
          style={{ background: outFlash.color, opacity: outFlash.alpha, pointerEvents: "none" }}
        />
      )}

      {/* Frameless theatrical cinema subtitle (no heavy box!) */}
      {subtitleText && (
        <div
          style={{
            position: "absolute",
            left: "10%",
            right: "10%",
            bottom: 36,
            textAlign: "center",
            fontFamily: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: "0.06em",
            lineHeight: 1.48,
            color: "#fcfaf2",
            textShadow: "0 2px 6px rgba(0,0,0,0.95), 0 0 14px rgba(0,0,0,0.85), 0 1px 0 rgba(0,0,0,0.95)",
            pointerEvents: "none",
          }}
        >
          {subtitleText}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const DirectorIRPlayer: React.FC<{ ir: CineVecDirectorIR }> = ({ ir }) => {
  const fps = ir.fps || 24;
  const charMap = React.useMemo(() => new Map(ir.characters.map((c) => [c.id, c])), [ir.characters]);
  const sceneMap = React.useMemo(() => new Map(ir.scenes.map((s) => [s.id, s])), [ir.scenes]);
  const fallbackScene: IRScene = ir.scenes[0] || {
    id: "fallback",
    location: "1987街头",
    time: "清晨",
    stageKey: "street_1987_morning",
    lut: "retro_1987",
    lighting: "自然光",
  };

  // Show era title card automatically ONLY on the first entrance into each distinct era
  const seenEras = new Set<string>();

  return (
    <AbsoluteFill style={{ background: "#04060a" }}>
      {/* Subtle low-volume cinematic cello underscore */}
      <Audio src={staticFile("audio/bgm/fairytale_cello_noir.mp3")} volume={0.11} loop />
      <TransitionSeries>
        {ir.segments.map((seg, idx) => {
          const segFrames = Math.max(
            24,
            seg.subShots.reduce((s, sub) => s + Math.max(24, Math.round(sub.durationSec * fps)), 0)
          );
          const scene = sceneMap.get(seg.sceneId) || fallbackScene;
          const candidate = ERA_LABELS[scene.stageKey] || null;
          let eraCard: { year: string; sub: string } | null = null;
          if (candidate && !seenEras.has(candidate.year)) {
            seenEras.add(candidate.year);
            eraCard = candidate;
          }
          return (
            <React.Fragment key={seg.segmentNumber}>
              {idx > 0 && (
                <TransitionSeries.Transition
                  presentation={fade()}
                  timing={linearTiming({ durationInFrames: SEG_FADE_FRAMES })}
                />
              )}
              <TransitionSeries.Sequence durationInFrames={segFrames}>
                <SegmentStage
                  segment={seg}
                  scene={scene}
                  charMap={charMap}
                  fps={fps}
                  eraCard={eraCard}
                />
              </TransitionSeries.Sequence>
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
