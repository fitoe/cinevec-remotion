/**
 * CineVec Director IR (`cinevec.director-ir/v1`)
 *
 * 吸收 Huobao Drama 三段式编剧/资产/分镜方法论，并专为纯矢量引擎设计的确定性中间表示：
 *   1. `script_rewriter` 规范：标准分场剧本（## S01 | 内景 · 地点 | 时间）
 *   2. `extractor` 规范：角色多造型卡（stylings[]）+ 地点时段场景去重 + 道具判定三问（0–3 个核心道具）
 *   3. `storyboard_breaker` 规范：8–15s 分镜段落（单场景）× 2–4 个子镜头（2–6s 蒙太奇硬切）+ 台词时长下限硬约束
 *   4. 零自然语言正则猜测：每个子镜头直接给出景别、运镜参数、角色坐标/朝向/动作/半身姿态、特写道具与转场类型
 */

export type IRShotFraming = "WS" | "FS" | "MS" | "MCU" | "CU" | "ECU";
export type IRCameraMove = "static" | "push_in" | "pull_out" | "pan_left" | "pan_right" | "track";
export type IRFullAction = "idle" | "walk" | "talk";
export type IRHalfPose = "idle" | "talk" | "three_fingers" | "awkward_freeze" | "phone_hold";
export type IRTransitionOut = "cut" | "fade" | "flash_white" | "warp_blue";
export type IRLutPreset = "kodak2383" | "noir_gothic" | "retro_1987" | "nolan_steel" | "neutral";
export type IRStageKey =
  | "clinic_2009_night"
  | "office_2026_night"
  | "street_1987_morning"
  | "barbershop_1987"
  | "hospital_1987"
  | "street_1994"
  | "dinner_1994"
  | "teahouse_1994"
  | "park_1994";

export type IREcuPropKey =
  | "none"
  | "landline_refunds"
  | "mirror_graying"
  | "pocket_watch"
  | "pocket_watch_years"
  | "wechat_phone"
  | "broken_pencil"
  | "policy_docs"
  | "father_note_rice";

export interface IRCharacterStyling {
  id: string;
  name: string;
  /** 映射到矢量皮肤库（如 akun_1987 / akun_1994 / akun_2009 / akun_2026） */
  skinKey: string;
  notes?: string;
}

export interface IRCharacter {
  id: string;
  name: string;
  role: "protagonist" | "supporting" | "extra";
  defaultSkinKey: string;
  appearance: string;
  stylings?: IRCharacterStyling[];
}

export interface IRScene {
  id: string;
  location: string;
  time: string;
  stageKey: IRStageKey;
  lut: IRLutPreset;
  lighting: string;
}

export interface IRProp {
  id: string;
  name: string;
  ecuKey: IREcuPropKey;
  description: string;
}

export interface IRActorPlacement {
  characterId: string;
  stylingId?: string;
  /** 1280 舞台横向坐标（建议 280..1000） */
  x: number;
  facing: 1 | -1;
  fullAction?: IRFullAction;
  halfPose?: IRHalfPose;
  speaking?: boolean;
  scale?: number;
}

export interface IRSubShot {
  id: string;
  /** 子镜头时长（秒，建议 2–6s） */
  durationSec: number;
  framing: IRShotFraming;
  camera: {
    move: IRCameraMove;
    zoomFrom?: number;
    zoomTo?: number;
    panXFrom?: number;
    panXTo?: number;
    handheld?: number;
  };
  /** 若非 none，则本子镜头直接切为纯矢量微距特写插入镜头 */
  ecuProp?: IREcuPropKey;
  actors: IRActorPlacement[];
  /** 画面动作简述（仅用于工程可读与字幕兜底） */
  visualBeat: string;
  dialogue?: {
    speaker: string;
    text: string;
    emotion?: string;
  } | null;
  /** Audio-First TTS relative path inside `public/` (e.g. `audio/huobao_ep01/S01-2.mp3`) */
  audioUrl?: string;
  audioDurationSec?: number;
  /** Optional SFX relative path inside `public/` */
  sfxUrl?: string;
  transitionOut?: IRTransitionOut;
}

export interface IRSegment {
  segmentNumber: number;
  title: string;
  beatType: "transition" | "narrative" | "climax";
  sceneId: string;
  atmosphere: string;
  bgmMood?: string;
  sfx?: string;
  subShots: IRSubShot[];
}

export interface CineVecDirectorIR {
  schema: "cinevec.director-ir/v1";
  title: string;
  episodeNumber: number;
  episodeTitle: string;
  fps: number;
  width: number;
  height: number;
  screenplay?: string;
  characters: IRCharacter[];
  scenes: IRScene[];
  props: IRProp[];
  segments: IRSegment[];
}

export interface IRValidationIssue {
  level: "error" | "warn";
  path: string;
  message: string;
}

/**
 * 硬门禁校验（吸收火宝台词时长下限 + 道具上限 + 资产引用完整性）：
 * - 道具数量 <= 3（宁少勿多）
 * - 每个段落至少 1 个子镜头，引用的 sceneId / characterId 必须存在
 * - 台词时长下限：段落总时长 >= 段内台词总字数 / 4.5 + 1.5s（不足时自动给出告警或可自动拉伸）
 */
export function validateDirectorIR(ir: CineVecDirectorIR): IRValidationIssue[] {
  const issues: IRValidationIssue[] = [];
  const charSet = new Set(ir.characters.map((c) => c.id));
  const sceneSet = new Set(ir.scenes.map((s) => s.id));

  if (ir.props.length > 3) {
    issues.push({
      level: "warn",
      path: "props",
      message: `道具数量为 ${ir.props.length}，超过火宝“宁少勿多 <= 3”规范`,
    });
  }

  for (const seg of ir.segments) {
    const segPath = `segments[${seg.segmentNumber}]`;
    if (!sceneSet.has(seg.sceneId)) {
      issues.push({ level: "error", path: segPath, message: `未知 sceneId: ${seg.sceneId}` });
    }
    if (!seg.subShots.length) {
      issues.push({ level: "error", path: segPath, message: "段落缺少 subShots" });
      continue;
    }

    let totalSec = 0;
    let totalDialogueChars = 0;
    seg.subShots.forEach((sub, idx) => {
      totalSec += sub.durationSec;
      if (sub.dialogue?.text) {
        totalDialogueChars += sub.dialogue.text.replace(/[，。！？、：“”「」\s]/g, "").length;
      }
      for (const act of sub.actors || []) {
        if (!charSet.has(act.characterId)) {
          issues.push({
            level: "error",
            path: `${segPath}.subShots[${idx}]`,
            message: `未知 characterId: ${act.characterId}`,
          });
        }
      }
    });

    const minDur = totalDialogueChars > 0 ? totalDialogueChars / 4.5 + 1.5 : 3;
    if (totalSec + 0.01 < minDur) {
      issues.push({
        level: "warn",
        path: segPath,
        message: `台词 ${totalDialogueChars} 字需要至少 ${minDur.toFixed(1)}s，当前段落仅 ${totalSec.toFixed(1)}s`,
      });
    }
  }
  return issues;
}

/** 自动按台词时长下限修正每个子镜头时长，确保字幕和表演不赶场 */
export function enforceDialogueDurationFloor(ir: CineVecDirectorIR): CineVecDirectorIR {
  for (const seg of ir.segments) {
    for (const sub of seg.subShots) {
      const chars = sub.dialogue?.text
        ? sub.dialogue.text.replace(/[，。！？、：“”「」\s]/g, "").length
        : 0;
      const minSub = chars > 0 ? Math.max(2.4, chars / 4.5 + 0.9) : 2.2;
      if (sub.durationSec < minSub) {
        sub.durationSec = Number(minSub.toFixed(1));
      }
    }
  }
  return ir;
}
