# cinevec-remotion

**CineVec × Remotion 纯矢量电影制作与预览工作台**。作为 `@cinevec/engine` 的 Remotion 宿主工程，负责多轨时间线合成、内置 `<DirectorShell>` 实时审片与多格式导出（HTML5 / MP4 / VF02）。

---

## 与其他项目的关系

- **`../cinevec-engine`**：核心纯矢量角色骨骼、镜头语法、硬门禁 CLI、资产拆解与 `cinevec-preview` 服务（本项目通过 `file:../cinevec-engine` 本地引用）。
- **`../vectorfilm-works`**：制片规划与长篇分集规格。
- **`../vectorfilm`**：Rust `VF02` `.vf` 编码与播放器运行时。
- 独立影片资产与成片目录建议放在仓库外（例如 `X:\films\<slug>\`），避免大体积音频/图片污染代码仓库。

## 环境要求

- Node.js 18+
- FFmpeg / FFprobe（音视频探测、口型波形提取与 MP4 编码）
- Python 3.10+（可选：`edge-tts` 或本地 `Fun-CosyVoice3` 配音）

## 常用脚本

```powershell
# 启动依赖检查与核心引擎 27 套测试 + 打包检查
npm run verify

# 启动 Remotion Studio（端口 7920）
npm run studio

# 启动导演审片台预览（端口 7879）
npm run preview

# 导出影片（按需手动执行）
npm run render        # 渲染 MP4
npm run export:vf     # 导出 VF02 纯矢量成片
npm run qa:vf         # VF 质量门禁
```

## 目录说明

- `scripts/`：工作流与工具脚本
  - `vectorfilm_studio_workflow.py`：工业化多智能体双轨制片工作流（默认方案 A · 0 Carbon：`Helium` + `Neon` + `Tier 0` 硬门禁）
  - `export-grimm-cinema-vf.mjs` / `vf-quality-gate.mjs` / `publish-guarded.mjs`：VF02 导出与质检
- `src/`：Remotion 组合入口、`<DirectorShell>` 预览 UI 以及可复用演示（如 `src/mocap-ad/`）
- `public/spine/`：可复用的 Spine 骨骼示例资产
- `.gitignore`：已忽略本地草稿目录（`productions/snow-white-*/`、`public/assets/snow_white_ai/`）

## 预览外部影片项目

在**本目录**下启动 `cinevec-preview`（复用本项目的 `node_modules` 与 `esbuild`/`remotion`）：

```powershell
node ..\cinevec-engine\bin\cinevec-preview.mjs `
  --entry "X:\films\snow-white\src\director-entry.tsx" `
  --port 7879 `
  --public "X:\films\snow-white\previews"
```

打开 `http://127.0.0.1:7879/` 即可实时审片、切换分幕/全片连播，并使用 3 档 `BT.709` MP4 导出 presets 与一键取消清理功能。
