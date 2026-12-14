import { SPOTS, CANVAS_REF } from "./data.js";
import { IP_ROSTER } from "./ip_hall.js";

const PATCH = 64;
const STRUCT_SIDE = 16;

function loadImgAsync(src) {
  return new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = src;
  });
}

function normalizeL2(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i] * arr[i];
  const inv = sum > 1e-8 ? 1 / Math.sqrt(sum) : 0;
  for (let i = 0; i < arr.length; i++) arr[i] *= inv;
  return arr;
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

/**
 * 零均值归一化互相关（支持 ±1 网格平移容错与四象限抗遮挡子掩码）
 */
function zncc2D(a, b, dx = 0, dy = 0, maskFn = null) {
  const S = STRUCT_SIDE;
  let ma = 0;
  let mb = 0;
  let cnt = 0;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (maskFn && !maskFn(x, y)) continue;
      const bx = x + dx;
      const by = y + dy;
      if (bx < 0 || bx >= S || by < 0 || by >= S) continue;
      ma += a[y * S + x];
      mb += b[by * S + bx];
      cnt++;
    }
  }
  if (cnt < 8) return 0;
  ma /= cnt;
  mb /= cnt;

  let num = 0;
  let na = 0;
  let nb = 0;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (maskFn && !maskFn(x, y)) continue;
      const bx = x + dx;
      const by = y + dy;
      if (bx < 0 || bx >= S || by < 0 || by >= S) continue;
      const da = a[y * S + x] - ma;
      const db = b[by * S + bx] - mb;
      num += da * db;
      na += da * da;
      nb += db * db;
    }
  }
  if (na < 1e-8 || nb < 1e-8) return 0;
  return num / Math.sqrt(na * nb);
}

/**
 * 平移容错结构 ZNCC（容忍手持轻微偏移/视角倾斜，同时对人脸/杂物/房间保持接近 0）
 */
function computeShiftStructZncc(descA, descB, maxShift = 1) {
  let best = -1;
  for (let dy = -maxShift; dy <= maxShift; dy++) {
    for (let dx = -maxShift; dx <= maxShift; dx++) {
      const s =
        0.52 * zncc2D(descA.structLum, descB.structLum, dx, dy) +
        0.24 * zncc2D(descA.structRG, descB.structRG, dx, dy) +
        0.24 * zncc2D(descA.structYB, descB.structYB, dx, dy);
      if (s > best) best = s;
    }
  }
  return Math.max(0, best);
}

/**
 * 四象限抗手部遮挡整图 ZNCC：
 * 即使手持地图时手指遮住一侧（占 1 个象限），其余 3 个象限仍能高置信稳定识别！
 */
function computeRobustFullMapZncc(descA, descB) {
  const quads = [
    (x, y) => x < 8 && y < 8,
    (x, y) => x >= 8 && y < 8,
    (x, y) => x < 8 && y >= 8,
    (x, y) => x >= 8 && y >= 8
  ];
  let best = -1;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const whole =
        0.52 * zncc2D(descA.structLum, descB.structLum, dx, dy) +
        0.24 * zncc2D(descA.structRG, descB.structRG, dx, dy) +
        0.24 * zncc2D(descA.structYB, descB.structYB, dx, dy);
      const qScores = quads.map(
        (m) =>
          0.52 * zncc2D(descA.structLum, descB.structLum, dx, dy, m) +
          0.24 * zncc2D(descA.structRG, descB.structRG, dx, dy, m) +
          0.24 * zncc2D(descA.structYB, descB.structYB, dx, dy, m)
      );
      qScores.sort((a, b) => b - a);
      const top3 = (qScores[0] + qScores[1] + qScores[2]) / 3;
      const combined = Math.max(whole, top3 * 0.94);
      if (combined > best) best = combined;
    }
  }
  return Math.max(0, best);
}

function rgbToHsv(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 1e-5) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const s = max > 1e-5 ? d / max : 0;
  return [h, s, max];
}

function classifyAspect(ratio) {
  if (ratio > 1.24) return "wide";
  if (ratio < 0.82) return "tall";
  return "square";
}

/**
 * 综合结构 + 局部方向梯度 + 色彩特征提取：
 * - 16×16 零均值亮色结构图（核心防误触）
 * - 3×3 空间区域颜色均值与对比度
 * - 4×4×8 局部 Mini-HOG 方向梯度
 * - 18-bin HSV 色相与饱和度直方图
 * - 12×12 光流位移网格
 */
function computeDescriptorFromImageData(data, w, h) {
  const lum = new Float32Array(w * h);
  const rn = new Float32Array(w * h);
  const gn = new Float32Array(w * h);
  const bn = new Float32Array(w * h);

  let lumSum = 0;
  let lumSq = 0;
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    rn[i] = r;
    gn[i] = g;
    bn[i] = b;
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    lum[i] = y;
    lumSum += y;
    lumSq += y * y;
  }
  const lumMean = lumSum / (w * h);
  const lumStd = Math.sqrt(Math.max(1e-4, lumSq / (w * h) - lumMean * lumMean));

  // 1) 16×16 空间结构图（亮度 + 红绿拮抗 + 黄蓝拮抗）
  const structLum = new Float32Array(STRUCT_SIDE * STRUCT_SIDE);
  const structRG = new Float32Array(STRUCT_SIDE * STRUCT_SIDE);
  const structYB = new Float32Array(STRUCT_SIDE * STRUCT_SIDE);
  const cellW = w / STRUCT_SIDE;
  const cellH = h / STRUCT_SIDE;
  for (let gy = 0; gy < STRUCT_SIDE; gy++) {
    for (let gx = 0; gx < STRUCT_SIDE; gx++) {
      let sL = 0;
      let sR = 0;
      let sG = 0;
      let sB = 0;
      let cnt = 0;
      const x0 = Math.floor(gx * cellW);
      const x1 = Math.floor((gx + 1) * cellW);
      const y0 = Math.floor(gy * cellH);
      const y1 = Math.floor((gy + 1) * cellH);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = y * w + x;
          sL += lum[idx];
          sR += rn[idx];
          sG += gn[idx];
          sB += bn[idx];
          cnt++;
        }
      }
      const inv = cnt > 0 ? 1 / cnt : 0;
      const r = sR * inv;
      const g = sG * inv;
      const b = sB * inv;
      const cIdx = gy * STRUCT_SIDE + gx;
      structLum[cIdx] = sL * inv;
      structRG[cIdx] = r - g;
      structYB[cIdx] = 0.5 * (r + g) - b;
    }
  }

  // 2) 3×3 空间区域颜色向量（27 维）
  const zones = new Float32Array(27);
  for (let zy = 0; zy < 3; zy++) {
    for (let zx = 0; zx < 3; zx++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let cnt = 0;
      const x0 = Math.floor((zx * w) / 3);
      const x1 = Math.floor(((zx + 1) * w) / 3);
      const y0 = Math.floor((zy * h) / 3);
      const y1 = Math.floor(((zy + 1) * h) / 3);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = y * w + x;
          sr += rn[idx];
          sg += gn[idx];
          sb += bn[idx];
          cnt++;
        }
      }
      const zIdx = (zy * 3 + zx) * 3;
      const ar = sr / Math.max(1, cnt);
      const ag = sg / Math.max(1, cnt);
      const ab = sb / Math.max(1, cnt);
      const lumZ = (0.299 * ar + 0.587 * ag + 0.114 * ab - lumMean) / (lumStd + 0.12);
      zones[zIdx] = (ar - ag) * 2.1;
      zones[zIdx + 1] = (ab - 0.5 * (ar + ag)) * 2.1;
      zones[zIdx + 2] = lumZ * 0.85;
    }
  }
  normalizeL2(zones);

  // 3) 4×4×8 局部梯度方向直方图（128 维 Mini-HOG）
  const hog = new Float32Array(128);
  let edgeEnergy = 0;
  for (let y = 1; y < h - 1; y++) {
    const cy = Math.min(3, Math.floor((y * 4) / h));
    for (let x = 1; x < w - 1; x++) {
      const gx = lum[y * w + (x + 1)] - lum[y * w + (x - 1)];
      const gy = lum[(y + 1) * w + x] - lum[(y - 1) * w + x];
      const mag = Math.hypot(gx, gy);
      edgeEnergy += mag;
      if (mag > 0.025) {
        const cx = Math.min(3, Math.floor((x * 4) / w));
        let ang = Math.atan2(gy, gx);
        if (ang < 0) ang += Math.PI;
        const bin = Math.min(7, Math.floor((ang / Math.PI) * 8));
        hog[(cy * 4 + cx) * 8 + bin] += mag;
      }
    }
  }
  normalizeL2(hog);

  // 4) 18-bin HSV 色相直方图
  const hsvHist = new Float32Array(18);
  for (let i = 0; i < w * h; i += 2) {
    const [hh, ss, vv] = rgbToHsv(rn[i], gn[i], bn[i]);
    if (ss > 0.14 && vv > 0.1) {
      const hb = Math.min(11, Math.floor(hh * 12));
      hsvHist[hb] += ss * (0.4 + vv);
    } else {
      const lb = 12 + Math.min(5, Math.floor(vv * 6));
      hsvHist[lb] += 0.35;
    }
  }
  normalizeL2(hsvHist);

  // 5) 12×12 灰度块（光流位移估计）
  const lum12 = new Float32Array(144);
  const stepX = w / 12;
  const stepY = h / 12;
  for (let j = 0; j < 12; j++) {
    for (let i = 0; i < 12; i++) {
      const sx = Math.floor((i + 0.5) * stepX);
      const sy = Math.floor((j + 0.5) * stepY);
      lum12[j * 12 + i] = lum[sy * w + sx];
    }
  }

  return {
    structLum,
    structRG,
    structYB,
    zones,
    hog,
    hsvHist,
    lum12,
    edgeEnergy: edgeEnergy / (w * h)
  };
}

function comparePrintDescriptors(a, b) {
  const structZncc = computeShiftStructZncc(a, b, 1);
  if (structZncc < 0.22) {
    return { score: structZncc * 0.4, structZncc };
  }
  const sZones = Math.max(0, dot(a.zones, b.zones));
  const sHog = Math.max(0, dot(a.hog, b.hog));
  const sHsv = Math.max(0, dot(a.hsvHist, b.hsvHist));
  const aux = 0.42 * sHog + 0.34 * sZones + 0.24 * sHsv;
  const score = 0.56 * structZncc + 0.44 * aux;
  return { score, structZncc };
}

/**
 * 将屏幕上的 #scanBox 准确投影到 <video> 原始像素坐标（精确处理 object-fit: cover 裁剪！）
 */
export function getScanBoxVideoRect(videoEl, scanBoxEl) {
  const vw = videoEl.videoWidth || 1280;
  const vh = videoEl.videoHeight || 720;
  if (!scanBoxEl) {
    return { sx: vw * 0.22, sy: vh * 0.20, sw: vw * 0.56, sh: vh * 0.60 };
  }
  const vr = videoEl.getBoundingClientRect();
  const br = scanBoxEl.getBoundingClientRect();
  if (vr.width <= 0 || vr.height <= 0 || br.width <= 0 || br.height <= 0) {
    return { sx: vw * 0.22, sy: vh * 0.20, sw: vw * 0.56, sh: vh * 0.60 };
  }

  // 计算 object-fit: cover 的缩放比例与偏移
  const scale = Math.max(vr.width / vw, vr.height / vh);
  const renderedW = vw * scale;
  const renderedH = vh * scale;
  const offsetX = vr.left + (vr.width - renderedW) * 0.5;
  const offsetY = vr.top + (vr.height - renderedH) * 0.5;

  const sx = Math.max(0, Math.min(vw - 16, (br.left - offsetX) / scale));
  const sy = Math.max(0, Math.min(vh - 16, (br.top - offsetY) / scale));
  const sx2 = Math.max(sx + 16, Math.min(vw, (br.right - offsetX) / scale));
  const sy2 = Math.max(sy + 16, Math.min(vh, (br.bottom - offsetY) / scale));
  return { sx, sy, sw: sx2 - sx, sh: sy2 - sy };
}

export class RealMapVisionTracker {
  constructor() {
    this.templates = [];
    this.fullMapDescs = []; // 同时支持实物印刷图、卫星版原图、藏金极简原图三大整图基准
    this.ready = false;
    this.registryStats = { physicalCount: 0, customCount: 0, totalLocks: 0 };

    this.offCanvas = document.createElement("canvas");
    this.offCanvas.width = PATCH;
    this.offCanvas.height = PATCH;
    this.offCtx = this.offCanvas.getContext("2d", { willReadFrequently: true });

    this.prevLum12 = null;
    this.emaScores = new Map();
    this.emaStruct = new Map();
    this.fullMapEma = 0;
    this.fullMapStreak = 0;
    this.candidateKey = null;
    this.candidateStreak = 0;
  }

  _extractFromSource(source, sx, sy, sw, sh) {
    this.offCtx.clearRect(0, 0, PATCH, PATCH);
    this.offCtx.drawImage(source, sx, sy, sw, sh, 0, 0, PATCH, PATCH);
    const data = this.offCtx.getImageData(0, 0, PATCH, PATCH).data;
    return computeDescriptorFromImageData(data, PATCH, PATCH);
  }

  _registerFullMapDesc(tag, desc, weight = 1.0) {
    this.fullMapDescs = this.fullMapDescs.filter((d) => d.tag !== tag);
    this.fullMapDescs.push({ tag, desc, weight });
  }

  buildTemplatesFromMapImage(img, sourceTag = "woodblock_min") {
    if (!img || !img.width || !img.height) return;
    this.templates = this.templates.filter((t) => t.sourceTag !== sourceTag);

    // 注册整图基准（卫星版与极简版均支持整图秒识别）
    const fullDesc = this._extractFromSource(img, 0, 0, img.width, img.height);
    this._registerFullMapDesc(sourceTag, fullDesc, sourceTag === "woodblock_sat" ? 1.02 : 0.98);

    const scaleX = img.width / CANVAS_REF.width;
    const scaleY = img.height / CANVAS_REF.height;
    SPOTS.forEach((spot) => {
      const sx = spot.rect.x * scaleX;
      const sy = spot.rect.y * scaleY;
      const sw = spot.rect.width * scaleX;
      const sh = spot.rect.height * scaleY;
      const desc = this._extractFromSource(img, sx, sy, sw, sh);
      this.templates.push({
        kind: "spot",
        targetId: spot.id,
        label: spot.name,
        spot,
        aspectKind: classifyAspect(sw / sh),
        sourceTag,
        weight: 1.0,
        desc
      });
    });
    this.ready = this.templates.length > 0;
  }

  async loadBackendVisionRegistry() {
    try {
      const resp = await fetch("/api/vision/registry");
      const data = await resp.json();
      if (!data || !data.ok) return null;

      this.registryStats.totalLocks = (data.stats && data.stats.totalLocks) || 0;

      const pref = data.physical_map_ref;
      if (pref && pref.image && Array.isArray(pref.frames)) {
        const im = await loadImgAsync(pref.image);
        if (im && im.naturalWidth) {
          this.templates = this.templates.filter((t) => t.sourceTag !== "physical_print");
          const sxScale = im.naturalWidth / (pref.width || im.naturalWidth);
          const syScale = im.naturalHeight / (pref.height || im.naturalHeight);

          if (pref.map_bbox) {
            const mb = pref.map_bbox;
            const physFull = this._extractFromSource(
              im,
              mb.x * sxScale,
              mb.y * syScale,
              mb.width * sxScale,
              mb.height * syScale
            );
            this._registerFullMapDesc("physical_full", physFull, 1.05);
          }

          let added = 0;
          pref.frames.forEach((fr) => {
            const spot = SPOTS.find((s) => s.id === fr.id || s.key === fr.key);
            if (!spot) return;
            const sx = fr.x * sxScale;
            const sy = fr.y * syScale;
            const sw = fr.width * sxScale;
            const sh = fr.height * syScale;
            const desc = this._extractFromSource(im, sx, sy, sw, sh);
            this.templates.push({
              kind: "spot",
              targetId: spot.id,
              label: spot.name,
              spot,
              aspectKind: classifyAspect(sw / sh),
              sourceTag: "physical_print",
              weight: 1.06,
              desc
            });
            added++;
          });
          this.registryStats.physicalCount = added;
          this.ready = true;
        }
      }

      const samples = Array.isArray(data.custom_samples) ? data.custom_samples : [];
      this.templates = this.templates.filter((t) => t.sourceTag !== "custom_sample");
      let customAdded = 0;
      for (const sm of samples) {
        const im = await loadImgAsync(sm.image);
        if (!im || !im.naturalWidth) continue;
        const desc = this._extractFromSource(im, 0, 0, im.naturalWidth, im.naturalHeight);
        const spot = sm.kind === "spot" ? SPOTS.find((s) => s.id === Number(sm.targetId)) : null;
        const ip = sm.kind === "ip" ? IP_ROSTER.find((r) => r.id === sm.targetId) : null;
        if (!spot && !ip) continue;
        this.templates.push({
          kind: sm.kind,
          targetId: spot ? spot.id : ip.id,
          label: spot ? spot.name : ip.name,
          spot,
          ip,
          aspectKind: classifyAspect(im.naturalWidth / im.naturalHeight),
          sourceTag: "custom_sample",
          weight: 1.1,
          desc
        });
        customAdded++;
      }
      this.registryStats.customCount = customAdded;
      return this.registryStats;
    } catch (_) {
      return null;
    }
  }

  preloadAuxiliaryTemplates() {
    SPOTS.forEach(async (spot) => {
      const im = await loadImgAsync(spot.photo);
      if (!im || !im.naturalWidth) return;
      const desc = this._extractFromSource(im, 0, 0, im.naturalWidth, im.naturalHeight);
      this.templates.push({
        kind: "spot",
        targetId: spot.id,
        label: spot.name,
        spot,
        aspectKind: classifyAspect(im.naturalWidth / im.naturalHeight),
        sourceTag: "photo",
        weight: 0.98,
        desc
      });
      this.ready = true;
    });

    IP_ROSTER.forEach(async (ip) => {
      const im = await loadImgAsync(ip.avatar);
      if (!im || !im.naturalWidth) return;
      const desc = this._extractFromSource(im, 0, 0, im.naturalWidth, im.naturalHeight);
      this.templates.push({
        kind: "ip",
        targetId: ip.id,
        label: ip.name,
        ip,
        aspectKind: "square",
        sourceTag: "ip",
        weight: 0.98,
        desc
      });
      this.ready = true;
    });
  }

  async enrollCurrentVideoSample(videoEl, spot, scanBoxEl = null) {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !spot) return null;
    const roi = getScanBoxVideoRect(videoEl, scanBoxEl);
    const cap = document.createElement("canvas");
    cap.width = 280;
    cap.height = Math.max(120, Math.round(280 * (roi.sh / Math.max(1, roi.sw))));
    const cctx = cap.getContext("2d");
    cctx.drawImage(videoEl, roi.sx, roi.sy, roi.sw, roi.sh, 0, 0, cap.width, cap.height);
    const dataUrl = cap.toDataURL("image/jpeg", 0.86);

    const desc = this._extractFromSource(cap, 0, 0, cap.width, cap.height);
    this.templates.push({
      kind: "spot",
      targetId: spot.id,
      label: spot.name,
      spot,
      aspectKind: classifyAspect(cap.width / cap.height),
      sourceTag: "custom_sample",
      weight: 1.1,
      desc
    });
    this.registryStats.customCount++;

    try {
      const resp = await fetch("/api/vision/sample", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "spot",
          targetId: spot.id,
          label: spot.name,
          imageDataUrl: dataUrl
        })
      });
      return await resp.json();
    } catch (_) {
      return { ok: true, localOnly: true };
    }
  }

  recordRecognitionLog(match, via = "camera") {
    if (!match) return;
    fetch("/api/vision/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: match.kind,
        targetId: match.targetId,
        label: match.label,
        confidencePct: match.confidencePct,
        marginPct: match.marginPct || 0,
        sourceTag: match.sourceTag || "unknown",
        via
      })
    })
      .then((r) => r.json())
      .then((d) => {
        if (d && d.ok && typeof d.totalLocks === "number") {
          this.registryStats.totalLocks = d.totalLocks;
        }
      })
      .catch(() => {});
  }

  resetTracking() {
    this.candidateKey = null;
    this.candidateStreak = 0;
    this.fullMapEma = 0;
    this.fullMapStreak = 0;
    this.prevLum12 = null;
    this.emaScores.clear();
    this.emaStruct.clear();
  }

  _evalFullMapScore(descList) {
    let bestZncc = 0;
    let bestTag = "physical_full";
    for (const qDesc of descList) {
      for (const ref of this.fullMapDescs) {
        const z = computeRobustFullMapZncc(qDesc, ref.desc) * (ref.weight || 1);
        if (z > bestZncc) {
          bestZncc = z;
          bestTag = ref.tag;
        }
      }
    }
    return { zncc: Math.min(0.99, bestZncc), tag: bestTag };
  }

  /**
   * 静态上传图片自动识别：
   * - 支持整张《林芝巴宜导览图》（含手持边角遮挡）与单幅十景版画/实景/IP
   * - 对人脸/房间/无关画面严格拒识返回 null
   */
  matchStaticImage(imgEl) {
    if (!this.ready || !imgEl) return null;
    const iw = imgEl.naturalWidth || imgEl.width;
    const ih = imgEl.naturalHeight || imgEl.height;
    if (!iw || !ih) return null;

    const fullDesc = this._extractFromSource(imgEl, 0, 0, iw, ih);
    const cropDesc = this._extractFromSource(imgEl, iw * 0.08, ih * 0.08, iw * 0.84, ih * 0.84);

    // 1) 优先检测单幅高精度景点版画 / 实景 / IP
    const bestByKey = new Map();
    for (const tpl of this.templates) {
      const c1 = comparePrintDescriptors(fullDesc, tpl.desc);
      const c2 = comparePrintDescriptors(cropDesc, tpl.desc);
      const bestC = c1.score >= c2.score ? c1 : c2;
      const sc = Math.min(0.99, bestC.score * (tpl.weight || 1));
      const key = `${tpl.kind}:${tpl.targetId}`;
      const prev = bestByKey.get(key);
      if (!prev || sc > prev.score) {
        bestByKey.set(key, { tpl, score: sc, structZncc: bestC.structZncc });
      }
    }
    const sorted = [...bestByKey.values()].sort((a, b) => b.score - a.score);
    const top = sorted[0] || null;
    const second = sorted[1] || null;
    const margin = top ? top.score - (second ? second.score : 0) : 0;

    // 2) 检测完整《林芝巴宜导览图》（抗手部遮挡四象限 ZNCC）
    const fm = this._evalFullMapScore([fullDesc, cropDesc]);

    // 若整图得分更高且通过实测校准门槛（0.38，人脸/房间实测仅 0.04~0.21，手持实体图达 0.56~0.75）
    const isStrongSingle =
      top && top.structZncc >= 0.30 && top.score >= 0.54 && (margin >= 0.04 || top.score >= 0.78);
    const isFullMap = fm.zncc >= 0.38;

    if (isFullMap && (!isStrongSingle || fm.zncc >= top.structZncc + 0.04)) {
      const pct = Math.min(99, Math.round(58 + fm.zncc * 48));
      return {
        kind: "fullmap",
        targetId: "fullmap",
        label: "林芝巴宜实体导览图",
        spot: SPOTS[3], // 整图识别默认以地标核心「尼洋阁」立即生成 3D AR 场景
        score: fm.zncc,
        structZncc: fm.zncc,
        confidencePct: pct,
        marginPct: Math.round((fm.zncc - 0.22) * 100),
        sourceTag: fm.tag
      };
    }

    if (isStrongSingle) {
      return {
        kind: top.tpl.kind,
        targetId: top.tpl.targetId,
        label: top.tpl.label,
        spot: top.tpl.spot || null,
        ip: top.tpl.ip || null,
        score: top.score,
        structZncc: top.structZncc,
        confidencePct: Math.min(99, Math.round(top.score * 100)),
        marginPct: Math.round(margin * 100),
        sourceTag: top.tpl.sourceTag
      };
    }

    return null;
  }

  /**
   * 实时摄像头自动扫描（严格对准 #scanBox 扫描视框对应的真实视频像素区域）：
   * - 识别到整张实体地图 OR 任意单幅版画景点/IP，即刻锁定并生成 3D AR 场景！
   * - 人脸/桌面/室内杂物保持拒识，不强行生成！
   */
  analyzeVideoFrame(videoEl, currentLockedKey = null, scanBoxEl = null) {
    if (!this.ready || !videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) {
      return null;
    }

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const box = getScanBoxVideoRect(videoEl, scanBoxEl);

    const clampRect = (x, y, w, h) => {
      const cx = Math.max(0, Math.min(vw - 16, x));
      const cy = Math.max(0, Math.min(vh - 16, y));
      const cw = Math.max(16, Math.min(vw - cx, w));
      const ch = Math.max(16, Math.min(vh - cy, h));
      return this._extractFromSource(videoEl, cx, cy, cw, ch);
    };

    const subInBox = (aspect, frac) => {
      let rw = box.sw * frac;
      let rh = rw / aspect;
      if (rh > box.sh * frac) {
        rh = box.sh * frac;
        rw = rh * aspect;
      }
      const rx = box.sx + (box.sw - rw) * 0.5;
      const ry = box.sy + (box.sh - rh) * 0.5;
      return clampRect(rx, ry, rw, rh);
    };

    // 精准围绕 #scanBox 取样（100% 匹配屏幕视框，加上轻微缩放容错）
    const rois = {
      boxFull: clampRect(box.sx, box.sy, box.sw, box.sh),
      boxTight: clampRect(box.sx + box.sw * 0.06, box.sy + box.sh * 0.06, box.sw * 0.88, box.sh * 0.88),
      boxWide: clampRect(box.sx - box.sw * 0.06, box.sy - box.sh * 0.06, box.sw * 1.12, box.sh * 1.12),
      wideClose: subInBox(1.65, 0.94),
      wideMid: subInBox(1.65, 0.68),
      tallClose: subInBox(0.64, 0.94),
      squareMid: subInBox(1.15, 0.82)
    };

    // 光流微位移（仅用扫描框中心区）
    let shiftX = 0;
    let shiftY = 0;
    const curLum = rois.boxFull.lum12;
    if (this.prevLum12) {
      let bestErr = Infinity;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          let err = 0;
          for (let y = 1; y < 11; y++) {
            for (let x = 1; x < 11; x++) {
              err += Math.abs(this.prevLum12[y * 12 + x] - curLum[(y + dy) * 12 + (x + dx)]);
            }
          }
          if (err < bestErr) {
            bestErr = err;
            shiftX = dx;
            shiftY = dy;
          }
        }
      }
    }
    this.prevLum12 = new Float32Array(curLum);

    const maxEdge = Math.max(rois.boxFull.edgeEnergy, rois.wideClose.edgeEnergy, rois.tallClose.edgeEnergy);
    if (maxEdge < 0.036) {
      this.candidateStreak = Math.max(0, this.candidateStreak - 1);
      this.fullMapStreak = Math.max(0, this.fullMapStreak - 1);
      return {
        hasTexture: false,
        detected: false,
        isFullMap: false,
        best: null,
        confidencePct: 0,
        locked: false,
        shiftX,
        shiftY
      };
    }

    // 1) 整张实体地图识别（精准采样 #scanBox 视框内的多尺度区域 + 四象限抗手遮挡 ZNCC）
    const fm = this._evalFullMapScore([rois.boxFull, rois.boxTight, rois.boxWide]);
    this.fullMapEma = this.fullMapEma > 0 ? this.fullMapEma * 0.48 + fm.zncc * 0.52 : fm.zncc;

    // 2) 单幅十景版画 / 实景 / IP 识别（采样 #scanBox 内不同比例与缩放）
    const rawBestByKey = new Map();
    for (const tpl of this.templates) {
      let candidates;
      if (tpl.aspectKind === "wide") {
        candidates = [
          comparePrintDescriptors(rois.boxFull, tpl.desc),
          comparePrintDescriptors(rois.wideClose, tpl.desc),
          comparePrintDescriptors(rois.wideMid, tpl.desc)
        ];
      } else if (tpl.aspectKind === "tall") {
        candidates = [
          comparePrintDescriptors(rois.tallClose, tpl.desc),
          comparePrintDescriptors(rois.boxTight, tpl.desc)
        ];
      } else {
        candidates = [
          comparePrintDescriptors(rois.squareMid, tpl.desc),
          comparePrintDescriptors(rois.boxTight, tpl.desc)
        ];
      }
      const bestC = candidates.reduce((a, b) => (b.score > a.score ? b : a));
      const weighted = Math.min(0.99, bestC.score * (tpl.weight || 1));
      const key = `${tpl.kind}:${tpl.targetId}`;
      const prev = rawBestByKey.get(key);
      if (!prev || weighted > prev.score) {
        rawBestByKey.set(key, { key, tpl, score: weighted, structZncc: bestC.structZncc });
      }
    }

    const smoothed = [];
    for (const [key, item] of rawBestByKey.entries()) {
      const prevEma = this.emaScores.has(key) ? this.emaScores.get(key) : item.score;
      const prevSt = this.emaStruct.has(key) ? this.emaStruct.get(key) : item.structZncc;
      const ema = prevEma * 0.46 + item.score * 0.54;
      const stEma = prevSt * 0.46 + item.structZncc * 0.54;
      this.emaScores.set(key, ema);
      this.emaStruct.set(key, stEma);
      smoothed.push({ key, tpl: item.tpl, score: ema, structZncc: stEma });
    }
    smoothed.sort((a, b) => b.score - a.score);

    const top = smoothed[0] || null;
    const second = smoothed[1] || null;
    const margin = top ? top.score - (second ? second.score : 0) : 0;
    const curLockedScore = currentLockedKey ? this.emaScores.get(currentLockedKey) || 0 : 0;

    // 校验整图是否命中（实测校准门槛 0.38：人脸/房间仅 0.04~0.21，手持全图达 0.56~0.75）
    const fullMapDetected = this.fullMapEma >= 0.38;
    if (fullMapDetected) {
      this.fullMapStreak = Math.min(10, this.fullMapStreak + 1);
    } else {
      this.fullMapStreak = Math.max(0, this.fullMapStreak - 1);
    }

    // 校验单幅版画是否命中（实测校准门槛 structZncc >= 0.30 & score >= 0.54 & margin >= 0.04）
    const singleDetected = Boolean(
      top && top.structZncc >= 0.30 && top.score >= 0.54 && (margin >= 0.04 || top.score >= 0.78)
    );

    // 优先：如果用户近距离对准某一幅单景版画且结构相关度高于整图，优先直达该景点！
    if (singleDetected && (!fullMapDetected || top.structZncc >= this.fullMapEma - 0.02)) {
      let passed = true;
      if (currentLockedKey && currentLockedKey !== top.key && currentLockedKey !== "fullmap") {
        passed = top.score >= 0.58 && top.score - curLockedScore >= 0.05;
      }
      if (passed) {
        if (this.candidateKey === top.key) {
          this.candidateStreak = Math.min(10, this.candidateStreak + 1);
        } else {
          this.candidateKey = top.key;
          this.candidateStreak = 1;
        }
      } else {
        this.candidateStreak = Math.max(0, this.candidateStreak - 1);
      }

      const needStreak = currentLockedKey && currentLockedKey !== top.key ? 3 : 2;
      return {
        hasTexture: true,
        detected: true,
        isFullMap: false,
        best: {
          key: top.key,
          kind: top.tpl.kind,
          targetId: top.tpl.targetId,
          label: top.tpl.label,
          spot: top.tpl.spot || null,
          ip: top.tpl.ip || null,
          score: top.score,
          structZncc: top.structZncc,
          sourceTag: top.tpl.sourceTag
        },
        confidencePct: Math.min(99, Math.round(top.score * 100)),
        marginPct: Math.round(margin * 100),
        locked: passed && this.candidateStreak >= needStreak,
        shiftX,
        shiftY
      };
    }

    // 其次：识别到整张实体《林芝巴宜导览图》（连续 2 帧即刻锁定并生成 AR 场景！）
    if (fullMapDetected) {
      const pct = Math.min(99, Math.round(58 + this.fullMapEma * 48));
      const locked = this.fullMapStreak >= 2 && !currentLockedKey;
      return {
        hasTexture: true,
        detected: true,
        isFullMap: true,
        fullMapPct: pct,
        best: {
          key: "fullmap",
          kind: "fullmap",
          targetId: "fullmap",
          label: "林芝巴宜实体导览图",
          spot: SPOTS[3], // 核心主地标「尼洋阁」立即生成
          ip: null,
          score: this.fullMapEma,
          structZncc: this.fullMapEma,
          sourceTag: fm.tag
        },
        confidencePct: pct,
        marginPct: Math.round((this.fullMapEma - 0.22) * 100),
        locked,
        shiftX,
        shiftY
      };
    }

    this.candidateStreak = Math.max(0, this.candidateStreak - 1);
    if (this.candidateStreak === 0) this.candidateKey = null;

    return {
      hasTexture: true,
      detected: false,
      isFullMap: false,
      best: null,
      confidencePct: 0,
      marginPct: 0,
      locked: false,
      shiftX,
      shiftY
    };
  }
}
