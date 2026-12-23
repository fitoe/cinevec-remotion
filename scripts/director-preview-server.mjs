#!/usr/bin/env node
/**
 * Minimal AI-Director Preview & 1-Click Export Server (`scripts/director-preview-server.mjs`)
 *
 * Clean cinema review UI (zero manual editing clutter) powered by `@remotion/player`:
 *  - Full 24fps lossless rendering (Multi-Plane Parallax + BVH Mocap + 2-Bone IK + J/L-Cut sync)
 *  - 1-Click Export HTML5 (standalone folder with index.html + bundle + audio)
 *  - 1-Click Export MP4 (`npx remotion render`)
 *  - 1-Click Export `.vf` (with 8-lock quality gate)
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveProjectEntry } from "./project-registry.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const OUT_DIR = path.join(ROOT, "out");
const DIST_DIR = path.join(OUT_DIR, "_director_ui");
const VF_CLI = "C:\\Users\\imjzq\\Projects\\vectorfilm\\target\\release\\vectorfilm-cli.exe";
const PORT = Number(process.env.PORT || process.argv[2] || 7879);

fs.mkdirSync(DIST_DIR, { recursive: true });

// Bundle DirectorApp.tsx via Remotion's bundled esbuild (< 500ms)
const esbuildPkg = path.join(ROOT, "node_modules", "esbuild", "lib", "main.js");
const { build } = await import(pathToFileURL(esbuildPkg).href);
const bundlePath = path.join(DIST_DIR, "director-app.js");

let BUILD_VERSION = Date.now();
let LAST_BUILD_MAX_MTIME = 0;
let ACTIVE_REBUILD = null;

const WATCH_DIRS = [
  path.join(ROOT, "src"),
  path.resolve(ROOT, "..", "cinevec-engine", "src"),
];

function getLatestSourceMtime(dir) {
  let max = 0;
  if (!fs.existsSync(dir)) return max;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = getLatestSourceMtime(full);
      if (sub > max) max = sub;
    } else if (/\.(ts|tsx|js|jsx|mjs|json|css)$/i.test(entry.name)) {
      const m = fs.statSync(full).mtimeMs;
      if (m > max) max = m;
    }
  }
  return max;
}

function getAllSourceMaxMtime() {
  return Math.max(...WATCH_DIRS.map(getLatestSourceMtime));
}

async function buildUiBundle() {
  const t0 = Date.now();
  await build({
    entryPoints: [path.join(ROOT, "src", "director-ui", "DirectorApp.tsx")],
    bundle: true,
    format: "iife",
    platform: "browser",
    outfile: bundlePath,
    jsx: "automatic",
    nodePaths: [path.join(ROOT, "node_modules")],
    define: { "process.env.NODE_ENV": '"production"' },
    minify: true,
  });
  LAST_BUILD_MAX_MTIME = getAllSourceMaxMtime();
  BUILD_VERSION = Date.now();
  console.log(`[DirectorPreview] Built clean cinema UI bundle (v=${BUILD_VERSION}) in ${Date.now() - t0}ms`);
}

async function ensureFreshBundle() {
  const latest = getAllSourceMaxMtime();
  if (latest <= LAST_BUILD_MAX_MTIME) return;
  if (!ACTIVE_REBUILD) {
    ACTIVE_REBUILD = buildUiBundle().finally(() => {
      ACTIVE_REBUILD = null;
    });
  }
  await ACTIVE_REBUILD;
}

await buildUiBundle();

const INDEX_HTML = (standalone = false, inlineScript = "", inlineAudioJson = "", defaultEp = "GrimmFullEp01") => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>CineVec · AI 导演审片台</title>
  <style>html,body{margin:0;padding:0;background:#07070d;}</style>
  ${
    standalone
      ? `<script>
window.__STANDALONE_HTML5__=true;
window.__DEFAULT_EP__=${JSON.stringify(defaultEp)};
window.__INLINE_AUDIO__=${inlineAudioJson || "{}"};
(function(){
  const map=window.__INLINE_AUDIO__;
  const resolve=(u)=>{if(typeof u!=="string")return u;const k=u.replace(/^(\\.?\\/|public\\/)+/,"");return map[k]||u;};
  const desc=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,"src");
  if(desc&&desc.set){
    Object.defineProperty(HTMLMediaElement.prototype,"src",{
      get:function(){return desc.get.call(this);},
      set:function(v){return desc.set.call(this,resolve(v));}
    });
  }
  const origSetAttr=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(n,v){
    if(this instanceof HTMLMediaElement&&n==="src")v=resolve(v);
    return origSetAttr.call(this,n,v);
  };
})();
</script>`
      : ""
  }
</head>
<body>
  <div id="root"></div>
  ${standalone ? `<script>${inlineScript}</script>` : `<script src="./director-app.js?v=${BUILD_VERSION}"></script>`}
</body>
</html>`;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".vf": "application/octet-stream",
  ".glb": "model/gltf-binary",
  ".vrm": "model/gltf-binary",
  ".wasm": "application/wasm",
};

function spawnTrackedJob(cmd, args, onLine) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: ROOT, shell: true, stdio: ["ignore", "pipe", "pipe"] });
    let errBuf = "";
    const handleChunk = (buf) => {
      const txt = buf.toString();
      errBuf += txt;
      for (const line of txt.split(/[\r\n]+/)) {
        if (line.trim()) onLine(line.trim());
      }
    };
    child.stdout.on("data", handleChunk);
    child.stderr.on("data", handleChunk);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(errBuf.slice(-400) || `exit ${code}`));
    });
  });
}

const exportJobs = new Map();

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const pathname = decodeURIComponent(url.pathname);

  // Poll Real-Time Export Job Status
  if (pathname === "/api/export-status" && req.method === "GET") {
    const jobId = url.searchParams.get("jobId") || "";
    const job = exportJobs.get(jobId);
    if (!job) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "Job not found" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(job));
    return;
  }

  // Unified Official Export Endpoint (async job + real stdout/stderr progress parsing + multi-aspect MP4!)
  if (pathname === "/api/export" && req.method === "POST") {
    const epId = url.searchParams.get("id") || "GrimmFullEp01";
    const fmt = url.searchParams.get("fmt") || "html";
    const resOpt = url.searchParams.get("res") || "orig";
    const fps = url.searchParams.get("fps") || "24";
    const aspect = url.searchParams.get("aspect") || "16:9";
    const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const job = {
      ok: true,
      jobId,
      status: "running",
      percent: 4,
      stageText: "正在初始化导出任务...",
      fileName: "",
      sizeLabel: "",
      downloadUrl: "",
      error: "",
    };
    exportJobs.set(jobId, job);

    // Immediately return jobId so HTTP never blocks or times out!
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true, jobId }));

    // Execute real export asynchronously & stream real frame progress
    (async () => {
      try {
        if (fmt === "mp4") {
          const scale = resOpt === "1920x1080" ? "1.5" : resOpt === "854x480" ? "0.667" : "1";
          const aspectTag = aspect === "16:9" ? "" : `-${aspect.replace(":", "x")}`;
          const baseName = `${epId}-${resOpt === "orig" ? "720p" : resOpt}`;
          const masterMp4 = path.join(OUT_DIR, `${baseName}.mp4`);
          const fileName = `${baseName}${aspectTag}.mp4`;
          const outMp4 = path.join(OUT_DIR, fileName);
          job.stageText = "正在打包 Remotion 工程...";
          await spawnTrackedJob("npx", ["remotion", "render", "src/index.ts", epId, masterMp4, "--scale", scale], (ln) => {
            const mBund = ln.match(/Bundling\s+(\d+)%/i);
            const mRend = ln.match(/Rendered\s+(\d+)\/(\d+)/i);
            const mEnc = ln.match(/Encoded\s+(\d+)\/(\d+)/i);
            if (mBund) {
              job.percent = Math.max(job.percent, Math.round(Number(mBund[1]) * 0.12));
              job.stageText = `正在打包工程 (${mBund[1]}%)...`;
            } else if (mRend) {
              const cur = Number(mRend[1]), tot = Math.max(1, Number(mRend[2]));
              job.percent = Math.min(78, 12 + Math.round((cur / tot) * 66));
              job.stageText = `正在渲染帧：${cur} / ${tot} (${Math.round((cur / tot) * 100)}%)`;
            } else if (mEnc) {
              const cur = Number(mEnc[1]), tot = Math.max(1, Number(mEnc[2]));
              job.percent = Math.min(90, 78 + Math.round((cur / tot) * 12));
              job.stageText = `正在 FFmpeg 编码母版：${cur} / ${tot}`;
            } else if (/Stitching|Combining/i.test(ln)) {
              job.percent = 92;
              job.stageText = "正在封装音视频流...";
            }
          });
          if (aspect !== "16:9") {
            const vfMap = {
              "9:16": "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920:flags=lanczos",
              "4:5": "crop=ih*4/5:ih:(iw-ih*4/5)/2:0,scale=1080:1350:flags=lanczos",
              "1:1": "crop=ih:ih:(iw-ih)/2:0,scale=1080:1080:flags=lanczos",
            };
            const vf = vfMap[aspect];
            if (vf) {
              job.percent = 94;
              job.stageText = `正在智能居中裁切并转码为 ${aspect} 平台成片...`;
              await spawnTrackedJob("ffmpeg", ["-y", "-i", masterMp4, "-vf", vf, "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-c:a", "copy", outMp4], () => {});
            }
          }
          const sz = fs.statSync(outMp4).size;
          Object.assign(job, {
            status: "done",
            percent: 100,
            fileName,
            sizeLabel: `${(sz / 1024 / 1024).toFixed(2)} MB（${aspect}）`,
            downloadUrl: `/download/${encodeURIComponent(fileName)}`,
            stageText: `✅ 导出完成：${fileName}（${(sz / 1024 / 1024).toFixed(2)} MB · ${aspect}）`,
          });
          return;
        }

        const proj = resolveProjectEntry(epId, OUT_DIR);

        if (fmt === "vf") {
          job.stageText = "正在编译多平面纯矢量骨骼并执行 9 重物理与视觉质检...";
          await spawnTrackedJob("node", [proj.vfScript], (ln) => {
            if (ln.includes("Wrote scene JSON")) { job.percent = 45; job.stageText = "已生成矢量工程，正在打包 VF02..."; }
            else if (ln.includes("exported ")) { job.percent = 70; job.stageText = "已打包 VF02，正在渲染封面与 9 重质检..."; }
            else if (ln.includes("VISUAL-QA-GATE] PASSED")) { job.percent = 95; job.stageText = "9 重物理与视觉质检全项通过！"; }
          });
          const vfOut = proj.vfPath;
          const sz = fs.statSync(vfOut).size;
          Object.assign(job, {
            status: "done",
            percent: 100,
            fileName: `${proj.slug}.vf`,
            sizeLabel: `${(sz / 1024 / 1024).toFixed(2)} MB`,
            downloadUrl: `/download/${proj.slug}/${proj.slug}.vf`,
            stageText: `✅ 导出完成：${proj.slug}.vf（${(sz / 1024 / 1024).toFixed(2)} MB）`,
          });
          return;
        }

        if (fmt === "html") {
          job.percent = 30;
          job.stageText = "正在打包与预览 100% 像素级一致的单文件离线 HTML5...";
          const fileName = `${epId}-player.html`;
          const outHtml = path.join(OUT_DIR, fileName);
          const jsCode = fs.readFileSync(bundlePath, "utf8").replace(/<\/script>/gi, "<\\/script>");
          const audioMap = {};
          const collectAudio = (dir) => {
            if (!fs.existsSync(dir)) return;
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                if (entry.name === "v2") continue;
                collectAudio(full);
              } else if (entry.name.endsWith(".mp3")) {
                const rel = path.relative(PUBLIC_DIR, full).replace(/\\/g, "/");
                audioMap[rel] = `data:audio/mpeg;base64,${fs.readFileSync(full).toString("base64")}`;
              }
            }
          };
          collectAudio(path.join(PUBLIC_DIR, "audio"));
          fs.writeFileSync(outHtml, INDEX_HTML(true, jsCode, JSON.stringify(audioMap), epId), "utf8");
          const sz = fs.statSync(outHtml).size;
          Object.assign(job, {
            status: "done",
            percent: 100,
            fileName,
            sizeLabel: `${(sz / 1024 / 1024).toFixed(2)} MB（100% 与预览一致 · 离线单文件）`,
            downloadUrl: `/download/${encodeURIComponent(fileName)}`,
            stageText: `✅ 导出完成：${fileName}（${(sz / 1024 / 1024).toFixed(2)} MB）`,
          });
          return;
        }

        // Official Rust vectorfilm-cli.exe export for webm / gif / swf
        const sceneJson = proj.sceneJson;
        if (!fs.existsSync(sceneJson)) {
          job.stageText = "正在准备矢量工程文件...";
          await spawnTrackedJob("node", [proj.vfScript], () => {});
        }
        const ext = fmt === "html" ? "html" : fmt;
        const fileName = `${proj.slug}.${ext}`;
        const outPath = path.join(proj.dir, fileName);
        const cliArgs = ["export", `"${sceneJson}"`, "--fps", fps, "--out", `"${outPath}"`];
        if (resOpt !== "orig" && resOpt.includes("x")) {
          const [w, h] = resOpt.split("x");
          cliArgs.push("--width", w, "--height", h);
        }
        job.percent = 35;
        job.stageText = `正在调用官方 Rust 引擎导出 ${ext.toUpperCase()}...`;
        await spawnTrackedJob(`"${VF_CLI}"`, cliArgs, (ln) => {
          if (ln.includes("exported")) { job.percent = 92; job.stageText = ln; }
        });
        const sz = fs.statSync(outPath).size;
        Object.assign(job, {
          status: "done",
          percent: 100,
          fileName,
          sizeLabel: `${(sz / 1024 / 1024).toFixed(2)} MB`,
          downloadUrl: `/download/${proj.slug}/${encodeURIComponent(fileName)}`,
          stageText: `✅ 导出完成：${fileName}（${(sz / 1024 / 1024).toFixed(2)} MB）`,
        });
      } catch (e) {
        Object.assign(job, {
          status: "error",
          percent: 0,
          error: String(e.message || e),
          stageText: `❌ 导出失败：${e.message || e}`,
        });
      }
    })();
    return;
  }

  // Force-Download endpoint (Content-Disposition: attachment)
  if (pathname.startsWith("/download/")) {
    const rel = pathname.slice("/download/".length).replace(/\.\./g, "");
    const target = path.join(OUT_DIR, rel);
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      const ext = path.extname(target).toLowerCase();
      const base = path.basename(target);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${base}"`,
        "Content-Length": fs.statSync(target).size,
      });
      fs.createReadStream(target).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end("File not found");
    return;
  }

  // Serve Main UI (strict no-store so browser NEVER plays a stale cached bundle)
  const NO_CACHE = {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache",
    Expires: "0",
  };
  if (pathname === "/" || pathname === "/index.html") {
    await ensureFreshBundle();
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", ...NO_CACHE });
    res.end(INDEX_HTML(false));
    return;
  }
  if (pathname === "/director-app.js") {
    await ensureFreshBundle();
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8", ...NO_CACHE });
    fs.createReadStream(bundlePath).pipe(res);
    return;
  }

  // Serve /out/* exports & /public/* or /* audio assets (for Remotion staticFile)
  let filePath = null;
  if (pathname.startsWith("/out/")) {
    filePath = path.join(OUT_DIR, pathname.slice(5));
  } else if (pathname.startsWith("/public/")) {
    filePath = path.join(PUBLIC_DIR, pathname.slice(8));
  } else {
    filePath = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ""));
  }

  if (filePath && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const stat = fs.statSync(filePath);
    const range = req.headers.range;
    if (range) {
      const [sStr, eStr] = range.replace(/bytes=/, "").split("-");
      const start = parseInt(sStr, 10);
      const end = eStr ? parseInt(eStr, 10) : stat.size - 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Content-Type": MIME[ext] || "application/octet-stream",
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        "Content-Length": stat.size,
        "Accept-Ranges": "bytes",
        "Content-Type": MIME[ext] || "application/octet-stream",
      });
      fs.createReadStream(filePath).pipe(res);
    }
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[DirectorPreview] AI 导演极简审片台已就绪: http://127.0.0.1:${PORT}`);
});
