/**
 * 《重生之回到40年前做医美》· CineVec 原生 AI 导演 IR 驱动纯矢量版 (`HuobaoAiEp01`)
 *
 * 吸收 Huobao 三段式编剧/资产/分镜方法论，由 `scripts/ai-director-pipeline.mjs` (DeepSeek)
 * 直接生成确定性 `cinevec.director-ir/v1`（16 段落 / 48 个蒙太奇子镜头），
 * 交由通用 `<DirectorIRPlayer />` 零正则猜测逐帧渲染。
 */
import React from "react";
import { DirectorIRPlayer, computeDirectorIRFrames } from "../director-ir/DirectorIRPlayer";
import type { CineVecDirectorIR } from "../director-ir/schema";
import rawIR from "./director-ir.json";

const directorIR = rawIR as unknown as CineVecDirectorIR;

export const HUOBAO_EP01_FPS = directorIR.fps || 24;
export const HUOBAO_AI_EP01_FRAMES = computeDirectorIRFrames(directorIR);

export const HuobaoAiEp01Film: React.FC = () => {
  return <DirectorIRPlayer ir={directorIR} />;
};
