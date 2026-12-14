const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8765;
const ROOT = __dirname;
const LINZHI_VIDEO = path.resolve(ROOT, "..", "..", "林芝.mp4");
const VISION_REGISTRY_PATH = path.join(ROOT, "vision_registry.json");
const VISION_SAMPLES_DIR = path.join(ROOT, "assets", "vision_samples");
if (!fs.existsSync(VISION_SAMPLES_DIR)) fs.mkdirSync(VISION_SAMPLES_DIR, { recursive: true });
const SCENIC_VIDEO_DIR = "D:\\Users\\Administrator\\Downloads\\林芝风景";
const SCENIC_VIDEO_MAP = {
  kading: "卡定沟.mp4",
  cuomu: "措木及日.mp4",
  walnut: "千年核桃王.mp4",
  niyangge: "尼洋阁.mp4",
  cypress: "世界柏树王.mp4",
  gala: "嘎拉桃花村.mp4",
  yani: "雅尼湿地.mp4",
  sejila: "色季拉·鲁朗林海.mp4",
  lulang: "鲁朗小镇.mp4",
  namcha: "南迦巴瓦.mp4"
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4"
};

// 10 分钟天气缓存，避免重复请求
const weatherCache = new Map();

function readVisionRegistry() {
  try {
    return JSON.parse(fs.readFileSync(VISION_REGISTRY_PATH, "utf-8"));
  } catch (_) {
    return { version: 1, physical_map_ref: null, custom_samples: [], stats: { totalLocks: 0, perSpot: {} }, logs: [] };
  }
}

function writeVisionRegistry(reg) {
  reg.updatedAt = new Date().toISOString();
  fs.writeFileSync(VISION_REGISTRY_PATH, JSON.stringify(reg, null, 2), "utf-8");
}

function readJsonBody(req, maxBytes = 4 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function fetchOpenMeteo(lat, lon) {
  return new Promise((resolve, reject) => {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day` +
      `&timezone=Asia%2FShanghai`;
    const req = https.get(url, { timeout: 5500 }, (resp) => {
      if (resp.statusCode !== 200) {
        resp.resume();
        return reject(new Error(`HTTP ${resp.statusCode}`));
      }
      let raw = "";
      resp.on("data", (chunk) => (raw += chunk));
      resp.on("end", () => {
        try {
          resolve(JSON.parse(raw));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("timeout"));
    });
    req.on("error", reject);
  });
}

function streamVideoFile(req, res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Video Not Found");
    return;
  }
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 1024 * 1024 * 2 - 1, fileSize - 1);
    if (isNaN(start) || start >= fileSize) {
      res.writeHead(416, { "Content-Range": `bytes */${fileSize}` });
      res.end();
      return;
    }
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": "video/mp4"
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      "Accept-Ranges": "bytes",
      "Content-Length": fileSize,
      "Content-Type": "video/mp4"
    });
    fs.createReadStream(filePath).pipe(res);
  }
}

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const urlPath = decodeURIComponent(parsed.pathname);

  // 1) 林芝实景视频流接口（支持 Range 拖拽缓冲）
  if (urlPath === "/media/linzhi.mp4") {
    return streamVideoFile(req, res, LINZHI_VIDEO);
  }

  // 1b) 巴宜十景专属实景视频 1对1 流式接口（对号入座）
  const scenicMatch = urlPath.match(/^\/media\/scenic\/([a-z]+)\.mp4$/);
  if (scenicMatch && SCENIC_VIDEO_MAP[scenicMatch[1]]) {
    const scenicPath = path.join(SCENIC_VIDEO_DIR, SCENIC_VIDEO_MAP[scenicMatch[1]]);
    if (fs.existsSync(scenicPath)) {
      return streamVideoFile(req, res, scenicPath);
    }
    return streamVideoFile(req, res, LINZHI_VIDEO);
  }

  // 2b) 后台视觉实物样本库与识别日志接口（持久化记录实物特征与识别稳定性统计）
  if (urlPath === "/api/vision/registry" && req.method === "GET") {
    const reg = readVisionRegistry();
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        ok: true,
        physical_map_ref: reg.physical_map_ref,
        custom_samples: reg.custom_samples || [],
        stats: reg.stats || { totalLocks: 0, perSpot: {} },
        recent_logs: (reg.logs || []).slice(-20)
      })
    );
    return;
  }

  if (urlPath === "/api/vision/log" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const reg = readVisionRegistry();
      if (!reg.stats) reg.stats = { totalLocks: 0, perSpot: {} };
      if (!reg.logs) reg.logs = [];
      const entry = {
        ts: new Date().toISOString(),
        kind: body.kind || "spot",
        targetId: body.targetId,
        label: body.label || "",
        confidencePct: Number(body.confidencePct) || 0,
        marginPct: Number(body.marginPct) || 0,
        sourceTag: body.sourceTag || "unknown",
        via: body.via || "camera"
      };
      reg.logs.push(entry);
      if (reg.logs.length > 300) reg.logs = reg.logs.slice(-300);
      reg.stats.totalLocks = (reg.stats.totalLocks || 0) + 1;
      const k = String(entry.label || entry.targetId);
      const ps = reg.stats.perSpot[k] || { count: 0, avgConfidence: 0 };
      ps.avgConfidence = Math.round((ps.avgConfidence * ps.count + entry.confidencePct) / (ps.count + 1));
      ps.count += 1;
      ps.lastSeen = entry.ts;
      reg.stats.perSpot[k] = ps;
      writeVisionRegistry(reg);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, totalLocks: reg.stats.totalLocks }));
    } catch (err) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: String(err.message || err) }));
    }
    return;
  }

  if (urlPath === "/api/vision/sample" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const m = String(body.imageDataUrl || "").match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
      if (!m || !body.targetId) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: "Invalid sample payload" }));
        return;
      }
      const ext = m[1] === "jpeg" ? "jpg" : m[1];
      const fname = `sample_${body.kind || "spot"}_${body.targetId}_${Date.now()}.${ext}`;
      fs.writeFileSync(path.join(VISION_SAMPLES_DIR, fname), Buffer.from(m[2], "base64"));

      const reg = readVisionRegistry();
      if (!reg.custom_samples) reg.custom_samples = [];
      const rec = {
        id: fname,
        kind: body.kind || "spot",
        targetId: body.targetId,
        label: body.label || String(body.targetId),
        image: `/assets/vision_samples/${fname}`,
        createdAt: new Date().toISOString()
      };
      reg.custom_samples.push(rec);
      writeVisionRegistry(reg);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, sample: rec, count: reg.custom_samples.length }));
    } catch (err) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: String(err.message || err) }));
    }
    return;
  }

  // 2) 林芝实时气象接口（Open-Meteo 实时拉取 + 缓存 + 优雅降级）
  if (urlPath === "/api/weather") {
    const lat = Number(parsed.searchParams.get("lat")) || 29.649;
    const lon = Number(parsed.searchParams.get("lon")) || 94.362;
    const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    const now = Date.now();
    const cached = weatherCache.get(key);
    if (cached && now - cached.ts < 10 * 60 * 1000) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, source: "live", cached: true, ...cached.data }));
      return;
    }
    try {
      const json = await fetchOpenMeteo(lat, lon);
      const cur = json.current || {};
      const payload = {
        temp: cur.temperature_2m,
        apparent: cur.apparent_temperature,
        humidity: cur.relative_humidity_2m,
        wind: cur.wind_speed_10m,
        code: cur.weather_code,
        isDay: cur.is_day,
        observedAt: cur.time
      };
      weatherCache.set(key, { ts: now, data: payload });
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, source: "live", cached: false, ...payload }));
    } catch (err) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, source: "fallback", error: String(err.message || err) }));
    }
    return;
  }

  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT, safePath === "\\" || safePath === "/" ? "index.html" : safePath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Nyingchi Tibetan AR Demo running at http://127.0.0.1:${PORT}`);
});
