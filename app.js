import * as THREE from "three";
import { CANVAS_REF, SPOTS } from "./data.js";
import { buildSpotDiorama } from "./dioramas.js";
import { IP_ROSTER, TERRITORIES, IPHallController } from "./ip_hall.js";
import { RealMapVisionTracker } from "./ar_vision.js";

// =========================================================================
// 状态与 DOM 引用
// =========================================================================
const mobileView = matchMedia("(max-width: 900px), (pointer: coarse) and (max-height: 600px)");
const portraitView = matchMedia("(orientation: portrait)");
const state = {
  mode: "map", // "map" | "tabletop"
  mapStyle: "minimal", // "minimal" | "satellite"
  landscape: true, // 默认宽屏大视窗展示（如用户图二）
  weatherFxMode: "live", // "live" | "clear" | "mist" | "snow"
  mediaOpen: false,
  mediaSource: "video", // "video" | "gallery"
  galleryIdx: 3,
  weather: {
    temp: 11.4,
    apparent: 10.2,
    humidity: 48,
    wind: 2.3,
    icon: "☀",
    desc: "高原晴朗",
    fxType: "clear",
    source: "init",
    locName: "林芝·巴宜",
    elev: "2985 m"
  },
  selectedSpot: null,
  activeTabIdx: 0,
  cameraActive: false,
  cameraStream: null,
  selectedCameraId: "",
  availableCameras: [],
  realAnchorPos: new THREE.Vector3(0, 0, 0),
  realTrackOffset: new THREE.Vector3(0, 0, 0),
  lastVisionSpot: null,
  autoRunning: false,
  autoRunId: 0,
  scanning: false,
  // 交互轨道角度（围绕当前目标点）
  orbitYaw: 0,
  orbitPitch: 0.72,
  orbitDist: 9.8,
  targetOrbitYaw: 0,
  targetOrbitPitch: 0.72,
  targetOrbitDist: 9.8,
  focusPos: new THREE.Vector3(0, 0, 0),
  targetFocusPos: new THREE.Vector3(0, 0, 0)
};

const dom = {
  appShell: document.getElementById("appShell"),
  phoneBezel: document.querySelector(".phone-bezel"),
  phoneScreen: document.getElementById("phoneScreen"),
  canvas: document.getElementById("ar-canvas"),
  cameraFeed: document.getElementById("camera-feed"),
  webarHeader: document.getElementById("webarHeader"),
  miniHeader: document.getElementById("miniHeader"),
  scanOverlay: document.getElementById("scanOverlay"),
  scanOuterVeil: document.getElementById("scanOuterVeil"),
  scanVeilTop: document.getElementById("scanVeilTop"),
  scanVeilBottom: document.getElementById("scanVeilBottom"),
  scanVeilLeft: document.getElementById("scanVeilLeft"),
  scanVeilRight: document.getElementById("scanVeilRight"),
  scanBox: document.getElementById("scanBox"),
  scanLoader: document.getElementById("scanLoader"),
  scanPct: document.getElementById("scanPct"),
  scanSub: document.querySelector("#scanLoader .sub"),
  scanPromptTop: document.getElementById("scanPromptTop"),
  scanPromptBottom: document.getElementById("scanPromptBottom"),
  floatingArPanel: document.getElementById("floatingArPanel"),
  hudSpotCode: document.getElementById("hudSpotCode"),
  hudSpotName: document.getElementById("hudSpotName"),
  hudSpotSub: document.getElementById("hudSpotSub"),
  hudSpotGrade: document.getElementById("hudSpotGrade"),
  hudTabList: document.getElementById("hudTabList"),
  hudSpotPhoto: document.getElementById("hudSpotPhoto"),
  hudBubbleTitle: document.getElementById("hudBubbleTitle"),
  hudBubbleBody: document.getElementById("hudBubbleBody"),
  hudSpotSeason: document.getElementById("hudSpotSeason"),
  hudSpotAccent: document.getElementById("hudSpotAccent"),
  tabletopBanner: document.getElementById("tabletopBanner"),
  showcaseCaption: document.getElementById("showcaseCaption"),
  spotsGrid: document.getElementById("spotsGrid"),
  drawerSpotsSection: document.getElementById("drawerSpotsSection"),
  drawerIpSection: document.getElementById("drawerIpSection"),
  inscreenDrawer: document.getElementById("inscreenDrawer"),
  ipRosterGrid: document.getElementById("ipRosterGrid"),
  ipHallHud: document.getElementById("ipHallHud"),
  ipSelectOverlay: document.getElementById("ipSelectOverlay"),
  ipSelectCards: document.getElementById("ipSelectCards"),
  ipSelAvatar: document.getElementById("ipSelAvatar"),
  ipSelName: document.getElementById("ipSelName"),
  ipSelSkill: document.getElementById("ipSelSkill"),
  ipSelDesc: document.getElementById("ipSelDesc"),
  ipStatSpeed: document.getElementById("ipStatSpeed"),
  ipStatDmg: document.getElementById("ipStatDmg"),
  ipStatRange: document.getElementById("ipStatRange"),
  btnEnterIpHall: document.getElementById("btnEnterIpHall"),
  btnOpenIpSelect: document.getElementById("btnOpenIpSelect"),
  ipTimerPill: document.getElementById("ipTimerPill"),
  ipSurvivorStrip: document.getElementById("ipSurvivorStrip"),
  ipTerritoryBar: document.getElementById("ipTerritoryBar"),
  ipSkillIcon: document.getElementById("ipSkillIcon"),
  attackButton: document.getElementById("btnIpAttack"),
  ipAtkSkillName: document.getElementById("ipAtkSkillName"),
  matchResultModal: document.getElementById("matchResultModal"),
  winnerAvatar: document.getElementById("winnerAvatar"),
  winnerName: document.getElementById("winnerName"),
  winnerSub: document.getElementById("winnerSub"),
  rankingList: document.getElementById("rankingList"),
  btnFooterAuto: document.getElementById("btnFooterAuto"),
  footerAutoTxt: document.getElementById("footerAutoTxt"),
  footerMapStyleTxt: document.getElementById("footerMapStyleTxt"),
  btnCamWebar: document.getElementById("btnCamWebar"),
  btnMpCam: document.getElementById("btnMpCam"),
  cameraSelect: document.getElementById("cameraSelect"),
  btnDetectCameras: document.getElementById("btnDetectCameras"),
  btnUploadRecognize: document.getElementById("btnUploadRecognize"),
  imageRecognizeInput: document.getElementById("imageRecognizeInput"),
  visionRegistryStatus: document.getElementById("visionRegistryStatus"),
  btnEnrollPhysical: document.getElementById("btnEnrollPhysical"),
  cameraDetectStatus: document.getElementById("cameraDetectStatus"),
  btnOrientMini: document.getElementById("btnOrientMini"),
  // 实时温度 / 时间 / 天气 / 影像模块 DOM（全部集成于屏幕内）
  arRightStack: document.getElementById("arRightStack"),
  arTelemetryWrap: document.getElementById("arTelemetryWrap"),
  hudClock: document.getElementById("hudClock"),
  hudWeather: document.getElementById("hudWeather"),
  hudTelemetryLoc: document.getElementById("hudTelemetryLoc"),
  btnHudOpenMedia: document.getElementById("btnHudOpenMedia"),
  realCamStatusBar: document.getElementById("realCamStatusBar"),
  realCamMsg: document.getElementById("realCamMsg"),
  btnRescanRealMap: document.getElementById("btnRescanRealMap"),
  arMediaOverlay: document.getElementById("arMediaOverlay"),
  arMediaTitle: document.getElementById("arMediaTitle"),
  arPipVideo: document.getElementById("arPipVideo"),
  arGalleryStage: document.getElementById("arGalleryStage"),
  arGalleryImg: document.getElementById("arGalleryImg"),
  arGalleryCaption: document.getElementById("arGalleryCaption"),
  arMediaHudTag: document.getElementById("arMediaHudTag"),
  arMediaTelemetry: document.getElementById("arMediaTelemetry"),
  btnArVidPlay: document.getElementById("btnArVidPlay"),
  btnArVidMute: document.getElementById("btnArVidMute"),
  btnArGalleryNext: document.getElementById("btnArGalleryNext"),
  tabMediaVideo: document.getElementById("tabMediaVideo"),
  tabMediaPhoto: document.getElementById("tabMediaPhoto"),
  snapshotModal: document.getElementById("snapshotModal"),
  snapshotDialog: document.querySelector(".snapshot-dialog"),
  snapshotPreview: document.getElementById("snapshotPreview"),
  snapshotDownload: document.getElementById("snapshotDownload")
};

// =========================================================================
// Three.js 场景与灯光
// =========================================================================
const renderer = new THREE.WebGLRenderer({
  canvas: dom.canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, 9 / 18.4, 0.1, 360);

// 暖金高原日光 + 碧青天光环境照明
const hemiLight = new THREE.HemisphereLight(0xfef7e4, 0x1a3830, 1.35);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1d0, 1.55);
sunLight.position.set(6, 12, 7);
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0x5ae2db, 0.65);
rimLight.position.set(-7, 5, -6);
scene.add(rimLight);

// =========================================================================
// 程序化生成暖木桌纹理（模拟实体折页与桌面 AR 实拍环境）
// =========================================================================
function createWoodDeskTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#7c5131");
  grad.addColorStop(0.5, "#6b4326");
  grad.addColorStop(1, "#57351d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(42, 22, 10, 0.16)" : "rgba(182, 134, 84, 0.10)";
    ctx.lineWidth = 1 + (i % 4);
    ctx.beginPath();
    const y = (i / 120) * 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 8, 340, y - Math.cos(i) * 8, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const deskMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(34, 34),
  new THREE.MeshStandardMaterial({ map: createWoodDeskTexture(), roughness: 0.86, metalness: 0.04 })
);
deskMesh.rotation.x = -Math.PI / 2;
deskMesh.position.y = -0.05;
scene.add(deskMesh);

// =========================================================================
// 模式一：林芝巴宜 3:2 实体藏式版画折页地图 + 10 个脉冲热点锚点
// （开启真实摄像头时自动隐藏全部虚拟底图，直接与真实地图画面交互）
// =========================================================================
const MAP_W = 9.0;
const MAP_H = 6.0;
const mapModeGroup = new THREE.Group();
scene.add(mapModeGroup);

// 虚拟地图与脉冲锚点容器（真实摄像头开启时整体隐藏！）
const virtualMapVisuals = new THREE.Group();
mapModeGroup.add(virtualMapVisuals);

// 真实摄像头视觉识别器（后台实物印刷图基准 + 卫星/极简版画 + 实景照 + 5大IP特征库）
const visionTracker = new RealMapVisionTracker();
visionTracker.preloadAuxiliaryTemplates();

function updateVisionRegistryBadge() {
  const st = visionTracker.registryStats;
  dom.visionRegistryStatus.textContent = `后台基准：${st.physicalCount} 实物版画 + ${st.customCount} 自录样本 · 累计识别 ${st.totalLocks} 次`;
}

visionTracker.loadBackendVisionRegistry().then(() => updateVisionRegistryBadge());

const texLoader = new THREE.TextureLoader();
const mapTexMinimal = texLoader.load("./assets/map_minimal.jpg", (tex) => {
  if (tex && tex.image) {
    visionTracker.buildTemplatesFromMapImage(tex.image, "woodblock_min");
  }
});
mapTexMinimal.colorSpace = THREE.SRGBColorSpace;
mapTexMinimal.anisotropy = 8;

const mapTexSatellite = texLoader.load("./assets/map_satellite.jpg", (tex) => {
  if (tex && tex.image) {
    visionTracker.buildTemplatesFromMapImage(tex.image, "woodblock_sat");
  }
});
mapTexSatellite.colorSpace = THREE.SRGBColorSpace;
mapTexSatellite.anisotropy = 8;

// 纸质折页实体厚度衬底
const mapBoard = new THREE.Mesh(
  new THREE.BoxGeometry(MAP_W + 0.16, 0.06, MAP_H + 0.16),
  new THREE.MeshStandardMaterial({ color: 0xe6dac2, roughness: 0.9 })
);
mapBoard.position.y = -0.025;
virtualMapVisuals.add(mapBoard);

const mapSurfaceMat = new THREE.MeshStandardMaterial({
  map: mapTexMinimal,
  roughness: 0.78,
  metalness: 0.04
});
const mapSurface = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W, MAP_H), mapSurfaceMat);
mapSurface.rotation.x = -Math.PI / 2;
mapSurface.position.y = 0.008;
virtualMapVisuals.add(mapSurface);

// 折页中缝微影（增强实体印刷导览图真实感）
[-MAP_W / 6, MAP_W / 6].forEach((fx) => {
  const crease = new THREE.Mesh(
    new THREE.PlaneGeometry(0.03, MAP_H),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16 })
  );
  crease.rotation.x = -Math.PI / 2;
  crease.position.set(fx, 0.011, 0);
  virtualMapVisuals.add(crease);
});

// 将 JSON 像素坐标映射到地图平面世界坐标
function spotToWorld(spot) {
  const cx = (spot.rect.x + spot.rect.width * 0.5) / CANVAS_REF.width;
  const cy = (spot.rect.y + spot.rect.height * 0.5) / CANVAS_REF.height;
  const rw = (spot.rect.width / CANVAS_REF.width) * MAP_W;
  const rh = (spot.rect.height / CANVAS_REF.height) * MAP_H;
  return {
    x: (cx - 0.5) * MAP_W,
    z: (cy - 0.5) * MAP_H,
    w: rw,
    h: rh
  };
}

// 在 10 幅藏式版画位置铺设可点击的藏金脉冲 AR 识别框与锚点光环
const hotspotHits = [];
const hotspotRings = [];
SPOTS.forEach((spot) => {
  const pos = spotToWorld(spot);
  const hitMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(pos.w, pos.h),
    new THREE.MeshBasicMaterial({ color: 0xdfbe76, transparent: true, opacity: 0.001, depthWrite: false })
  );
  hitMesh.rotation.x = -Math.PI / 2;
  hitMesh.position.set(pos.x, 0.025, pos.z);
  hitMesh.userData = { spotId: spot.id };
  virtualMapVisuals.add(hitMesh);
  hotspotHits.push(hitMesh);

  // 脉冲定位光环（致敬参考视频的橙金脉冲热点）
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.25, 24),
    new THREE.MeshBasicMaterial({
      color: 0xf4d898,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(pos.x, 0.024, pos.z);
  ring.userData = { phase: spot.id * 0.65, spotId: spot.id };
  virtualMapVisuals.add(ring);

  const coreDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.10, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(spot.accent), side: THREE.DoubleSide })
  );
  coreDot.rotation.x = -Math.PI / 2;
  coreDot.position.set(pos.x, 0.026, pos.z);
  virtualMapVisuals.add(coreDot);

  hotspotRings.push(ring);
});

// 真实摄像头模式下的透明地面锚定平面（点击真实地图画面任意位置可将 3D 模型锚定到该处）
const arGroundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// 活动 3D 浮空微缩地标容器
let activeDiorama = null;
let dioramaPopT = 0;

function clearActiveDiorama() {
  if (activeDiorama) {
    const { group } = activeDiorama;
    mapModeGroup.remove(group);
    // 同一景点的多个网格可能共用资源。Sprite 的几何体由 Three.js 全局共享。
    const resources = new Set();
    group.traverse(node => {
      if (node.isInstancedMesh) resources.add(node);
      if (node.geometry && !node.isSprite) resources.add(node.geometry);
      if (!node.material) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (material.map?.isCanvasTexture) resources.add(material.map);
        resources.add(material);
      }
    });
    resources.forEach(resource => resource.dispose());
    activeDiorama = null;
  }
}

// =========================================================================
// 模式二：大型精细 IP 小人服务大厅 + 五大景区浮空岛 + 2分钟争霸
// =========================================================================
const ipHall = new IPHallController({
  onHudUpdate: renderIpHallHud,
  onTerritoryChange: handleTerritoryChange,
  onMatchEnd: showMatchResultModal
});
scene.add(ipHall.root);

// =========================================================================
// 3D AR 天气氛围粒子层（高原飞雪 / 云雾轻尘，与实时气象联动）
// =========================================================================
const weatherParticlesGroup = new THREE.Group();
scene.add(weatherParticlesGroup);
const wxFlakes = [];
const flakeGeo = new THREE.OctahedronGeometry(0.042, 0);
const flakeMat = new THREE.MeshBasicMaterial({ color: 0xf6fbff, transparent: true, opacity: 0.86 });
for (let i = 0; i < 64; i++) {
  const m = new THREE.Mesh(flakeGeo, flakeMat);
  m.userData = {
    x: (Math.random() - 0.5) * 9.5,
    z: (Math.random() - 0.5) * 7.5,
    speed: 0.45 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    offset: Math.random()
  };
  weatherParticlesGroup.add(m);
  wxFlakes.push(m);
}
weatherParticlesGroup.visible = false;

function applyWeatherAtmosphere() {
  const effective = state.weatherFxMode === "live" ? state.weather.fxType : state.weatherFxMode;
  if (effective === "snow") {
    weatherParticlesGroup.visible = true;
    flakeMat.color.setHex(0xffffff);
    flakeMat.opacity = 0.88;
    sunLight.color.setHex(0xdcebff);
    sunLight.intensity = 1.2;
    hemiLight.intensity = 1.45;
  } else if (effective === "mist") {
    weatherParticlesGroup.visible = true;
    flakeMat.color.setHex(0xcbe8e4);
    flakeMat.opacity = 0.42;
    sunLight.color.setHex(0xeaf4f2);
    sunLight.intensity = 1.15;
    hemiLight.intensity = 1.5;
  } else {
    weatherParticlesGroup.visible = false;
    sunLight.color.setHex(0xfff1d0);
    sunLight.intensity = 1.55;
    hemiLight.intensity = 1.35;
  }
}

// =========================================================================
// 实时时钟 + 实时气象（Open-Meteo + 高原海拔气象模型兜底）+ 实景影像控制
// =========================================================================
const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

function decodeWmoWeather(code, isDay = 1) {
  if (code === 0) return { icon: isDay ? "☀" : "🌙", desc: isDay ? "晴朗少云" : "高原晴夜", fx: "clear" };
  if ([1, 2].includes(code)) return { icon: "⛅", desc: "多云间晴", fx: "clear" };
  if (code === 3) return { icon: "☁", desc: "高原多云", fx: "mist" };
  if ([45, 48].includes(code)) return { icon: "🌫", desc: "山谷云雾", fx: "mist" };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { icon: "🌧", desc: "雅江细雨", fx: "mist" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { icon: "❄", desc: "高原飞雪", fx: "snow" };
  if ([95, 96, 99].includes(code)) return { icon: "⛈", desc: "山谷雷阵雨", fx: "mist" };
  return { icon: "⛅", desc: "雪域微晴", fx: "clear" };
}

function syncTelemetryVisibility() {
  // 核心规则：在地图扫描模式下，框内未锚定任何景点时不显示实时温度/时间/天气/影像条；角色选择界面同样保持清爽隐藏
  const shouldShow =
    state.mode === "map"
      ? Boolean(state.selectedSpot && !state.scanning)
      : Boolean(!state.ipSelectOpen && ipHall.activeTerritoryId);
  dom.arTelemetryWrap.classList.toggle("hidden", !shouldShow);
}

function updateLiveClock() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  dom.hudClock.textContent = timeStr;
  dom.arMediaTelemetry.textContent = `${timeStr.slice(0, 5)} · ${state.weather.icon} ${state.weather.temp.toFixed(1)}°C`;
}

function renderWeatherUI() {
  const w = state.weather;
  const tempTxt = `${w.temp.toFixed(1)}°C`;
  dom.hudWeather.textContent = `${w.icon} ${tempTxt} ${w.desc.slice(0, 2)}`;
  dom.hudTelemetryLoc.textContent = w.locName;
  dom.arMediaHudTag.textContent = `LIVE · ${w.locName} ${w.elev} · ${tempTxt}`;
  applyWeatherAtmosphere();
}

function buildHighlandFallbackWeather(lat, lon, elevMeters, locName, elevStr) {
  // 按林芝巴宜季节气候与海拔直减率 (-0.65°C/100m) 推演当前时段高原气温
  const now = new Date();
  const month = now.getMonth() + 1;
  const hour = now.getHours() + now.getMinutes() / 60;
  const seasonalBase = 10.5 - 6.5 * Math.cos(((month - 1) / 12) * Math.PI * 2); // 1月~4°C, 7月~17°C
  const diurnal = -4.2 * Math.cos(((hour - 14.5) / 24) * Math.PI * 2);
  const altDelta = -((elevMeters - 2980) / 100) * 0.65;
  const temp = seasonalBase + diurnal + altDelta;
  const isColdPeak = elevMeters >= 4500 && temp < 1;
  return {
    temp,
    apparent: temp - 1.4,
    humidity: elevMeters > 4000 ? 58 : 49,
    wind: elevMeters > 4000 ? 4.2 : 2.1,
    icon: isColdPeak ? "❄" : hour >= 7 && hour <= 19 ? "⛅" : "🌙",
    desc: isColdPeak ? "高山微雪" : hour >= 7 && hour <= 19 ? "高原多云晴" : "雪域清夜",
    fxType: isColdPeak ? "snow" : "clear",
    source: "fallback",
    locName,
    elev: elevStr
  };
}

let weatherReqSeq = 0;
let weatherRequest;
async function fetchLiveWeatherForSpot(spot = null) {
  const seq = ++weatherReqSeq;
  weatherRequest?.abort();
  weatherRequest = new AbortController();
  const lat = spot ? spot.lat : 29.649;
  const lon = spot ? spot.lon : 94.362;
  const elevMeters = spot ? spot.elevMeters : 2980;
  const locName = spot ? spot.name : "林芝·巴宜";
  const elevStr = spot ? spot.elev : "2980 m";
  dom.hudTelemetryLoc.textContent = locName;

  try {
    const resp = await fetch(`/api/weather?lat=${lat}&lon=${lon}`, { signal: weatherRequest.signal });
    const data = await resp.json();
    if (seq !== weatherReqSeq) return;
    if (data && data.ok && typeof data.temp === "number") {
      const dec = decodeWmoWeather(data.code, data.isDay);
      state.weather = {
        temp: data.temp,
        apparent: typeof data.apparent === "number" ? data.apparent : data.temp - 1.0,
        humidity: typeof data.humidity === "number" ? data.humidity : 50,
        wind: typeof data.wind === "number" ? data.wind : 2.0,
        icon: dec.icon,
        desc: dec.desc,
        fxType: dec.fx,
        source: "live",
        locName,
        elev: elevStr
      };
      renderWeatherUI();
      return;
    }
  } catch (_) {
    // 走高原气象兜底
  }
  if (seq !== weatherReqSeq) return;
  state.weather = buildHighlandFallbackWeather(lat, lon, elevMeters, locName, elevStr);
  renderWeatherUI();
}

// 实景影像播放器控制（1对1 精准匹配巴宜十景专属实景视频 + 十景实景轮播）
let currentVideoPath = "";

function getActiveContextSpot() {
  if (state.mode === "map" && state.selectedSpot) return state.selectedSpot;
  if (state.mode === "tabletop" && ipHall.activeTerritoryId) {
    return SPOTS.find((s) => s.key === ipHall.activeTerritoryId) || null;
  }
  return null;
}

function loadVideoForSpot(spot, autoPlay = false) {
  const targetPath = spot && spot.video ? spot.video : "/media/linzhi.mp4";
  if (spot) {
    const idx = SPOTS.findIndex((s) => s.id === spot.id);
    if (idx >= 0) state.galleryIdx = idx;
  }
  dom.arMediaTitle.textContent = spot ? `${spot.name} · 专属实景影像` : "林芝全域 · 实景航拍影像";
  dom.arMediaHudTag.textContent = spot
    ? `实景 · ${spot.name} ${spot.elev} · ${state.weather.temp.toFixed(1)}°C`
    : `LIVE · 林芝·巴宜 · ${state.weather.temp.toFixed(1)}°C`;

  if (currentVideoPath !== targetPath) {
    currentVideoPath = targetPath;
    dom.arPipVideo.src = targetPath;
    dom.arPipVideo.load();
  }
  if (autoPlay) {
    dom.arPipVideo.play().catch(() => {});
    dom.btnArVidPlay.textContent = "⏸ 暂停";
  }
}

function syncGalleryView(idx) {
  state.galleryIdx = ((idx % SPOTS.length) + SPOTS.length) % SPOTS.length;
  const sp = SPOTS[state.galleryIdx];
  dom.arGalleryImg.src = sp.photo;
  const clockNow = dom.hudClock.textContent || "--:--:--";
  dom.arGalleryCaption.textContent = `📡 实时景像 · ${sp.name} (${sp.elev}) · ${clockNow} · ${state.weather.icon} ${state.weather.temp.toFixed(1)}°C`;
  dom.arMediaTitle.textContent = `${sp.name} · 景区实时景像`;
}

function setArMediaSource(src) {
  state.mediaSource = src;
  dom.tabMediaVideo.classList.toggle("active", src === "video");
  dom.tabMediaPhoto.classList.toggle("active", src === "gallery");
  dom.arGalleryStage.classList.toggle("hidden", src !== "gallery");
  dom.arPipVideo.style.display = src === "video" ? "block" : "none";
  const sp = getActiveContextSpot();
  if (src === "video") {
    loadVideoForSpot(sp, true);
  } else {
    dom.arPipVideo.pause();
    const curIdx = sp ? SPOTS.findIndex((s) => s.id === sp.id) : state.galleryIdx;
    syncGalleryView(curIdx >= 0 ? curIdx : 0);
  }
}

function openArMediaOverlay(preferSrc = "video") {
  state.mediaOpen = true;
  dom.arMediaOverlay.classList.remove("hidden");
  const sp = getActiveContextSpot();
  if (sp) {
    const idx = SPOTS.findIndex((s) => s.id === sp.id);
    if (idx >= 0) state.galleryIdx = idx;
  }
  setArMediaSource(preferSrc);
}

function closeArMediaOverlay() {
  state.mediaOpen = false;
  dom.arMediaOverlay.classList.add("hidden");
  dom.arPipVideo.pause();
}

// =========================================================================
// UI 初始化：10 景点网格 & 户外场景按钮
// =========================================================================
function initSidebarLists() {
  dom.spotsGrid.innerHTML = "";
  SPOTS.forEach((spot) => {
    const btn = document.createElement("button");
    btn.className = "spot-chip";
    btn.dataset.spotId = String(spot.id);
    btn.innerHTML = `
      <span class="idx" style="background:${spot.accent};">${spot.code}</span>
      <div style="min-width:0;">
        <div class="s-name">${spot.name}</div>
        <div class="s-elev">${spot.grade} · ${spot.elev}</div>
      </div>
    `;
    btn.addEventListener("click", () => {
      stopAutoShowcase();
      dom.inscreenDrawer.classList.add("hidden");
      if (state.mode !== "map") setMode("map");
      triggerScanAndFocusSpot(spot.id);
    });
    dom.spotsGrid.appendChild(btn);
  });

  // 初始化屏内抽屉里的 5 种可操控林芝 IP 选人卡
  dom.ipRosterGrid.innerHTML = "";
  IP_ROSTER.forEach((ip) => {
    const btn = document.createElement("button");
    btn.className = "ip-roster-card" + (ip.id === ipHall.playerIpId ? " active" : "");
    btn.dataset.ipId = ip.id;
    btn.innerHTML = `
      <img src="${ip.avatar}" alt="${ip.name}" />
      <div class="ip-roster-meta">
        <div class="ip-roster-top">
          <span class="ip-roster-name">${ip.name}</span>
          <span class="ip-roster-skill">${ip.skillName}</span>
        </div>
        <div class="ip-roster-desc">${ip.skillDesc}</div>
      </div>
    `;
    btn.addEventListener("click", () => {
      ipHall.selectPlayerIP(ip.id);
      syncSelectedIpButtons(ip.id);
      dom.inscreenDrawer.classList.add("hidden");
    });
    dom.ipRosterGrid.appendChild(btn);
  });

  // 初始化 IP 服务大厅进入界面的 5 大角色选择卡
  if (dom.ipSelectCards) {
    dom.ipSelectCards.innerHTML = "";
    IP_ROSTER.forEach((ip) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ip-select-card";
      card.dataset.ipId = ip.id;
      card.innerHTML = `
        <img class="ip-select-card-av" src="${ip.avatar}" alt="${ip.name}" />
        <span class="ip-select-card-name">${ip.name}</span>
        <span class="ip-select-card-skill">${ip.skillName}</span>
      `;
      card.addEventListener("click", () => selectPendingIpRole(ip.id));
      dom.ipSelectCards.appendChild(card);
    });
    selectPendingIpRole(state.pendingIpId || ipHall.playerIpId || "monkey");
  }
}

function selectPendingIpRole(ipId) {
  const cfg = IP_ROSTER.find((r) => r.id === ipId) || IP_ROSTER[0];
  state.pendingIpId = cfg.id;
  document.querySelectorAll(".ip-select-card").forEach((el) => {
    el.classList.toggle("active", el.dataset.ipId === cfg.id);
  });
  if (dom.ipSelAvatar) dom.ipSelAvatar.src = cfg.avatar;
  if (dom.ipSelName) dom.ipSelName.textContent = cfg.name;
  if (dom.ipSelSkill) dom.ipSelSkill.textContent = cfg.skillName;
  if (dom.ipSelDesc) dom.ipSelDesc.textContent = cfg.skillDesc;

  // 归一化展示三项核心能力条
  const speedPct = Math.round(Math.min(100, Math.max(48, ((cfg.speed - 3.4) / 1.5) * 100)));
  const effDmg = cfg.id === "deer" ? cfg.damage * 2.1 : cfg.damage;
  const dmgPct = Math.round(Math.min(100, Math.max(45, (effDmg / 38) * 100)));
  const rangePct = Math.round(Math.min(100, Math.max(38, (cfg.range / 7.0) * 100)));
  if (dom.ipStatSpeed) dom.ipStatSpeed.style.width = `${speedPct}%`;
  if (dom.ipStatDmg) dom.ipStatDmg.style.width = `${dmgPct}%`;
  if (dom.ipStatRange) dom.ipStatRange.style.width = `${rangePct}%`;
  if (dom.btnEnterIpHall) dom.btnEnterIpHall.textContent = `⚔ 选定「${cfg.name}」进入大厅`;
}

function openIpSelectLobby(preselectId = null) {
  state.ipSelectOpen = true;
  if (ipHall.matchActive) ipHall.matchActive = false;
  selectPendingIpRole(preselectId || state.pendingIpId || ipHall.playerIpId || "monkey");
  dom.matchResultModal.classList.remove("open");
  dom.ipSelectOverlay.classList.remove("hidden");
  dom.ipHallHud.classList.add("hidden");
  syncTelemetryVisibility();
  state.targetFocusPos.set(0, 0.65, 0);
  state.targetOrbitPitch = 0.56;
  state.targetOrbitDist = state.landscape ? 15.2 : 19.8;
}

function enterIpHallWithSelectedRole(ipId = null) {
  const chosenId = ipId || state.pendingIpId || ipHall.playerIpId || "monkey";
  const cfg = IP_ROSTER.find((r) => r.id === chosenId) || IP_ROSTER[0];
  state.ipSelectOpen = false;
  dom.ipSelectOverlay.classList.add("hidden");
  dom.ipHallHud.classList.remove("hidden");
  ipHall.startMatch(chosenId);
  syncSelectedIpButtons(chosenId);
  syncTelemetryVisibility();

  const inFloat = Boolean(ipHall.activeTerritoryId);
  state.targetFocusPos.set(0, 0.55, 0);
  state.targetOrbitYaw = 0.08;
  state.targetOrbitPitch = inFloat ? 0.54 : 0.62;
  state.targetOrbitDist = inFloat
    ? state.landscape ? 10.6 : 13.8
    : state.landscape ? 14.5 : 19.2;
  showTransientCaption(`✨ 已选定「${cfg.name}」进入 IP 服务大厅 · 2 分钟争霸开始！`, 2800);
}

// =========================================================================
// IP 小人服务大厅 HUD 渲染、景区浮空岛切换与 2 分钟冠军结算
// =========================================================================
function syncSelectedIpButtons(ipId) {
  const cfg = IP_ROSTER.find((r) => r.id === ipId) || IP_ROSTER[0];
  if (dom.attackButton.dataset.skill !== cfg.id) {
    dom.attackButton.dataset.skill = cfg.id;
    dom.ipSkillIcon.setAttribute("href", "#skill-" + cfg.id);
    dom.ipAtkSkillName.textContent = cfg.skillName;
    dom.attackButton.title = cfg.skillName + " · " + cfg.skillDesc + " (Space / J)";
  }
  document.querySelectorAll(".ip-roster-card").forEach((el) => {
    el.classList.toggle("active", el.dataset.ipId === ipId);
  });
}

function renderIpHallHud(info) {
  const m = String(Math.floor(info.timeLeft / 60)).padStart(2, "0");
  const s = String(info.timeLeft % 60).padStart(2, "0");
  dom.ipTimerPill.textContent = `⏱ ${m}:${s}`;

  dom.ipSurvivorStrip.innerHTML = "";
  IP_ROSTER.forEach((ip) => {
    const cnt = info.counts[ip.id] || 0;
    const chip = document.createElement("button");
    chip.className =
      "ip-surv-chip" +
      (ip.id === info.playerIpId ? " active" : "") +
      (cnt === 0 ? " ko" : "");
    chip.title = `${ip.name} 存活 ${cnt} 只 · 点击切换操控`;
    chip.innerHTML = `<img src="${ip.avatar}" alt="${ip.short}" /><span>${cnt}</span>`;
    chip.addEventListener("click", () => {
      ipHall.selectPlayerIP(ip.id);
      syncSelectedIpButtons(ip.id);
    });
    dom.ipSurvivorStrip.appendChild(chip);
  });

  syncSelectedIpButtons(info.playerIpId);
  renderTerritoryBar(info.activeTerritoryId);
}

function renderTerritoryBar(activeTerId) {
  dom.ipTerritoryBar.innerHTML = "";
  document.querySelectorAll(".ip-ter-deck-btn").forEach((el) => {
    el.classList.toggle("active", el.dataset.terId === activeTerId);
  });

  if (activeTerId) {
    const ter = TERRITORIES.find((t) => t.id === activeTerId);
    const badge = document.createElement("span");
    badge.className = "ip-ter-pill current-tag";
    badge.textContent = `✦ ${ter ? ter.name : "景区"} · 浮空小场景`;
    const back = document.createElement("button");
    back.className = "ip-ter-pill back-btn";
    back.textContent = "← 返回服务大厅";
    back.addEventListener("click", () => ipHall.returnToLobby());
    dom.ipTerritoryBar.append(badge, back);
  } else {
    TERRITORIES.forEach((ter) => {
      const b = document.createElement("button");
      b.className = "ip-ter-pill";
      b.textContent = `🏝 ${ter.short}`;
      b.addEventListener("click", () => ipHall.enterTerritory(ter.id));
      dom.ipTerritoryBar.appendChild(b);
    });
  }
}

function handleTerritoryChange(ter) {
  renderTerritoryBar(ter ? ter.id : null);
  syncTelemetryVisibility();
  if (ter) {
    const linkedSpot = SPOTS.find((s) => s.key === ter.id);
    if (linkedSpot) {
      fetchLiveWeatherForSpot(linkedSpot);
      loadVideoForSpot(linkedSpot, state.mediaOpen && state.mediaSource === "video");
    }
    state.targetFocusPos.set(0, 0.55, 0.2);
    state.targetOrbitPitch = 0.54;
    state.targetOrbitDist = state.landscape ? 10.6 : 13.8;
    showTransientCaption(`✦ 已进入「${ter.name}」浮空小场景 · 2分钟倒计时同步激战中！`, 2600);
  } else {
    closeArMediaOverlay();
    state.targetFocusPos.set(0, 0.5, 0);
    state.targetOrbitPitch = 0.62;
    state.targetOrbitDist = state.landscape ? 14.5 : 19.2;
    showTransientCaption("🏛 已返回「林芝 IP 服务大厅」中央广场", 2000);
  }
}

function showMatchResultModal(res) {
  dom.winnerAvatar.src = res.winner.avatar;
  dom.winnerName.textContent = `${res.winner.name} 获胜！`;
  dom.winnerSub.textContent = `最终存活 ${res.winner.aliveCount} 只（最多）· 你的亲手击败：${res.playerKOs} 只`;
  dom.rankingList.innerHTML = "";
  res.ranking.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "rank-row";
    row.innerHTML = `
      <span style="color:var(--gold-bright); font-weight:800; width:20px;">#${idx + 1}</span>
      <img src="${item.avatar}" alt="${item.short}" />
      <span>${item.name}</span>
      <span class="rk-count">存活 ${item.aliveCount}</span>
    `;
    dom.rankingList.appendChild(row);
  });
  dom.matchResultModal.classList.add("open");
}

// =========================================================================
// 景点扫描锚定与浮空 3D 生长逻辑（复刻参考视频 00:00–00:52 核心交互）
// =========================================================================
let scanTimer = null;

function updateSpotDirectoryHUD(spot, tabIdx = 0) {
  state.activeTabIdx = tabIdx;
  dom.hudSpotCode.textContent = spot.code;
  dom.hudSpotCode.style.background = spot.accent;
  dom.hudSpotName.textContent = spot.name;
  dom.hudSpotSub.textContent = spot.subtitle;
  dom.hudSpotGrade.textContent = `${spot.grade} · ${spot.elev}`;
  dom.hudSpotPhoto.src = spot.photo;
  dom.hudSpotSeason.textContent = spot.season;
  dom.hudSpotAccent.textContent = spot.accentName;

  dom.hudTabList.innerHTML = "";
  spot.tabs.forEach((tb, idx) => {
    const b = document.createElement("button");
    b.className = "ar-tab-btn" + (idx === tabIdx ? " active" : "");
    b.textContent = tb.label;
    b.addEventListener("click", () => {
      stopAutoShowcase();
      updateSpotDirectoryHUD(spot, idx);
    });
    dom.hudTabList.appendChild(b);
  });

  const activeTab = spot.tabs[tabIdx] || spot.tabs[0];
  dom.hudBubbleTitle.textContent = activeTab.title;
  dom.hudBubbleBody.textContent = activeTab.body;
}

function triggerScanAndFocusSpot(spotId, fastScan = false) {
  const spot = SPOTS.find((s) => s.id === spotId);
  if (!spot) return;

  if (scanTimer) {
    clearInterval(scanTimer);
    scanTimer = null;
  }

  state.selectedSpot = spot;
  state.scanning = true;

  // 高亮右侧按钮
  document.querySelectorAll(".spot-chip").forEach((el) => {
    el.classList.toggle("active", Number(el.dataset.spotId) === spotId);
  });

  // 视角定位：开启真实摄像头时，直接以真实镜头中心（或用户点选的实景锚点）悬浮生成 3D 地标岛，绝不显示虚拟地图
  const pos = state.cameraActive
    ? { x: state.realAnchorPos.x, z: state.realAnchorPos.z }
    : spotToWorld(spot);
  state.targetFocusPos.set(
    pos.x,
    state.landscape ? 0.92 : state.cameraActive ? 0.88 : 0.68,
    pos.z
  );
  state.targetOrbitYaw = state.cameraActive ? 0.0 : 0.24;
  state.targetOrbitPitch = state.landscape ? 0.46 : 0.50;
  state.targetOrbitDist = state.landscape ? 5.15 : state.cameraActive ? 6.15 : portraitSpotDistance();
  applyCameraFrustumOffset();
  fetchLiveWeatherForSpot(spot);

  // 隐藏旧浮空岛、卡片与实况条，显示藏式扫描金框 + 进度百分比（若影像窗已打开则保持开启并在锚定后无缝切换视频）
  clearActiveDiorama();
  dom.floatingArPanel.classList.add("hidden");
  syncTelemetryVisibility();
  dom.scanPromptTop.textContent = state.cameraActive
    ? `实景视觉已锚定「${spot.name}」…`
    : `正在识别「${spot.name}」藏式版画锚点…`;
  dom.scanPromptBottom.textContent = `锚定 ${spot.code} · ${spot.subtitle}`;
  dom.scanOverlay.classList.remove("virtual-overview");
  dom.scanLoader.style.display = "flex";
  dom.scanOverlay.classList.add("visible");

  let pct = 18;
  dom.scanPct.textContent = `${pct}%`;
  const stepMs = fastScan ? 45 : 70;

  scanTimer = setInterval(() => {
    pct += Math.floor(14 + Math.random() * 14);
    if (pct >= 100) {
      pct = 100;
      dom.scanPct.textContent = "100%";
      clearInterval(scanTimer);
      scanTimer = null;
      state.scanning = false;
      dom.scanOverlay.classList.remove("visible");

      // 生成专属 3D 藏式浮空微缩岛（真实摄像头下直接浮在实拍实体地图之上！）
      activeDiorama = buildSpotDiorama(spot);
      activeDiorama.group.position.set(pos.x, 0.04, pos.z);
      activeDiorama.group.scale.setScalar(0.01);
      dioramaPopT = 0;
      state.realTrackOffset.set(0, 0, 0);
      mapModeGroup.add(activeDiorama.group);

      updateSpotDirectoryHUD(spot, 0);
      dom.floatingArPanel.classList.remove("hidden");
      syncTelemetryVisibility();
      loadVideoForSpot(spot, state.mediaOpen && state.mediaSource === "video");
      if (state.mediaOpen && state.mediaSource === "gallery") {
        const idx = SPOTS.findIndex((s) => s.id === spot.id);
        if (idx >= 0) syncGalleryView(idx);
      }
      if (state.cameraActive) {
        dom.realCamMsg.textContent = `✓ 已锚定：${spot.name} · 点实景图微调落点`;
      }
    } else {
      dom.scanPct.textContent = `${pct}%`;
    }
  }, stepMs);
}

function resetMapOverview() {
  if (scanTimer) {
    clearInterval(scanTimer);
    scanTimer = null;
  }
  state.selectedSpot = null;
  state.scanning = false;
  state.realAnchorPos.set(0, 0, 0);
  state.realTrackOffset.set(0, 0, 0);
  visionTracker.resetTracking();
  clearActiveDiorama();
  closeArMediaOverlay();
  dom.floatingArPanel.classList.add("hidden");
  syncTelemetryVisibility();

  dom.scanOverlay.classList.toggle("virtual-overview", !state.cameraActive);
  dom.scanOverlay.classList.toggle("real-cam-active", state.cameraActive);

  if (state.cameraActive) {
    dom.scanPromptTop.textContent = "将《林芝巴宜导览图》或版画放入下方扫描视框";
    dom.scanPromptBottom.textContent = "自动扫描中 · 识别到整图或任意版画即刻生成 3D 场景";
    dom.realCamMsg.textContent = "自动扫描中 · 对准实体林芝地图即可生成";
    dom.scanLoader.style.display = "none";
    dom.scanOverlay.classList.add("visible");
    state.targetFocusPos.set(0, 0.55, 0);
    state.targetOrbitYaw = 0;
    state.targetOrbitPitch = 0.48;
    state.targetOrbitDist = state.landscape ? 5.15 : state.cameraActive ? 5.75 : portraitSpotDistance();
  } else {
    dom.scanPromptTop.textContent = "请对准林芝巴宜藏式版画识别图";
    dom.scanPromptBottom.textContent = "点选任意地图版画即刻体验 · 或开启「📷 实景」扫描实物";
    dom.scanLoader.style.display = "none";
    dom.scanOverlay.classList.add("visible");
    state.targetFocusPos.set(0, 0, 0);
    state.targetOrbitYaw = 0;
    state.targetOrbitPitch = overviewPitch();
    state.targetOrbitDist = overviewDistance();
  }
  applyCameraFrustumOffset();
  requestAnimationFrame(syncScanBoxCutout);

  document.querySelectorAll(".spot-chip").forEach((el) => el.classList.remove("active"));
}

// =========================================================================
// 双 AR 模式切换（藏式版画地图扫描 AR / IP 小人服务大厅）
// =========================================================================
function setMode(mode, opts = {}) {
  if (state.mode !== mode) dom.showcaseCaption.classList.remove("visible");
  state.mode = mode;
  if (scanTimer) {
    clearInterval(scanTimer);
    scanTimer = null;
  }

  document.querySelectorAll("[data-mode]").forEach((el) => {
    el.classList.toggle("active", el.dataset.mode === mode);
  });

  // 切换顶部两套真实界面（模式1 WebAR 浏览器栏 / 模式2 小程序胶囊栏）
  dom.webarHeader.classList.toggle("hidden", mode !== "map");
  dom.miniHeader.classList.toggle("hidden", mode === "map");

  // 屏内抽屉显示对应模式分组
  dom.drawerSpotsSection.classList.toggle("hidden", mode !== "map");
  dom.drawerIpSection.classList.toggle("hidden", mode !== "tabletop");

  // 3D 场景可见性（真实摄像头开启时不展示任何虚拟地图与虚拟桌面！）
  mapModeGroup.visible = mode === "map";
  virtualMapVisuals.visible = mode === "map" && !state.cameraActive;
  ipHall.root.visible = mode === "tabletop";
  ipHall.setCameraPassthrough(state.cameraActive);
  dom.phoneScreen.classList.toggle("ip-ocean-bg", mode === "tabletop" && !state.cameraActive);
  deskMesh.visible = !state.cameraActive && mode === "map";
  dom.realCamStatusBar.classList.toggle("hidden", !(state.cameraActive && mode === "map"));

  dom.arRightStack.classList.toggle("in-ip-mode", mode === "tabletop");

  if (mode === "map") {
    state.ipSelectOpen = false;
    dom.ipSelectOverlay.classList.add("hidden");
    dom.ipHallHud.classList.add("hidden");
    syncTelemetryVisibility();
    resetMapOverview();
    if (state.cameraActive) startRealVisionLoop();
  } else if (mode === "tabletop") {
    dom.scanOverlay.classList.remove("visible");
    dom.floatingArPanel.classList.add("hidden");
    if (state.cameraActive) startRealVisionLoop();
    applyCameraFrustumOffset();
    if (opts.skipSelect) {
      enterIpHallWithSelectedRole(opts.ipId || ipHall.playerIpId);
    } else {
      openIpSelectLobby(opts.ipId || state.pendingIpId || ipHall.playerIpId);
    }
  }
}

function applyCameraFrustumOffset() {
  const w = dom.phoneScreen.clientWidth || 380;
  const h = dom.phoneScreen.clientHeight || 760;
  // 横屏且聚焦地标时，微移视锥中心让 3D 浮空岛居中于左侧开阔视窗，避开右侧停靠目录卡
  if (state.landscape && state.mode === "map" && state.selectedSpot) {
    camera.setViewOffset(w, h, Math.round(w * 0.165), 0, w, h);
  } else if (mobileView.matches && state.mode === "map" && state.selectedSpot && !state.cameraActive) {
    camera.setViewOffset(w, h, 0, Math.round(h * 0.075), w, h);
  } else {
    camera.clearViewOffset();
  }
}

function overviewPitch() {
  if (!mobileView.matches) return state.landscape ? 0.96 : 0.88;
  return state.landscape ? 0.96 : 1.28;
}
function overviewDistance() {
  if (!mobileView.matches) return state.landscape ? 7.35 : 11.4;
  const aspect = dom.phoneScreen.clientWidth / Math.max(1, dom.phoneScreen.clientHeight);
  return Math.max(9.6, (state.landscape ? 13 : 12.15) / aspect);
}
function portraitSpotDistance() {
  return mobileView.matches ? Math.max(7.5, 3.65 / camera.aspect, 5500 / dom.phoneScreen.clientHeight) : 5.75;
}
function syncDeviceOrientation() {
  if (state.landscape !== (!mobileView.matches || !portraitView.matches)) toggleOrientation();
  else handleResize();
}

function toggleOrientation() {
  state.landscape = !state.landscape;
  dom.phoneBezel.classList.toggle("landscape", state.landscape);
  dom.btnOrientMini.textContent = state.landscape ? "竖屏" : "横屏";

  // 根据当前模式同步更新相机距离与焦点
  if (state.mode === "map") {
    if (state.selectedSpot) {
      state.targetFocusPos.y = state.landscape ? 0.92 : 0.68;
      state.targetOrbitPitch = state.landscape ? 0.46 : 0.50;
      state.targetOrbitDist = state.landscape ? 5.15 : state.cameraActive ? 5.75 : portraitSpotDistance();
    } else {
      state.targetOrbitPitch = overviewPitch();
      state.targetOrbitDist = overviewDistance();
    }
  } else if (state.mode === "tabletop") {
    const inFloat = Boolean(ipHall.activeTerritoryId);
    state.targetFocusPos.y = 0.55;
    state.targetOrbitDist = inFloat
      ? state.landscape ? 10.6 : 13.8
      : state.landscape ? 14.5 : 19.2;
  }

  handleResize();
  if (!mobileView.matches) setTimeout(handleResize, 380);
}

function toggleMapStyle() {
  state.mapStyle = state.mapStyle === "minimal" ? "satellite" : "minimal";
  mapSurfaceMat.map = state.mapStyle === "minimal" ? mapTexMinimal : mapTexSatellite;
  mapSurfaceMat.needsUpdate = true;
  dom.footerMapStyleTxt.textContent = state.mapStyle === "minimal" ? "藏金极简图" : "卫星实景图";
}

// =========================================================================
// 检测可用摄像头 + 真实摄像头 AR 模式开关（开启后隐藏虚拟地图，直接与真实地图交互）
// =========================================================================
let visionLoopTimer = null;

async function detectAvailableCameras(requestPermIfHidden = false) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    dom.cameraSelect.innerHTML = `<option value="">当前环境不支持摄像头接口</option>`;
    dom.cameraDetectStatus.textContent = "请使用 localhost 或 HTTPS 浏览器访问以启用摄像头检测";
    return [];
  }

  dom.cameraDetectStatus.textContent = "正在扫描本机可用摄像头…";
  try {
    let devices = await navigator.mediaDevices.enumerateDevices();
    let cams = devices.filter((d) => d.kind === "videoinput");

    // 浏览器未授权前可能隐藏设备名称，手动点击“检测摄像头”时先申请一次临时权限以读取真实型号
    if (requestPermIfHidden && !state.cameraActive && (cams.length === 0 || cams.every((c) => !c.label))) {
      try {
        const tmp = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        tmp.getTracks().forEach((t) => t.stop());
        devices = await navigator.mediaDevices.enumerateDevices();
        cams = devices.filter((d) => d.kind === "videoinput");
      } catch (_) {
        // 拒绝授权或无设备时保留基础检测结果
      }
    }

    state.availableCameras = cams;
    dom.cameraSelect.innerHTML = "";
    if (cams.length === 0) {
      dom.cameraSelect.innerHTML = `<option value="">未检测到可用摄像头</option>`;
      dom.cameraDetectStatus.textContent = "未检测到可用视频输入设备，请检查 USB 连接或系统相机权限";
      return [];
    }

    cams.forEach((cam, idx) => {
      const opt = document.createElement("option");
      opt.value = cam.deviceId;
      opt.textContent = cam.label || `摄像头 #${idx + 1}`;
      dom.cameraSelect.appendChild(opt);
    });

    if (state.selectedCameraId && cams.some((c) => c.deviceId === state.selectedCameraId)) {
      dom.cameraSelect.value = state.selectedCameraId;
    } else {
      state.selectedCameraId = cams[0].deviceId;
      dom.cameraSelect.value = state.selectedCameraId;
    }

    const names = cams.map((c, i) => c.label || `摄像头 #${i + 1}`).join(" / ");
    dom.cameraDetectStatus.textContent = `✓ 检测到 ${cams.length} 个可用摄像头：${names}`;
    return cams;
  } catch (err) {
    dom.cameraDetectStatus.textContent = `摄像头检测失败：${err.message || err}`;
    return [];
  }
}

function stopRealVisionLoop() {
  if (visionLoopTimer) {
    clearInterval(visionLoopTimer);
    visionLoopTimer = null;
  }
  visionTracker.resetTracking();
}

// =========================================================================
// 连续图像自动识别循环（支持实拍地图十景 + 景区实景图 + 5大IP形象自动切换对应3D场景！）
// =========================================================================
let lastAutoSwitchTs = 0;

function applyRecognizedTarget(match, viaStaticFile = false) {
  if (!match) return;
  const tag = viaStaticFile ? "图像识别" : "实景自动识别";

  // 记录到后台识别日志（vision_registry.json）
  visionTracker.recordRecognitionLog(match, viaStaticFile ? "upload" : "camera");
  setTimeout(updateVisionRegistryBadge, 300);

  if (match.kind === "fullmap") {
    const anchorSpot = match.spot || SPOTS[3];
    if (state.mode !== "map") setMode("map");
    triggerScanAndFocusSpot(anchorSpot.id, true);
    if (state.cameraActive) {
      dom.realCamMsg.textContent = `✓ 已识别实体导览图 (${match.confidencePct}%) · 已生成「${anchorSpot.name}」`;
    }
    dom.cameraDetectStatus.textContent = `✓ ${tag}：完整实体地图 (${match.confidencePct}%) → 已生成 3D 场景`;
    showTransientCaption(
      `✨ 已识别《林芝巴宜导览图》(${match.confidencePct}%) · 自动生成 3D AR 场景（靠近单幅版画可切换景点）`,
      3600
    );
    return;
  }

  if (match.kind === "ip" && match.ip) {
    if (state.mode !== "tabletop") {
      setMode("tabletop", { skipSelect: true, ipId: match.ip.id });
    } else {
      enterIpHallWithSelectedRole(match.ip.id);
    }
    showTransientCaption(`✨ ${tag}「${match.label}」(${match.confidencePct}%) → 已进入 IP 服务大厅操控该角色！`, 3400);
    dom.cameraDetectStatus.textContent = `✓ ${tag}：${match.label} (${match.confidencePct}%) → IP服务大厅`;
    return;
  }

  if (match.kind === "spot" && match.spot) {
    if (state.mode !== "map") {
      setMode("map");
    }
    if (!state.selectedSpot || state.selectedSpot.id !== match.spot.id) {
      triggerScanAndFocusSpot(match.spot.id, true);
    }
    if (state.cameraActive) {
      dom.realCamMsg.textContent = `✓ 已稳定锁定：${match.spot.name} (${match.confidencePct}%)`;
    }
    dom.cameraDetectStatus.textContent = `✓ ${tag}：${match.spot.name} (${match.confidencePct}%)`;
    if (viaStaticFile) {
      showTransientCaption(`✨ 已识别图像「${match.spot.name}」(匹配度 ${match.confidencePct}%)，正在展示对应 3D 场景`, 3400);
    }
  }
}

function startRealVisionLoop() {
  stopRealVisionLoop();
  visionLoopTimer = setInterval(() => {
    if (!state.cameraActive) return;

    const currentKey =
      state.mode === "map" && state.selectedSpot
        ? `spot:${state.selectedSpot.id}`
        : state.mode === "tabletop"
          ? `ip:${ipHall.playerIpId}`
          : null;

    const res = visionTracker.analyzeVideoFrame(dom.cameraFeed, currentKey, dom.scanBox);
    if (!res) return;

    if (res.detected && res.best && res.best.spot) {
      state.lastVisionSpot = res.best.spot;
    } else if (!res.detected) {
      state.lastVisionSpot = null;
    }

    const now = performance.now();

    // 1) 严格对准扫描框实时自动识别：命中整张地图或任意单幅版画/IP 即刻生成 3D 场景！
    if (res.detected && res.best) {
      if (!state.selectedSpot && !state.scanning && state.mode === "map") {
        dom.realCamMsg.textContent = `✓ 检测到：${res.best.label} (${res.confidencePct}%) · 正在锁定…`;
        dom.scanPromptBottom.textContent = `检测到「${res.best.label}」(${res.confidencePct}%) · 即将生成 3D 场景`;
      }

      if (res.locked && res.best.key !== currentKey && !state.scanning && now - lastAutoSwitchTs > 1200) {
        lastAutoSwitchTs = now;
        applyRecognizedTarget(
          {
            kind: res.best.kind,
            targetId: res.best.targetId,
            label: res.best.label,
            spot: res.best.spot,
            ip: res.best.ip,
            confidencePct: res.confidencePct,
            marginPct: res.marginPct,
            sourceTag: res.best.sourceTag
          },
          false
        );
        return;
      }
    } else if (!state.selectedSpot && !state.scanning && state.mode === "map") {
      dom.realCamMsg.textContent = "自动扫描中 · 请将实体林芝地图放入透明扫描框";
      dom.scanPromptBottom.textContent = "自动扫描中 · 识别到整图或任意版画即刻生成 3D 场景";
    }

    // 2) 已锁定景区地标状态：利用镜头微幅光流位移让 3D 浮空岛随实体地图自然跟手
    if (state.mode === "map" && state.selectedSpot && activeDiorama) {
      state.realTrackOffset.x = THREE.MathUtils.clamp(state.realTrackOffset.x - res.shiftX * 0.08, -0.85, 0.85);
      state.realTrackOffset.z = THREE.MathUtils.clamp(state.realTrackOffset.z - res.shiftY * 0.08, -0.65, 0.65);
    }
  }, 140);
}

// 支持用户直接选择/上传任意本地图片，自动识别并切换展示对应 3D 场景
function handleStaticImageRecognition(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const match = visionTracker.matchStaticImage(img);
      if (!match || match.score < 0.35) {
        showTransientCaption("未能匹配到林芝十景或 IP 角色，请换一张清晰版画/景区/IP图片", 3500);
        dom.cameraDetectStatus.textContent = "未识别到匹配场景（可尝试地图版画或景区实景图）";
        return;
      }
      stopAutoShowcase();
      applyRecognizedTarget(match, true);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

async function startCameraWithDevice(deviceId = state.selectedCameraId) {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  const videoConstraints = deviceId
    ? { deviceId: { ideal: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
    : { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } };

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: videoConstraints,
      audio: false
    });
  } catch (firstErr) {
    // 若指定分辨率/deviceId 约束过严，自动降级为最宽松 { video: true } 再试一次
    if (firstErr && (firstErr.name === "OverconstrainedError" || firstErr.name === "NotFoundError")) {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    } else {
      throw firstErr;
    }
  }
  stopAutoShowcase();
  state.cameraStream = stream;
  state.cameraActive = true;
  dom.cameraFeed.srcObject = stream;
  dom.cameraFeed.style.display = "block";

  // 刷新设备真实名称与实际分辨率显示
  const track = stream.getVideoTracks()[0];
  const settings = track && track.getSettings ? track.getSettings() : {};
  if (settings.deviceId) state.selectedCameraId = settings.deviceId;
  await detectAvailableCameras(false);
  const resTxt = settings.width && settings.height ? ` (${settings.width}×${settings.height})` : "";
  dom.cameraDetectStatus.textContent = `● 正在使用：${(track && track.label) || "实景摄像头"}${resTxt}`;

  // 核心：开启真实摄像头后彻底隐藏虚拟地图、虚拟桌面与外围水盆，直接与真实地图画面交互！
  virtualMapVisuals.visible = false;
  deskMesh.visible = false;
  ipHall.setCameraPassthrough(true);
  dom.phoneScreen.classList.remove("ip-ocean-bg");
  dom.btnCamWebar.textContent = "📷 关镜头";
  dom.btnCamWebar.classList.add("active");
  dom.btnMpCam.textContent = "📷 关镜头";
  dom.footerMapStyleTxt.textContent = "重扫实景图";
  dom.realCamStatusBar.classList.toggle("hidden", state.mode !== "map");

  if (state.mode === "map") {
    resetMapOverview();
  }
  startRealVisionLoop();
}

function formatCameraError(err) {
  const name = (err && err.name) || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "浏览器未授予摄像头权限：请点击地址栏左侧图标 → 将「摄像头」设为允许后重试";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "摄像头正被其他标签页或软件占用：请先关闭其他使用摄像头的页面后重试";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "未检测到可用摄像头，请确认 USB 摄像头已插入并启用";
  }
  return `无法开启摄像头（${name || (err && err.message) || "未知错误"}）`;
}

async function toggleRealCamera() {
  if (state.cameraActive) {
    stopRealVisionLoop();
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((t) => t.stop());
      state.cameraStream = null;
    }
    state.cameraActive = false;
    dom.cameraFeed.style.display = "none";
    dom.realCamStatusBar.classList.add("hidden");
    dom.scanOverlay.classList.remove("real-cam-active");
    dom.btnCamWebar.textContent = "📷 实景";
    dom.btnCamWebar.classList.remove("active");
    dom.btnMpCam.textContent = "📷 实景";
    dom.footerMapStyleTxt.textContent = state.mapStyle === "minimal" ? "藏金极简图" : "卫星实景图";

    // 关闭摄像头后恢复虚拟地图与模拟桌面
    virtualMapVisuals.visible = state.mode === "map";
    deskMesh.visible = state.mode === "map";
    ipHall.setCameraPassthrough(false);
    dom.phoneScreen.classList.toggle("ip-ocean-bg", state.mode === "tabletop");
    if (state.mode === "map") {
      if (state.selectedSpot) triggerScanAndFocusSpot(state.selectedSpot.id, true);
      else resetMapOverview();
    }
    detectAvailableCameras(false);
    return;
  }

  try {
    await startCameraWithDevice(state.selectedCameraId);
  } catch (err) {
    const msg = formatCameraError(err);
    showTransientCaption(msg, 5000);
    dom.cameraDetectStatus.textContent = msg;
  }
}

window.addEventListener("pagehide", () => {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
});

let captionTimeout = null;
function showTransientCaption(text, ms = 3200) {
  dom.showcaseCaption.textContent = text;
  dom.showcaseCaption.classList.add("visible");
  if (captionTimeout) clearTimeout(captionTimeout);
  if (ms > 0) {
    captionTimeout = setTimeout(() => {
      if (!state.autoRunning) dom.showcaseCaption.classList.remove("visible");
    }, ms);
  }
}

// =========================================================================
// 自动全流程 AR 演示（完整复刻参考视频 00:00–01:22 的演示节奏！）
// =========================================================================
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stopAutoShowcase() {
  if (!state.autoRunning) return;
  state.autoRunning = false;
  state.autoRunId++;
  dom.btnFooterAuto.classList.remove("active");
  dom.footerAutoTxt.textContent = "自动演示";
  dom.showcaseCaption.classList.remove("visible");
}

async function runAutoShowcase() {
  if (state.autoRunning) {
    stopAutoShowcase();
    return;
  }
  state.autoRunning = true;
  const runId = ++state.autoRunId;
  dom.btnFooterAuto.classList.add("active");
  dom.footerAutoTxt.textContent = "演示中";

  const still = () => state.autoRunning && state.autoRunId === runId;

  // 镜头 1：展示林芝巴宜藏式金线版画折页全景与扫描取景框
  setMode("map");
  showTransientCaption("① 对准《林芝巴宜藏式金线版画导览图》准备识别…", 0);
  await sleep(1700);
  if (!still()) return;

  // 镜头 2：扫描锁定「04 尼洋阁」并切换浮空目录气泡
  showTransientCaption("② 锚定「尼洋阁 · 藏东南博物馆」弹出 3D 藏阁浮空岛", 0);
  triggerScanAndFocusSpot(4, true);
  await sleep(2800);
  if (!still()) return;
  updateSpotDirectoryHUD(SPOTS[3], 1);
  showTransientCaption("③ 点击藏式浮空目录，联动展示非遗民俗与实景照片", 0);
  await sleep(2400);
  if (!still()) return;

  // 镜头 3：重新扫描锁定「06 嘎拉桃花村」展现漫天 3D 桃花雨
  showTransientCaption("④ 移动镜头扫描「嘎拉桃花村」唤起百年野桃 3D 花海", 0);
  triggerScanAndFocusSpot(6, true);
  await sleep(3400);
  if (!still()) return;

  // 镜头 4：扫描锁定「10 南迦巴瓦峰」日照金山奇观
  showTransientCaption("⑤ 锚定 5A「雅鲁藏布大峡谷·南迦巴瓦」日照金山 3D 雪峰", 0);
  triggerScanAndFocusSpot(10, true);
  await sleep(3400);
  if (!still()) return;

  // 镜头 5：切换至 IP 小人服务大厅（五大 IP 角色大乱斗 + 景区浮空小场景）
  showTransientCaption("⑥ 进入「IP 服务大厅」角色选择界面，选定林芝守护萌主开启争霸！", 0);
  setMode("tabletop");
  await sleep(1600);
  if (!state.autoShowcase) return;
  enterIpHallWithSelectedRole("monkey");
  await sleep(2400);
  if (!still()) return;
  ipHall.triggerPlayerAttack();
  await sleep(2200);
  if (!still()) return;
  showTransientCaption("⑦ 点击景区地盘进入「南迦巴瓦浮空小场景」展开高空对决！", 0);
  ipHall.enterTerritory("namcha");
  await sleep(3200);
  if (!still()) return;
  ipHall.returnToLobby();

  // 收尾回到巴宜全景地图
  setMode("map");
  showTransientCaption("演示完成！现在可自由点击任意版画景点或拖拽旋转体验", 3600);
  stopAutoShowcase();
}

// =========================================================================
// 一键「轻触拍照」合成藏式金边明信片
// =========================================================================
function captureTibetanPostcard() {
  const out = document.createElement("canvas");
  const ratio = mobileView.matches ? camera.aspect : state.landscape ? 16 / 9 : 9 / 16;
  const w = Math.round(720 * Math.max(1, ratio));
  const h = Math.round(720 * Math.max(1, 1 / ratio));
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d");

  // 背景底
  ctx.fillStyle = "#10221c";
  ctx.fillRect(0, 0, w, h);

  // 若开启实景摄像头，先绘制底层画面
  if (state.cameraActive && dom.cameraFeed.readyState >= 2) {
    // 与预览的 object-fit: cover 保持一致。
    const video = dom.cameraFeed;
    const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
    const vw = video.videoWidth * scale;
    const vh = video.videoHeight * scale;
    ctx.drawImage(video, (w - vw) / 2, (h - vh) / 2, vw, vh);
  }

  // 叠加实时 WebGL AR 画面
  renderer.render(scene, camera);
  ctx.drawImage(dom.canvas, 0, 0, w, h);

  // 绘制颊红偏白冰川玻璃双线画框与底部明信片铭牌
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.strokeStyle = "rgba(238, 170, 153, 0.85)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  const grad = ctx.createLinearGradient(0, h - 180, 0, h);
  grad.addColorStop(0, "rgba(255, 248, 246, 0)");
  grad.addColorStop(0.45, "rgba(253, 236, 231, 0.86)");
  grad.addColorStop(1, "rgba(248, 226, 220, 0.94)");
  ctx.fillStyle = grad;
  ctx.fillRect(24, h - 180, w - 48, 156);

  const title =
    state.mode === "map"
      ? `漫游林芝 · ${state.selectedSpot?.name || "巴宜十景"}`
      : "漫游林芝 · IP 小人服务大厅争霸";

  ctx.fillStyle = "#3E1F25";
  ctx.font = "bold 34px 'Microsoft YaHei', sans-serif";
  ctx.fillText(title, 54, h - 94, w - 108);

  ctx.fillStyle = "#7D4C52";
  ctx.font = "20px 'Microsoft YaHei', sans-serif";
  const stampNow = `${dom.hudClock.textContent} · ${state.weather.icon} ${state.weather.temp.toFixed(1)}°C ${state.weather.desc}`;
  ctx.fillText(`NYINGCHI AR · ${stampNow}`, 54, h - 54);

  const dataUrl = out.toDataURL("image/png");
  dom.snapshotPreview.src = dataUrl;
  dom.snapshotDownload.href = dataUrl;
  dom.snapshotDialog.classList.toggle("landscape-dialog", state.landscape);
  dom.snapshotModal.classList.add("open");
}

// =========================================================================
// 指针交互：拖拽旋转视角 + 滚轮缩放 + 点击地图版画精准 Raycast 锚定
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const pointers = new Map();
let downX, downY;
function pinchDistance() {
  const [a, b] = pointers.values();
  return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
}
function zoomLimit() {
  return state.mode === "tabletop" ? 26 : Math.max(14.5, overviewDistance() + 2);
}
let isDragging = false;
dom.canvas.addEventListener("lostpointercapture", e => {
  if (pointers.delete(e.pointerId)) {
    isDragging = pointers.size > 0;
    if (!isDragging) dom.scanOverlay.classList.remove("pinching");
    dragMoved = true;
    const remaining = pointers.values().next().value;
    if (remaining) {
      prevX = remaining.clientX;
      prevY = remaining.clientY;
    }
  }
});
let dragMoved = false;
let prevX = 0;
let prevY = 0;

dom.canvas.addEventListener("pointerdown", (e) => {
  if (pointers.size >= 2) return;
  if (pointers.size === 1) dom.scanOverlay.classList.add("pinching");
  pointers.set(e.pointerId, e);
  downX = e.clientX;
  downY = e.clientY;
  isDragging = true;
  dragMoved = pointers.size > 1;
  prevX = e.clientX;
  prevY = e.clientY;
  dom.canvas.setPointerCapture(e.pointerId);
});

dom.canvas.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;
  if (pointers.size === 2) {
    const before = pinchDistance();
    pointers.set(e.pointerId, e);
    stopAutoShowcase();
    state.targetOrbitDist = THREE.MathUtils.clamp(state.targetOrbitDist * before / pinchDistance(), 3.2, zoomLimit());
    return;
  }
  pointers.set(e.pointerId, e);
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  if (!dragMoved && Math.hypot(e.clientX - downX, e.clientY - downY) > 5) {
    dragMoved = true;
    stopAutoShowcase();
  }
  prevX = e.clientX;
  prevY = e.clientY;

  state.targetOrbitYaw -= dx * 0.0085;
  state.targetOrbitPitch = THREE.MathUtils.clamp(state.targetOrbitPitch + dy * 0.0065, 0.14, 1.38);
});

dom.canvas.addEventListener("pointerup", (e) => {
  if (!pointers.has(e.pointerId)) return;
  dom.canvas.releasePointerCapture(e.pointerId);

  if (!dragMoved) {
    if (state.mode === "map") {
      const rect = dom.canvas.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);

      if (state.cameraActive) {
        // 真实摄像头模式：仅在已识别锁定地图景点后，才允许轻触画面微调 3D 模型落点；未识别到地图时绝不强行生成！
        if (state.selectedSpot && activeDiorama) {
          const hitPt = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(arGroundPlane, hitPt)) {
            state.realAnchorPos.set(
              THREE.MathUtils.clamp(hitPt.x, -2.6, 2.6),
              0,
              THREE.MathUtils.clamp(hitPt.z, -2.2, 2.2)
            );
            state.realTrackOffset.set(0, 0, 0);
            activeDiorama.group.position.set(state.realAnchorPos.x, 0.04, state.realAnchorPos.z);
            dom.realCamMsg.textContent = `✓ 已微调「${state.selectedSpot.name}」实体地图落点`;
          }
        } else {
          showTransientCaption("未识别到林芝地图，请将实体版画移入透明取景框内", 2200);
        }
      } else {
        const hits = raycaster.intersectObjects(hotspotHits, false);
        if (hits.length > 0) {
          stopAutoShowcase();
          triggerScanAndFocusSpot(hits[0].object.userData.spotId);
        }
      }
    } else if (state.mode === "tabletop" && !ipHall.activeTerritoryId) {
      // 在服务大厅中直接点击 3D 五大景区地盘 → 进入该景区专属浮空小场景！
      const rect = dom.canvas.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(ipHall.portalHitMeshes, false);
      if (hits.length > 0) {
        stopAutoShowcase();
        ipHall.enterTerritory(hits[0].object.userData.territoryId);
      }
    }
  }
});

dom.canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  stopAutoShowcase();
  const maxDist = zoomLimit();
  state.targetOrbitDist = THREE.MathUtils.clamp(state.targetOrbitDist + e.deltaY * 0.008, 3.2, maxDist);
}, { passive: false });

// =========================================================================
// 事件绑定
// =========================================================================
document.querySelectorAll("[data-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    stopAutoShowcase();
    setMode(btn.dataset.mode);
  });
});

document.getElementById("btnOverviewInPhone").addEventListener("click", () => {
  stopAutoShowcase();
  resetMapOverview();
});
document.getElementById("btnCloseSpot").addEventListener("click", () => {
  stopAutoShowcase();
  resetMapOverview();
});
document.getElementById("btnOrientWebar").addEventListener("click", toggleOrientation);
document.getElementById("btnOrientMini").addEventListener("click", toggleOrientation);
document.getElementById("btnOpenDrawerWebar").addEventListener("click", () => {
  dom.inscreenDrawer.classList.toggle("hidden");
});
document.getElementById("btnOpenDrawerMini").addEventListener("click", () => {
  dom.inscreenDrawer.classList.toggle("hidden");
});
document.getElementById("btnCloseDrawer").addEventListener("click", () => {
  dom.inscreenDrawer.classList.add("hidden");
});
document.getElementById("btnFooterMapStyle").addEventListener("click", () => {
  if (state.cameraActive) resetMapOverview();
  else toggleMapStyle();
});
dom.btnRescanRealMap.addEventListener("click", () => {
  if (state.cameraActive) resetMapOverview();
});
dom.btnCamWebar.addEventListener("click", toggleRealCamera);
dom.btnMpCam.addEventListener("click", toggleRealCamera);
dom.btnDetectCameras.addEventListener("click", () => detectAvailableCameras(true));
dom.btnEnrollPhysical.addEventListener("click", async () => {
  if (!state.cameraActive) {
    showTransientCaption("请先开启「📷 实景」摄像头并对准实物版画，再点击录入样本", 3000);
    return;
  }
  const targetSpot = state.selectedSpot || state.lastVisionSpot || SPOTS[3];
  const res = await visionTracker.enrollCurrentVideoSample(dom.cameraFeed, targetSpot, dom.scanBox);
  updateVisionRegistryBadge();
  if (res && res.ok) {
    showTransientCaption(`📌 已将当前实景画面录入「${targetSpot.name}」后台样本库，识别稳定度已增强！`, 3400);
  }
});
dom.btnUploadRecognize.addEventListener("click", () => {
  dom.imageRecognizeInput.value = "";
  dom.imageRecognizeInput.click();
});
dom.imageRecognizeInput.addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) {
    dom.inscreenDrawer.classList.add("hidden");
    handleStaticImageRecognition(f);
  }
});
dom.cameraSelect.addEventListener("change", async () => {
  state.selectedCameraId = dom.cameraSelect.value;
  if (state.cameraActive && state.selectedCameraId) {
    try {
      await startCameraWithDevice(state.selectedCameraId);
    } catch (err) {
      dom.cameraDetectStatus.textContent = `切换摄像头失败：${err.message || err}`;
    }
  }
});
document.getElementById("btnFooterAuto").addEventListener("click", runAutoShowcase);
document.getElementById("btnMpAuto").addEventListener("click", runAutoShowcase);
document.getElementById("btnMpHome").addEventListener("click", () => {
  stopAutoShowcase();
  setMode("map");
});
document.getElementById("btnMpBlossom").addEventListener("click", () => {
  ipHall.triggerPlayerAttack();
  showTransientCaption("❀ 祈福出招 · 扎西德勒！", 2000);
});
document.getElementById("btnShutter").addEventListener("click", captureTibetanPostcard);
document.getElementById("btnCloseSnapshot").addEventListener("click", () => {
  dom.snapshotModal.classList.remove("open");
});

// 实时气象与影像模块事件绑定
dom.btnHudOpenMedia.addEventListener("click", () => {
  if (state.mediaOpen) closeArMediaOverlay();
  else openArMediaOverlay("video");
});
dom.hudSpotPhoto.addEventListener("click", () => openArMediaOverlay("gallery"));
document.getElementById("btnCloseMediaOverlay").addEventListener("click", closeArMediaOverlay);
dom.tabMediaVideo.addEventListener("click", () => setArMediaSource("video"));
dom.tabMediaPhoto.addEventListener("click", () => setArMediaSource("gallery"));
dom.btnArGalleryNext.addEventListener("click", () => {
  state.galleryIdx = (state.galleryIdx + 1) % SPOTS.length;
  const nextSpot = SPOTS[state.galleryIdx];
  if (state.mediaSource === "video") {
    loadVideoForSpot(nextSpot, true);
  } else {
    syncGalleryView(state.galleryIdx);
  }
});
dom.btnArVidPlay.addEventListener("click", () => {
  if (state.mediaSource !== "video") {
    setArMediaSource("video");
    return;
  }
  if (dom.arPipVideo.paused) {
    dom.arPipVideo.play().catch(() => {});
    dom.btnArVidPlay.textContent = "⏸ 暂停";
  } else {
    dom.arPipVideo.pause();
    dom.btnArVidPlay.textContent = "▶ 播放";
  }
});
dom.btnArVidMute.addEventListener("click", () => {
  dom.arPipVideo.muted = !dom.arPipVideo.muted;
  dom.btnArVidMute.textContent = dom.arPipVideo.muted ? "🔇 静音" : "🔊 有声";
});

document.getElementById("btnRefreshWeather").addEventListener("click", () => {
  fetchLiveWeatherForSpot(state.selectedSpot);
});
document.querySelectorAll("[data-wx-fx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.weatherFxMode = btn.dataset.wxFx;
    document.querySelectorAll("[data-wx-fx]").forEach((b) => b.classList.toggle("active", b === btn));
    applyWeatherAtmosphere();
  });
});

// IP 服务大厅：角色选择进入、攻击按钮、虚拟方向键、重开 2:00、结算弹窗按钮
if (dom.btnEnterIpHall) {
  dom.btnEnterIpHall.addEventListener("click", () => enterIpHallWithSelectedRole());
}
if (dom.btnOpenIpSelect) {
  dom.btnOpenIpSelect.addEventListener("click", () => openIpSelectLobby(ipHall.playerIpId));
}
// 多指触屏时浏览器可能省略 click，直接处理按下，保留键盘和辅助技术的激活。
dom.attackButton.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  dom.attackButton.setPointerCapture(event.pointerId);
  dom.attackButton.classList.add("pressed");
  ipHall.triggerPlayerAttack();
});
dom.attackButton.addEventListener("lostpointercapture", () => {
  dom.attackButton.classList.remove("pressed");
});
dom.attackButton.addEventListener("click", (event) => {
  if (event.detail === 0) ipHall.triggerPlayerAttack();
});
document.getElementById("btnIpMiniRestart").addEventListener("click", () => {
  dom.matchResultModal.classList.remove("open");
  ipHall.startMatch(ipHall.playerIpId);
});
document.getElementById("btnPlayAgain").addEventListener("click", () => {
  dom.matchResultModal.classList.remove("open");
  ipHall.startMatch(ipHall.playerIpId);
});
document.getElementById("btnCloseResult").addEventListener("click", () => {
  dom.matchResultModal.classList.remove("open");
});
document.getElementById("btnDpadCenter").addEventListener("click", () => {
  const p = ipHall.getPlayerAgent();
  if (p) {
    const pp = ipHall.getActivePos(p);
    state.targetFocusPos.set(pp.x, 0.55, pp.z);
  }
});

// 虚拟方向键按下/松开绑定（支持鼠标长按与手机触控）
const dpadMap = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
document.querySelectorAll(".dpad-btn[data-dir]").forEach((btn) => {
  const [vx, vz] = dpadMap[btn.dataset.dir];
  const start = (e) => {
    e.preventDefault();
    btn.classList.add("pressed");
    ipHall.setVirtualMove(vx, vz);
  };
  const stop = () => {
    btn.classList.remove("pressed");
    ipHall.setVirtualMove(0, 0);
  };
  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointerleave", stop);
  btn.addEventListener("pointercancel", stop);
});

// =========================================================================
// 渲染主循环（60fps + 逼真手持微颤视差 + 弹性弹出动画）
// =========================================================================
// 计算识别框外 4 片无缝渐变覆盖层位置（框外渐变覆盖、框内绝对零遮挡100%透明；识别成功后随 scanOverlay 自动消失）
function syncScanBoxCutout() {
  if (!dom.scanVeilTop || !dom.scanBox || !dom.scanOverlay) return;
  const ov = dom.scanOverlay.getBoundingClientRect();
  const bx = dom.scanBox.getBoundingClientRect();
  if (ov.width <= 0 || ov.height <= 0 || bx.width <= 0 || bx.height <= 0) return;

  const W = Math.round(ov.width);
  const H = Math.round(ov.height);
  const l = Math.max(0, Math.round(bx.left - ov.left));
  const t = Math.max(0, Math.round(bx.top - ov.top));
  const r = Math.min(W, Math.round(bx.right - ov.left));
  const b = Math.min(H, Math.round(bx.bottom - ov.top));
  const bw = Math.max(0, r - l);
  const bh = Math.max(0, b - t);
  const bgSize = `${W}px ${H}px`;

  const setPane = (el, x, y, w, h) => {
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.backgroundSize = bgSize;
    el.style.backgroundPosition = `${-x}px ${-y}px`;
  };

  setPane(dom.scanVeilTop, 0, 0, W, t);
  setPane(dom.scanVeilBottom, 0, b, W, Math.max(0, H - b));
  setPane(dom.scanVeilLeft, 0, t, l, bh);
  setPane(dom.scanVeilRight, r, t, Math.max(0, W - r), bh);
}

function handleResize() {
  const w = dom.phoneScreen.clientWidth || 380;
  const h = dom.phoneScreen.clientHeight || 760;
  if (dom.canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      dom.canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
  }
  const oldAspect = camera.aspect;
  camera.aspect = w / h;
  if (mobileView.matches && state.mode === "map" && !state.cameraActive && oldAspect !== camera.aspect) {
    if (!state.selectedSpot) state.targetOrbitDist = overviewDistance();
    else if (!state.landscape) state.targetOrbitDist = portraitSpotDistance();
  }
  applyCameraFrustumOffset();
  camera.updateProjectionMatrix();
  syncScanBoxCutout();
}
window.addEventListener("resize", handleResize);
if (typeof ResizeObserver !== "undefined" && dom.phoneScreen) {
  new ResizeObserver(() => {
    handleResize();
  }).observe(dom.phoneScreen);
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // 镜头自动缓慢跟随或环绕
  if (state.mode === "tabletop") {
    if (state.ipSelectOpen) {
      state.targetOrbitYaw += dt * 0.14;
    } else {
      const p = ipHall.getPlayerAgent();
      if (p) {
        const pp = ipHall.getActivePos(p);
        // 柔和跟随玩家操控的 IP 小人，同时保留宽阔视野看到周围景区与对手
        const followWeight = ipHall.activeTerritoryId ? 0.38 : 0.48;
        state.targetFocusPos.set(pp.x * followWeight, 0.55, pp.z * followWeight);
      }
    }
  } else if (state.mode === "map" && state.selectedSpot && !isDragging) {
    state.targetOrbitYaw += dt * 0.18;
  }

  // 平滑插值轨道视角
  const damp = 1 - Math.exp(-dt * 6.5);
  state.orbitYaw += (state.targetOrbitYaw - state.orbitYaw) * damp;
  state.orbitPitch += (state.targetOrbitPitch - state.orbitPitch) * damp;
  state.orbitDist += (state.targetOrbitDist - state.orbitDist) * damp;
  state.focusPos.lerp(state.targetFocusPos, damp);

  // 轻微真实手持 AR 呼吸微颤
  const swayX = Math.sin(elapsed * 0.9) * 0.035;
  const swayY = Math.cos(elapsed * 1.15) * 0.025;

  const rHoriz = state.orbitDist * Math.cos(state.orbitPitch);
  camera.position.set(
    state.focusPos.x + Math.sin(state.orbitYaw) * rHoriz + swayX,
    state.focusPos.y + Math.sin(state.orbitPitch) * state.orbitDist + swayY,
    state.focusPos.z + Math.cos(state.orbitYaw) * rHoriz
  );
  camera.lookAt(state.focusPos);

  // 地图脉冲热点动画与 3D 浮空岛动画
  if (state.mode === "map") {
    if (!state.cameraActive) {
      hotspotRings.forEach((ring) => {
        const wave = Math.sin(elapsed * 3.0 + ring.userData.phase);
        const pulse = 0.85 + wave * 0.22;
        ring.scale.setScalar(pulse);
        ring.material.opacity = 0.55 + wave * 0.32;
      });
    }

    if (activeDiorama) {
      dioramaPopT = Math.min(1, dioramaPopT + dt * 2.1);
      // 弹性过冲弹簧曲线
      const s =
        dioramaPopT < 1
          ? 1 + Math.pow(2, -9 * dioramaPopT) * Math.sin((dioramaPopT * 10 - 0.75) * ((2 * Math.PI) / 3))
          : 1;
      activeDiorama.group.scale.setScalar(Math.max(0.01, s * 0.88));
      // 真实摄像头模式下，将微幅光流位移柔和叠加到实景锚点
      if (state.cameraActive) {
        activeDiorama.group.position.x += (state.realAnchorPos.x + state.realTrackOffset.x - activeDiorama.group.position.x) * damp;
        activeDiorama.group.position.z += (state.realAnchorPos.z + state.realTrackOffset.z - activeDiorama.group.position.z) * damp;
      }
      activeDiorama.update(elapsed, dt);
    }
  } else if (state.mode === "tabletop") {
    ipHall.update(elapsed, dt, camera);
  }

  // 3D AR 实时气象粒子动画（高原飞雪 / 云雾漂移）
  if (weatherParticlesGroup.visible) {
    weatherParticlesGroup.position.set(state.focusPos.x, 0, state.focusPos.z);
    const isMist = (state.weatherFxMode === "live" ? state.weather.fxType : state.weatherFxMode) === "mist";
    wxFlakes.forEach((f) => {
      const p = (elapsed * f.userData.speed * (isMist ? 0.25 : 0.55) + f.userData.offset) % 1;
      f.position.set(
        f.userData.x + Math.sin(elapsed * 1.1 + f.userData.phase) * (isMist ? 0.65 : 0.28),
        4.6 - p * 4.5,
        f.userData.z + Math.cos(elapsed * 0.9 + f.userData.phase) * 0.25
      );
      f.rotation.set(elapsed * 1.4, elapsed * 1.1, 0);
    });
  }

  renderer.render(scene, camera);
}

// 启动初始化（保持扫描待锚定状态，框内无锚定位时不显示左上角实况条）
initSidebarLists();
mobileView.addEventListener("change", syncDeviceOrientation);
portraitView.addEventListener("change", () => {
  if (mobileView.matches) syncDeviceOrientation();
});
syncDeviceOrientation();
setMode("map");
if (mobileView.matches) {
  state.orbitDist = state.targetOrbitDist;
  state.orbitPitch = state.targetOrbitPitch;
}
updateLiveClock();
setInterval(updateLiveClock, 1000);
fetchLiveWeatherForSpot(null);
detectAvailableCameras(false);
animate();
