import { territoryModel as buildTerritoryLandmark } from "./landscapes.js";
import * as THREE from "three";
import { makeTibetanLabelSprite } from "./dioramas.js";

// =========================================================================
// 1. 五大林芝可操控 IP 小人配置（严格对应用户上传的 5 张参考图与攻击设定）
// =========================================================================
export const IP_ROSTER = [
  {
    id: "monkey",
    name: "桃毛毛",
    short: "桃毛毛",
    avatar: "./assets/ip/monkey.jpg",
    skillName: "扔青稞酒",
    skillDesc: "抛掷藏地青稞酒坛，砸裂溅射金色酒花",
    color: "#D9535F",
    hex: 0xd9535f,
    speed: 4.5,
    cooldown: 0.78,
    damage: 28,
    range: 6.4
  },
  {
    id: "yak",
    name: "牦憨憨",
    short: "牦憨憨",
    avatar: "./assets/ip/yak.jpg",
    skillName: "蛮牛顶人",
    skillDesc: "低头弯角猛冲顶撞，击飞前方对手",
    color: "#3A6496",
    hex: 0x3a6496,
    speed: 4.0,
    cooldown: 0.92,
    damage: 34,
    range: 3.1
  },
  {
    id: "leopard",
    name: "云团团",
    short: "云团团",
    avatar: "./assets/ip/leopard.jpg",
    skillName: "桃花酥砸人",
    skillDesc: "旋身抛掷五瓣桃花酥，爆出香甜碎屑冲击",
    color: "#C86B8F",
    hex: 0xc86b8f,
    speed: 4.6,
    cooldown: 0.74,
    damage: 27,
    range: 6.2
  },
  {
    id: "muskdeer",
    name: "桃货郎",
    short: "桃货郎",
    avatar: "./assets/ip/muskdeer.jpg",
    skillName: "草药包砸人",
    skillDesc: "展开藏袍投掷藏药香囊，爆出翠绿草药雾",
    color: "#3F8E65",
    hex: 0x3f8e65,
    speed: 4.35,
    cooldown: 0.82,
    damage: 29,
    range: 6.0
  },
  {
    id: "deer",
    name: "桃羚羚",
    short: "桃羚羚",
    avatar: "./assets/ip/deer.jpg",
    skillName: "扔桃花瓣",
    skillDesc: "轻盈旋跃散射三连粉色桃花瓣疾风斩",
    color: "#E88CA5",
    hex: 0xe88ca5,
    speed: 4.75,
    cooldown: 0.65,
    damage: 16, // 三发扇形，贴脸可命中多片
    range: 6.6
  }
];

// =========================================================================
// 2. 五大景区地盘（每个景区在服务大厅中有独立建筑地盘，点击进入专属浮空小场景）
// =========================================================================
export const TERRITORIES = [
  {
    id: "niyangge",
    name: "尼洋阁地盘",
    short: "尼洋阁",
    subtitle: "三层藏阁 · 文博浮空岛",
    color: "#B23A2E",
    hex: 0xb23a2e,
    pos: { x: -5.65, z: -1.55 },
    radius: 2.12
  },
  {
    id: "gala",
    name: "嘎拉桃花村",
    short: "桃花村",
    subtitle: "百年野桃 · 粉雪浮空岛",
    color: "#E06D8F",
    hex: 0xe06d8f,
    pos: { x: -4.25, z: 3.85 },
    radius: 2.12
  },
  {
    id: "namcha",
    name: "南迦巴瓦峰",
    short: "南迦巴瓦",
    subtitle: "7782m 日照金山浮空岛",
    color: "#C47D2B",
    hex: 0xc47d2b,
    pos: { x: 5.65, z: -1.55 },
    radius: 2.18
  },
  {
    id: "cypress",
    name: "世界柏树王",
    short: "柏树王",
    subtitle: "千年巨柏 · 经幡浮空岛",
    color: "#2E7D5E",
    hex: 0x2e7d5e,
    pos: { x: 0.0, z: -4.95 },
    radius: 2.02
  },
  {
    id: "yani",
    name: "雅尼湿地湾",
    short: "雅尼湿地",
    subtitle: "两江汇流 · 碧水浮空岛",
    color: "#22859A",
    hex: 0x22859a,
    pos: { x: 4.25, z: 3.85 },
    radius: 2.12
  }
];

const PAL = {
  gold: 0xdfbe76,
  goldBright: 0xf7df9c,
  goldDeep: 0x9b7128,
  cinnabar: 0xb23a2e,
  turquoise: 0x2a8f9a,
  turquoiseBright: 0x4ce0db,
  forest: 0x1e4a38,
  pine: 0x2d6247,
  meadow: 0x5c8b48,
  meadowLight: 0x73a256,
  paper: 0xf5efe2,
  stone: 0xd9cfb8,
  snow: 0xf9f7f2,
  rockDark: 0x4a3d2f,
  peach: 0xf08ea8,
  peachLight: 0xffc6d6,
  trunk: 0x624026
};

const PRAYER_COLORS = [0x246eb9, 0xf6f3ea, 0xc93b2b, 0x2d8a4e, 0xe8b931];

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: opts.flatShading ?? true,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

// 绘制中央藏式服务大厅广场「八吉祥金纹」石板地砖贴图
function createTibetanPlazaTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#d9cfb8";
  ctx.fillRect(0, 0, 512, 512);

  // 同心圆藏式砖环
  const rings = [
    [244, "#9e7429", 6],
    [226, "#b23a2e", 14],
    [206, "#dfbe76", 4],
    [156, "#2a7c86", 10],
    [138, "#dfbe76", 3],
    [76, "#b23a2e", 8]
  ];
  rings.forEach(([r, col, lw]) => {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.stroke();
  });

  // 放射状石缝与金莲瓣
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    ctx.strokeStyle = "rgba(110, 88, 52, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 0);
    ctx.lineTo(240, 0);
    ctx.stroke();

    // 莲瓣点缀
    ctx.fillStyle = i % 2 === 0 ? "#dfbe76" : "#c65042";
    ctx.beginPath();
    ctx.moveTo(116, 0);
    ctx.lineTo(132, -8);
    ctx.lineTo(148, 0);
    ctx.lineTo(132, 8);
    ctx.closePath();
    ctx.fill();
  }
  // 中心吉祥结菱形图案
  ctx.strokeStyle = "#f4d898";
  ctx.lineWidth = 5;
  ctx.strokeRect(-32, -32, 64, 64);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-32, -32, 64, 64);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// 3. 通用精美场景构件（树、桃树、灯笼、经幡、藏式拱桥、牌坊门楼、五大景区地标）
// =========================================================================
function makePine(scale = 1, tint = PAL.pine) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.32, 6), flatMat(PAL.trunk));
  trunk.position.y = 0.16;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 6), flatMat(tint));
  c1.position.y = 0.48;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.42, 6), flatMat(tint + 0x0c180c));
  c2.position.y = 0.76;
  const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 6), flatMat(tint + 0x162214));
  c3.position.y = 0.98;
  g.add(trunk, c1, c2, c3);
  g.scale.setScalar(scale);
  return g;
}

function makePeachTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.085, 0.38, 6), flatMat(PAL.trunk));
  trunk.position.y = 0.19;
  g.add(trunk);
  const m1 = flatMat(PAL.peach, { emissive: 0x3b1220, emissiveIntensity: 0.18 });
  const m2 = flatMat(PAL.peachLight, { emissive: 0x411726, emissiveIntensity: 0.14 });
  [
    [0, 0.54, 0, 0.28, m1],
    [0.19, 0.48, 0.1, 0.21, m2],
    [-0.18, 0.50, -0.08, 0.22, m2],
    [0.05, 0.68, -0.06, 0.19, m1]
  ].forEach(([x, y, z, r, m]) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), m);
    s.position.set(x, y, z);
    g.add(s);
  });
  g.scale.setScalar(scale);
  return g;
}

function makeTibetanLantern(x, z, y = 0) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.95, 6), flatMat(PAL.cinnabar));
  post.position.y = 0.48;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.13, 4), flatMat(PAL.goldBright, { metalness: 0.45 }));
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 1.04;
  const bulb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    flatMat(0xffe39a, { emissive: 0xffb338, emissiveIntensity: 0.9 })
  );
  bulb.position.y = 0.91;
  g.add(post, bulb, cap);
  g.position.set(x, y, z);
  return g;
}

function makePrayerFlags(p1, p2, count = 12) {
  const g = new THREE.Group();
  const flags = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const p = new THREE.Vector3().lerpVectors(p1, p2, t);
    p.y -= Math.sin(t * Math.PI) * 0.22;
    const fl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.17),
      flatMat(PRAYER_COLORS[i % PRAYER_COLORS.length], { side: THREE.DoubleSide })
    );
    fl.position.copy(p);
    fl.lookAt(p2.x, p.y, p2.z);
    fl.rotateY(Math.PI / 2);
    fl.userData = { phase: i * 0.55 };
    g.add(fl);
    flags.push(fl);
  }
  return { group: g, flags };
}

function makeCloud(scale = 1) {
  const g = new THREE.Group();
  const mat = flatMat(0xfaf7ef, { roughness: 0.85, emissive: 0x262118, emissiveIntensity: 0.1 });
  [
    [0, 0, 0, 0.26],
    [-0.22, -0.04, 0.04, 0.19],
    [0.22, -0.03, -0.02, 0.21],
    [0.06, 0.11, 0.03, 0.17]
  ].forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    m.position.set(x, y, z);
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

function makeBridge(len = 1.6, accentHex = PAL.gold) {
  const g = new THREE.Group();
  const safeLen = Math.max(0.75, len);
  const deckW = 0.72;

  // 桥下双石墩支撑
  [-safeLen * 0.28, safeLen * 0.28].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 8), flatMat(PAL.stone));
    pier.position.set(px, -0.02, 0);
    g.add(pier);
  });

  // 逐块微拱木板桥面（交错温润原木色调）
  const plankCount = Math.max(5, Math.round(safeLen / 0.18));
  const step = safeLen / plankCount;
  const woodMatA = flatMat(0xb67e3b, { roughness: 0.82 });
  const woodMatB = flatMat(0x9f6b2f, { roughness: 0.84 });
  for (let i = 0; i < plankCount; i++) {
    const t = (i + 0.5) / plankCount;
    const x = (t - 0.5) * safeLen;
    const archY = Math.sin(t * Math.PI) * 0.085;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(step * 0.88, 0.09, deckW), i % 2 === 0 ? woodMatA : woodMatB);
    plank.position.set(x, 0.06 + archY, 0);
    g.add(plank);
  }

  // 两端藏式迎宾门槛石（与目标景区主题色精准呼应）
  [-safeLen * 0.5 + 0.04, safeLen * 0.5 - 0.04].forEach((ex) => {
    const thresh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.09, deckW + 0.14),
      flatMat(accentHex, { emissive: accentHex, emissiveIntensity: 0.22 })
    );
    thresh.position.set(ex, 0.055, 0);
    g.add(thresh);
  });

  // 两侧朱红雕花栏杆 + 竖柱 + 四角鎏金莲花望柱头
  const postCount = Math.max(3, Math.round(safeLen / 0.42) + 1);
  [-deckW * 0.47, deckW * 0.47].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(safeLen, 0.075, 0.065), flatMat(PAL.cinnabar));
    rail.position.set(0, 0.28, rz);
    const subRail = new THREE.Mesh(new THREE.BoxGeometry(safeLen, 0.045, 0.045), flatMat(PAL.goldDeep));
    subRail.position.set(0, 0.18, rz);
    g.add(rail, subRail);

    for (let j = 0; j < postCount; j++) {
      const t = postCount === 1 ? 0.5 : j / (postCount - 1);
      const px = (t - 0.5) * (safeLen - 0.08);
      const isEnd = j === 0 || j === postCount - 1;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(isEnd ? 0.09 : 0.06, isEnd ? 0.34 : 0.25, isEnd ? 0.09 : 0.06),
        flatMat(PAL.cinnabar)
      );
      post.position.set(px, isEnd ? 0.2 : 0.17, rz);
      g.add(post);
      if (isEnd) {
        const finial = new THREE.Mesh(
          new THREE.SphereGeometry(0.062, 8, 8),
          flatMat(PAL.goldBright, { metalness: 0.55, emissive: 0x6b4a12, emissiveIntensity: 0.35 })
        );
        finial.position.set(px, 0.39, rz);
        g.add(finial);
      }
    }
  });
  return g;
}

// 藏式微缩白塔（玛尼佛塔）
function makeTibetanChorten(scale = 1) {
  const g = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.68), flatMat(PAL.paper));
  b1.position.y = 0.09;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.52), flatMat(PAL.paper));
  b2.position.y = 0.26;
  const redBand = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.055, 0.54), flatMat(PAL.cinnabar));
  redBand.position.y = 0.34;
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.34, 12), flatMat(PAL.snow));
  dome.position.y = 0.53;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), flatMat(PAL.cinnabar));
  neck.position.y = 0.74;
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.38, 10),
    flatMat(PAL.goldBright, { metalness: 0.6, emissive: 0x6e4e14, emissiveIntensity: 0.35 })
  );
  spire.position.y = 0.99;
  g.add(b1, b2, redBand, dome, neck, spire);
  g.scale.setScalar(scale);
  return g;
}

// 藏式祈福玛尼石堆 + 经幡小旗
function makeManiPile(scale = 1) {
  const g = new THREE.Group();
  const stones = [
    [0, 0.08, 0, 0.22, 0x9c9282],
    [-0.14, 0.07, 0.1, 0.16, 0xb8ae9c],
    [0.15, 0.07, -0.06, 0.15, 0x877d6e],
    [0.02, 0.22, 0.02, 0.14, 0xd4cab8],
    [0.0, 0.33, 0.01, 0.09, 0xede5d6]
  ];
  stones.forEach(([x, y, z, r, col]) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), flatMat(col, { roughness: 0.92 }));
    s.scale.set(1.2, 0.65, 1.05);
    s.position.set(x, y, z);
    g.add(s);
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.65, 5), flatMat(PAL.trunk));
  pole.position.set(0.04, 0.34, 0);
  g.add(pole);
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.09),
      flatMat(PRAYER_COLORS[i], { side: THREE.DoubleSide })
    );
    f.position.set(0.12, 0.58 - i * 0.11, 0);
    g.add(f);
  }
  g.scale.setScalar(scale);
  return g;
}

// 高原格桑花 / 杜鹃灌木花丛
function makeFlowerCluster(scale = 1) {
  const g = new THREE.Group();
  const bushMat = flatMat(0x3a7a4f);
  [
    [0, 0.1, 0, 0.24],
    [-0.18, 0.08, 0.1, 0.17],
    [0.17, 0.08, -0.09, 0.18]
  ].forEach(([x, y, z, r]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), bushMat);
    b.scale.set(1.15, 0.72, 1.1);
    b.position.set(x, y, z);
    g.add(b);
  });
  const flowerCols = [PAL.peach, PAL.peachLight, 0xf6d86b, 0xff8fab];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 6, 6),
      flatMat(flowerCols[i % flowerCols.length], { emissive: 0x33121b, emissiveIntensity: 0.25 })
    );
    fl.position.set(Math.cos(a) * 0.18, 0.2 + (i % 2) * 0.05, Math.sin(a) * 0.16);
    g.add(fl);
  }
  g.scale.setScalar(scale);
  return g;
}

// 南岸亲水观景藏式凉亭
function makeTibetanPavilion(scale = 1) {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.14, 8), flatMat(PAL.stone));
  deck.position.y = 0.07;
  g.add(deck);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.72, 6), flatMat(PAL.cinnabar));
    col.position.set(Math.cos(a) * 0.52, 0.48, Math.sin(a) * 0.52);
    g.add(col);
  }
  const eaves = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.14, 6), flatMat(PAL.cinnabar));
  eaves.position.y = 0.88;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.86, 0.42, 6),
    flatMat(PAL.goldBright, { metalness: 0.48, emissive: 0x5c3e0d, emissiveIntensity: 0.25 })
  );
  roof.position.y = 1.14;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), flatMat(PAL.goldBright, { metalness: 0.65 }));
  top.position.y = 1.38;
  g.add(eaves, roof, top);
  g.scale.setScalar(scale);
  return g;
}

// 碧玉内河荷叶莲花 + 小木舟
function makeLotusPad(withBloom = true) {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.02, 10),
    flatMat(0x2f8a5b)
  );
  g.add(pad);
  if (withBloom) {
    const bloom = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.11, 6),
      flatMat(0xffa8c2, { emissive: 0x59182c, emissiveIntensity: 0.3 })
    );
    bloom.rotation.x = Math.PI;
    bloom.position.y = 0.07;
    g.add(bloom);
  }
  return g;
}

function makeCoracleBoat() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.12, 10), flatMat(0x7c4a24));
  hull.scale.set(1.55, 1, 0.9);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 6, 12), flatMat(PAL.cinnabar));
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.55, 0.9, 1);
  rim.position.y = 0.05;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.32), flatMat(PAL.gold));
  seat.position.y = 0.04;
  g.add(hull, rim, seat);
  return g;
}

// 藏式旋转鎏金转经筒长廊（每个金筒实时旋转）
function makePrayerWheelGallery(wheelCount = 5) {
  const g = new THREE.Group();
  const wheels = [];
  const totalW = wheelCount * 0.24 + 0.26;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.1, 0.34), flatMat(PAL.paper));
  plinth.position.y = 0.05;
  g.add(plinth);

  [-totalW * 0.44, totalW * 0.44].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.68, 6), flatMat(PAL.cinnabar));
    col.position.set(px, 0.42, 0);
    g.add(col);
  });

  // 藏式朱红额枋与金瓦小檐
  const beam = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.08, 0.09, 0.28), flatMat(PAL.cinnabar));
  beam.position.y = 0.74;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.18, 0.08, 0.42), flatMat(PAL.goldBright, { metalness: 0.45 }));
  roof.position.y = 0.82;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.04, 0.06, 0.12), flatMat(PAL.gold, { metalness: 0.55 }));
  ridge.position.y = 0.88;
  g.add(beam, roof, ridge);

  for (let i = 0; i < wheelCount; i++) {
    const wx = (i - (wheelCount - 1) * 0.5) * 0.24;
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 0.4, 0);
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.26, 10),
      flatMat(PAL.goldBright, { metalness: 0.62, emissive: 0x6b4b12, emissiveIntensity: 0.35 })
    );
    const bandMid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.055, 10), flatMat(PAL.cinnabar));
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.045, 10), flatMat(PAL.goldDeep));
    capTop.position.y = 0.15;
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.045, 10), flatMat(PAL.goldDeep));
    capBot.position.y = -0.15;
    // 凸起经文竖棱（旋转时清晰可见金光流转）
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.2, 0.025), flatMat(PAL.cinnabar));
    wGroup.add(drum, bandMid, capTop, capBot, rib);
    g.add(wGroup);
    wheels.push(wGroup);
  }
  return { group: g, wheels };
}

// 藏式煨桑香炉（白石朱腰金莲炉 + 袅袅上升的松柏白烟）
function makeTibetanSangBurner() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), flatMat(PAL.stone));
  base.position.y = 0.07;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.44, 8), flatMat(PAL.paper));
  body.position.y = 0.36;
  const redWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.08, 8), flatMat(PAL.cinnabar));
  redWaist.position.y = 0.44;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.036, 6, 12),
    flatMat(PAL.goldBright, { metalness: 0.55 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.58;
  const ember = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.05, 8),
    flatMat(0xff7433, { emissive: 0xe64a19, emissiveIntensity: 0.85 })
  );
  ember.position.y = 0.56;
  g.add(base, body, redWaist, rim, ember);

  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.085, 0),
      new THREE.MeshBasicMaterial({ color: 0xfffaf6, transparent: true, opacity: 0.55 })
    );
    puff.userData = { offset: i / 6, phase: i * 1.1 };
    g.add(puff);
    puffs.push(puff);
  }
  return { group: g, puffs };
}

// 藏式五彩胜利幢 / 经幢（蓝白红绿黄五色丝幔 + 金莲宝顶）
function makeTibetanVictoryBanner(scale = 1) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 8), flatMat(PAL.paper));
  base.position.y = 0.07;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 1.55, 6), flatMat(PAL.cinnabar));
  pole.position.y = 0.85;
  g.add(base, pole);

  PRAYER_COLORS.forEach((col, i) => {
    const r = 0.15 - i * 0.012;
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 0.17, 10), flatMat(col));
    tier.position.y = 1.48 - i * 0.155;
    g.add(tier);
  });
  const topGold = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.24, 8),
    flatMat(PAL.goldBright, { metalness: 0.65, emissive: 0x6b4c14, emissiveIntensity: 0.4 })
  );
  topGold.position.y = 1.68;
  g.add(topGold);
  g.scale.setScalar(scale);
  return g;
}

// 林芝工布藏式碉房民居（收分白墙 + 边玛红额带 + 梯形黑框藏窗 + 屋顶五彩经幡）
function makeGongbuTibetanHouse(scale = 1) {
  const g = new THREE.Group();
  // 收分梯形白石墙体
  const walls = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.72, 4), flatMat(PAL.paper));
  walls.rotation.y = Math.PI / 4;
  walls.scale.set(1.22, 1, 0.96);
  walls.position.y = 0.36;
  // 顶部朱红边玛草女儿墙带
  const bianma = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 0.76), flatMat(PAL.cinnabar));
  bianma.position.y = 0.73;
  // 屋顶金边压顶
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.05, 0.82), flatMat(PAL.gold));
  roofTrim.position.y = 0.81;
  g.add(walls, bianma, roofTrim);

  // 正面三扇经典梯形黑框藏式木窗（白框+深木心+红窗楣）
  [-0.26, 0, 0.26].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 0.04), flatMat(0x231a15));
    frame.position.set(wx, 0.46, 0.39);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.04, 0.055), flatMat(PAL.cinnabar));
    lintel.position.set(wx, 0.57, 0.395);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.12, 0.045),
      flatMat(0xf5d487, { emissive: 0xd9922b, emissiveIntensity: 0.45 })
    );
    glass.position.set(wx, 0.45, 0.395);
    g.add(frame, lintel, glass);
  });

  // 藏式朱红木门
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.045), flatMat(PAL.cinnabar));
  door.position.set(0, 0.14, 0.41);
  g.add(door);

  // 屋顶四角小金幡杆
  [[-0.44, -0.34], [0.44, -0.34], [-0.44, 0.34], [0.44, 0.34]].forEach(([cx, cz], i) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.34, 5), flatMat(PAL.goldBright));
    p.position.set(cx, 0.98, cz);
    const fl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.09),
      flatMat(PRAYER_COLORS[i % PRAYER_COLORS.length], { side: THREE.DoubleSide })
    );
    fl.position.set(cx + 0.07, 1.07, cz);
    g.add(p, fl);
  });
  g.scale.setScalar(scale);
  return g;
}

// 藏式三间牌坊门楼（对称三檐金瓦 + 五彩藏式香布垂帘 + 鎏金法轮双鹿宝顶）
function makeServiceHallGate() {
  const g = new THREE.Group();
  [-1.32, -0.68, 0.68, 1.32].forEach((px, i) => {
    const isInner = i === 1 || i === 2;
    const h = isInner ? 1.82 : 1.38;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, h, 8), flatMat(PAL.cinnabar));
    col.position.set(px, h / 2, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.26), flatMat(PAL.paper));
    base.position.set(px, 0.08, 0);
    // 柱头藏式金环斗拱装饰
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.24), flatMat(PAL.gold));
    collar.position.set(px, h - 0.08, 0);
    g.add(col, base, collar);
  });

  // 中间主额枋与五彩藏式香布檐帘
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.2, 0.26), flatMat(PAL.goldDeep));
  beam.position.set(0, 1.36, 0);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 0.32), flatMat(PAL.cinnabar));
  topBeam.position.set(0, 1.8, 0);

  // 檐下五彩藏式香布条纹饰片
  PRAYER_COLORS.forEach((col, i) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.04), flatMat(col));
    strip.position.set((i - 2) * 0.27, 1.63, 0.16);
    g.add(strip);
  });

  // 对称庑殿顶金瓦屋顶（先旋转几何体再缩放，彻底消除斜切畸变！）
  const roofGeo = new THREE.ConeGeometry(1.18, 0.42, 4);
  roofGeo.rotateY(Math.PI / 4);
  const mainRoof = new THREE.Mesh(
    roofGeo,
    flatMat(PAL.goldBright, { metalness: 0.48, emissive: 0x5c3e0d, emissiveIntensity: 0.22 })
  );
  mainRoof.scale.set(1.38, 1, 0.56);
  mainRoof.position.set(0, 2.13, 0);

  // 两侧对称小金檐
  [-1.02, 1.02].forEach((sx) => {
    const sideGeo = new THREE.ConeGeometry(0.46, 0.26, 4);
    sideGeo.rotateY(Math.PI / 4);
    const sideRoof = new THREE.Mesh(sideGeo, flatMat(PAL.gold, { metalness: 0.42 }));
    sideRoof.scale.set(1.15, 1, 0.65);
    sideRoof.position.set(sx, 1.58, 0);
    g.add(sideRoof);
  });

  // 屋脊核心：鎏金八辐法轮 + 两侧祥瑞金饰
  const dharmaWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.032, 8, 16),
    flatMat(PAL.goldBright, { metalness: 0.72, emissive: 0x8a6116, emissiveIntensity: 0.5 })
  );
  dharmaWheel.position.set(0, 2.52, 0);
  const wheelHub = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), flatMat(PAL.cinnabar));
  wheelHub.position.set(0, 2.52, 0);
  [-0.3, 0.3].forEach((dx) => {
    const deerStat = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.19, 6),
      flatMat(PAL.goldBright, { metalness: 0.65, emissive: 0x6b4c14, emissiveIntensity: 0.4 })
    );
    deerStat.position.set(dx, 2.43, 0);
    g.add(deerStat);
  });
  g.add(beam, topBeam, mainRoof, dharmaWheel, wheelHub);

  const sign = makeTibetanLabelSprite("林芝 IP 服务大厅", "五大景区领地 · 2分钟生存争霸", "#B23A2E");
  sign.scale.set(2.75, 0.76, 1);
  sign.position.set(0, 3.12, 0);
  g.add(sign);
  return g;
}

// 为五大景区构建各自标志性建筑/地貌模型（既用于服务大厅地盘，也用于点进后的专属浮空小场景！）

// =========================================================================
// 4. 五种可操控 3D IP 小人模型工厂（忠实还原参考图外貌 + 四肢/头部/尾巴可动）
// =========================================================================
function addEyes(head, y, z, sep, happySquint = false) {
  const eyeMat = flatMat(0x1f1612, { flatShading: false, roughness: 0.2 });
  const hiMat = flatMat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.4 });
  const cheekMat = flatMat(0xf599aa, { roughness: 0.9 });

  [-sep, sep].forEach((ex) => {
    if (happySquint) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12, Math.PI), eyeMat);
      arc.position.set(ex, y - 0.01, z);
      head.add(arc);
    } else {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), eyeMat);
      eye.position.set(ex, y, z);
      const hi = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), hiMat);
      hi.position.set(ex + 0.018, y + 0.02, z + 0.048);
      head.add(eye, hi);
    }
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), cheekMat);
    cheek.scale.set(1.2, 0.65, 0.4);
    cheek.position.set(ex * 1.45, y - 0.075, z - 0.02);
    head.add(cheek);
  });
}

function addPeachFlower(parent, x, y, z, scale = 1) {
  const f = new THREE.Group();
  const pMat = flatMat(0xffa6be, { emissive: 0x451220, emissiveIntensity: 0.15 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), pMat);
    pet.scale.set(1, 1, 0.45);
    pet.position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0);
    f.add(pet);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), flatMat(0xf8de7e));
  core.position.z = 0.018;
  f.add(core);
  f.position.set(x, y, z);
  f.scale.setScalar(scale);
  parent.add(f);
  return f;
}

export function buildIPCharacterMesh(ipId) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  // 共享关节结构
  const bodyGroup = new THREE.Group();
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 0.46, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, 0.46, 0);
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.13, 0.18, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.13, 0.18, 0);
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.25, -0.26);

  rig.add(bodyGroup, headGroup, leftArm, rightArm, leftLeg, rightLeg, tailGroup);

  const hitFlashMeshes = [];
  const track = (mesh) => {
    hitFlashMeshes.push(mesh);
    return mesh;
  };

  // ---------------- 1) 牦憨憨 · 牦牛（图2：浅棕绒毛+灰黑大鼻+双弯大牛角+深蓝藏袍+青草） ----------------
  if (ipId === "yak") {
    const robe = track(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.46, 12), flatMat(0x253e63, { flatShading: false })));
    robe.position.y = 0.38;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.315, 0.07, 12), flatMat(PAL.goldBright));
    belt.position.y = 0.31;
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), flatMat(0xc44b3c));
    sash.position.set(0, 0.42, 0.26);
    sash.rotation.z = 0.52;
    bodyGroup.add(robe, belt, sash);

    const head = track(new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), flatMat(0xc99c72, { flatShading: false })));
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), flatMat(0x4f4b4a, { flatShading: false }));
    snout.scale.set(1.15, 0.85, 0.85);
    snout.position.set(0, -0.08, 0.20);
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), flatMat(0xe5bf94));
    tuft.position.set(0, 0.26, 0.12);
    headGroup.add(head, snout, tuft);
    addEyes(headGroup, 0.05, 0.26, 0.11, false);

    // 标志性一对粗壮大弯牛角
    const hornMat = flatMat(0x5d5753, { roughness: 0.6 });
    [-1, 1].forEach((s) => {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 14, Math.PI * 1.15), hornMat);
      horn.position.set(s * 0.22, 0.26, 0.02);
      horn.rotation.z = s > 0 ? -0.45 : Math.PI + 0.45;
      horn.rotation.y = s * 0.25;
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), flatMat(0xc99c72));
      ear.scale.set(1.3, 0.6, 0.5);
      ear.position.set(s * 0.32, 0.08, 0);
      headGroup.add(horn, ear);
    });

    // 手臂与手中青草
    [leftArm, rightArm].forEach((arm) => {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.25, 8), flatMat(0x253e63));
      sleeve.position.y = -0.1;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), flatMat(0x524c48));
      paw.position.y = -0.23;
      arm.add(sleeve, paw);
    });
    // 右手握一簇青草
    for (let i = -1; i <= 1; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.2, 5), flatMat(0x61b33c));
      blade.position.set(i * 0.025, -0.14, 0.1);
      blade.rotation.z = i * 0.28;
      rightArm.add(blade);
    }

    [leftLeg, rightLeg].forEach((leg) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.22, 8), flatMat(0x5a4c42));
      l.position.y = -0.08;
      leg.add(l);
    });
  }

  // ---------------- 2) 云团团 · 雪豹（图3：乳白斑点绒毛+弯眼笑+深蓝桃花藏袍+斑点粗长尾） ----------------
  else if (ipId === "leopard") {
    const robe = track(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.32, 0.44, 12), flatMat(0x283b59, { flatShading: false })));
    robe.position.y = 0.37;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.30, 0.06, 12), flatMat(0xd96b7d));
    belt.position.y = 0.30;
    addPeachFlower(bodyGroup, 0.08, 0.28, 0.29, 0.85);
    addPeachFlower(bodyGroup, -0.09, 0.44, 0.26, 0.65);
    bodyGroup.add(robe, belt);

    const head = track(new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 12), flatMat(0xeee8dc, { flatShading: false })));
    head.scale.set(1.08, 0.96, 0.98);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), flatMat(0xe8899e));
    nose.position.set(0, -0.03, 0.29);
    headGroup.add(head, nose);
    addEyes(headGroup, 0.02, 0.27, 0.115, true); // 标志性开心弯弯笑眼

    // 圆耳朵 + 豹纹斑点
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), flatMat(0x574c45));
      ear.position.set(s * 0.24, 0.24, -0.02);
      const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), flatMat(0xf2e7dc));
      earIn.position.set(s * 0.24, 0.23, 0.03);
      headGroup.add(ear, earIn);
    });
    const spotMat = flatMat(0x5e534b);
    [[-0.1, 0.22, 0.16], [0.1, 0.22, 0.16], [0, 0.26, 0.12], [-0.22, 0.12, 0.14], [0.22, 0.12, 0.14], [0, 0.18, -0.25]].forEach(([x, y, z]) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), spotMat);
      sp.position.set(x, y, z);
      headGroup.add(sp);
    });

    // 粗长弯曲斑点雪豹尾
    const tailCurve = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.075, 8, 12, Math.PI * 1.15), flatMat(0xebe3d5));
    tailCurve.rotation.y = Math.PI / 2;
    tailCurve.position.set(0, 0.14, -0.14);
    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), spotMat);
    tailTip.position.set(0, 0.30, -0.26);
    tailGroup.add(tailCurve, tailTip);

    [leftArm, rightArm].forEach((arm) => {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.24, 8), flatMat(0x283b59));
      sleeve.position.y = -0.1;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), flatMat(0xeee7da));
      paw.position.y = -0.22;
      arm.add(sleeve, paw);
    });
    [leftLeg, rightLeg].forEach((leg) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.2, 8), flatMat(0xe7dfd2));
      l.position.y = -0.08;
      leg.add(l);
    });
  }

  // ---------------- 3) 桃毛毛 · 猴子（图4：灰毛白腮+红桃花圆帽+珊瑚红桃花藏袍+卷尾） ----------------
  else if (ipId === "monkey") {
    const robe = track(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.33, 0.45, 12), flatMat(0xd65b63, { flatShading: false })));
    robe.position.y = 0.37;
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.335, 0.05, 12), flatMat(0xf5ead9));
    hem.position.y = 0.16;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.05, 12), flatMat(0xeb7f86));
    belt.position.y = 0.33;
    addPeachFlower(bodyGroup, 0.07, 0.34, 0.27, 0.8);
    bodyGroup.add(robe, hem, belt);

    const head = track(new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), flatMat(0x8c8786, { flatShading: false })));
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), flatMat(0xf4ecdf, { flatShading: false }));
    ruff.scale.set(1.22, 0.72, 0.85);
    ruff.position.set(0, -0.07, 0.07);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), flatMat(0x575252, { flatShading: false }));
    face.scale.set(1.05, 0.82, 0.72);
    face.position.set(0, -0.04, 0.16);
    headGroup.add(head, ruff, face);
    addEyes(headGroup, -0.01, 0.285, 0.095, false);

    // 珊瑚红藏式小圆帽 + 桃花饰
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 16), flatMat(0xf4e8d6));
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.set(0.04, 0.26, 0.02);
    hatBrim.rotation.y = -0.22;
    const hatCrown = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), flatMat(0xd95f66));
    hatCrown.position.set(0.04, 0.25, 0.02);
    headGroup.add(hatBrim, hatCrown);
    addPeachFlower(headGroup, 0.17, 0.27, 0.12, 0.85);

    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), flatMat(0x5e5756));
      ear.position.set(s * 0.28, 0.03, 0);
      headGroup.add(ear);
    });

    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.048, 8, 12, Math.PI * 1.25), flatMat(0x898483));
    tail.rotation.y = Math.PI / 2;
    tail.position.set(0, 0.12, -0.14);
    tailGroup.add(tail);

    [leftArm, rightArm].forEach((arm) => {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.25, 8), flatMat(0x8c8786));
      a.position.y = -0.11;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.082, 0.05, 8), flatMat(0xf3e8d6));
      cuff.position.y = -0.2;
      arm.add(a, cuff);
    });
    [leftLeg, rightLeg].forEach((leg) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.2, 8), flatMat(0x5e5858));
      l.position.y = -0.08;
      leg.add(l);
    });
  }

  // ---------------- 4) 桃货郎 · 灰色林麝（图6：棕灰白斑点绒毛+长直兔耳+深蓝草药袋藏袍） ----------------
  else if (ipId === "muskdeer") {
    const robe = track(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.45, 12), flatMat(0x263858, { flatShading: false })));
    robe.position.y = 0.37;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.295, 0.05, 12), flatMat(0xcf6a7d));
    belt.position.y = 0.34;
    bodyGroup.add(robe, belt);
    addPeachFlower(bodyGroup, 0.06, 0.50, 0.23, 0.72);

    // 标志性藏袍内侧草药香囊袋（左右挂袋）
    const pouchMat = flatMat(0x4b5c49);
    const herbTopMat = flatMat(0x6cc26e);
    [-0.24, 0.24].forEach((px) => {
      [0.24, 0.38].forEach((py) => {
        const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 7), pouchMat);
        pouch.scale.set(0.85, 1.15, 0.75);
        pouch.position.set(px, py, 0.22);
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.07, 5), herbTopMat);
        leaf.position.set(px, py + 0.075, 0.22);
        bodyGroup.add(pouch, leaf);
      });
    });

    const head = track(new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), flatMat(0x887c71, { flatShading: false })));
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), flatMat(0xeee8e0, { flatShading: false }));
    muzzle.scale.set(1.18, 0.68, 0.72);
    muzzle.position.set(0, -0.09, 0.16);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), flatMat(0x28211e));
    nose.position.set(0, -0.05, 0.29);
    headGroup.add(head, muzzle, nose);
    addEyes(headGroup, 0.02, 0.255, 0.115, false);

    // 标志性一对高耸竖耳 + 头顶小白点
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 10), flatMat(0x6e6257));
      ear.scale.set(0.95, 2.25, 0.55);
      ear.position.set(s * 0.18, 0.34, -0.02);
      ear.rotation.z = -s * 0.26;
      const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), flatMat(0xf0e4d6));
      earIn.scale.set(0.85, 1.9, 0.35);
      earIn.position.set(s * 0.18, 0.33, 0.02);
      earIn.rotation.z = -s * 0.26;
      headGroup.add(ear, earIn);
    });
    const dotMat = flatMat(0xf4efe8);
    [[-0.07, 0.16, 0.21], [0.07, 0.16, 0.21], [0, 0.26, 0.08], [-0.09, 0.25, -0.05], [0.09, 0.25, -0.05]].forEach(([x, y, z]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), dotMat);
      d.position.set(x, y, z);
      headGroup.add(d);
    });

    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), flatMat(0x9a8d80));
    tail.position.set(0, 0.04, -0.05);
    tailGroup.add(tail);

    [leftArm, rightArm].forEach((arm) => {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.092, 0.24, 8), flatMat(0x263858));
      a.position.y = -0.1;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), flatMat(0x7d7064));
      p.position.y = -0.22;
      arm.add(a, p);
    });
    [leftLeg, rightLeg].forEach((leg) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.082, 0.2, 8), flatMat(0x6d5f54));
      l.position.y = -0.08;
      leg.add(l);
    });
  }

  // ---------------- 5) 桃羚羚 · 白鹿（图5：暖白绒毛+双褐角+粉色桃花披肩+耳畔桃花） ----------------
  else {
    const torso = track(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), flatMat(0xeae2d6, { flatShading: false })));
    torso.scale.set(1.0, 1.08, 0.95);
    torso.position.y = 0.34;
    const chestFluff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), flatMat(0xf8f4ec));
    chestFluff.position.set(0, 0.36, 0.21);
    const cape = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.16, 14), flatMat(0xeba3b3));
    cape.position.y = 0.50;
    addPeachFlower(bodyGroup, 0, 0.49, 0.26, 0.85);
    bodyGroup.add(torso, chestFluff, cape);

    const head = track(new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 12), flatMat(0xebe3d8, { flatShading: false })));
    head.scale.set(1.05, 0.96, 0.98);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), flatMat(0x523c33));
    nose.position.set(0, -0.05, 0.29);
    headGroup.add(head, nose);
    addEyes(headGroup, 0.01, 0.275, 0.115, false);

    // 双褐角 + 粉内耳 + 耳畔大桃花
    [-1, 1].forEach((s) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 8), flatMat(0xa59283));
      horn.position.set(s * 0.11, 0.34, 0.02);
      horn.rotation.z = -s * 0.22;
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), flatMat(0xe2d8cb));
      ear.scale.set(1.35, 0.8, 0.45);
      ear.position.set(s * 0.29, 0.16, 0);
      ear.rotation.z = s * 0.45;
      const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), flatMat(0xf2b5c2));
      earIn.scale.set(1.15, 0.65, 0.35);
      earIn.position.set(s * 0.29, 0.16, 0.03);
      earIn.rotation.z = s * 0.45;
      headGroup.add(horn, ear, earIn);
    });
    addPeachFlower(headGroup, 0.18, 0.24, 0.16, 1.05);

    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), flatMat(0xf3ece2));
    tail.position.set(0, 0.04, -0.06);
    addPeachFlower(tailGroup, 0, 0.05, -0.14, 0.65);
    tailGroup.add(tail);

    [leftArm, rightArm].forEach((arm) => {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.22, 8), flatMat(0xe5dcd0));
      a.position.y = -0.1;
      arm.add(a);
    });
    [leftLeg, rightLeg].forEach((leg) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.2, 8), flatMat(0xe5dcd0));
      l.position.y = -0.08;
      leg.add(l);
    });
  }

  // 头顶紧凑血条（实时反映各小人血量与所属阵营色）
  const ipCfg = IP_ROSTER.find((r) => r.id === ipId) || IP_ROSTER[0];
  const hpGroup = new THREE.Group();
  hpGroup.position.set(0, 1.38, 0);
  const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.1), new THREE.MeshBasicMaterial({ color: 0x0d1b16, side: THREE.DoubleSide }));
  const hpFill = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.065), new THREE.MeshBasicMaterial({ color: ipCfg.hex, side: THREE.DoubleSide }));
  hpFill.position.z = 0.006;
  hpGroup.add(hpBg, hpFill);
  root.add(hpGroup);

  // 玩家专属脚底金光环 + 顶部浮空金箭头（仅玩家当前控制的小人可见）
  const playerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.49, 24),
    new THREE.MeshBasicMaterial({ color: 0xf7df9c, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
  );
  playerRing.rotation.x = -Math.PI / 2;
  playerRing.position.y = 0.03;
  playerRing.visible = false;

  const playerArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.24, 4),
    flatMat(0xf7df9c, { emissive: 0xd99b26, emissiveIntensity: 0.7 })
  );
  playerArrow.rotation.x = Math.PI;
  playerArrow.position.set(0, 1.72, 0);
  playerArrow.visible = false;
  root.add(playerRing, playerArrow);

  return {
    root,
    rig,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tailGroup,
    hpGroup,
    hpFill,
    playerRing,
    playerArrow,
    hitFlashMeshes
  };
}

// =========================================================================
// 5. 五种专属攻击抛射物模型工厂（酒坛 / 桃花酥 / 草药包 / 桃花瓣）
// =========================================================================
function buildProjectileMesh(type) {
  const g = new THREE.Group();
  if (type === "wine") {
    // 青稞酒坛（陶罐 + 红封口 + 金腰带）
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), flatMat(0x9e532b, { roughness: 0.5 }));
    jar.scale.set(1, 1.2, 1);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 8), flatMat(0x7c3e1d));
    neck.position.y = 0.22;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 8), flatMat(0xd6362b, { emissive: 0x5c100a, emissiveIntensity: 0.4 }));
    seal.position.y = 0.27;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.025, 6, 14), flatMat(0xf5d682));
    band.rotation.x = Math.PI / 2;
    g.add(jar, neck, seal, band);
  } else if (type === "pastry") {
    // 桃花酥（五瓣粉金酥饼）
    const pMat = flatMat(0xf293ad, { emissive: 0x54182a, emissiveIntensity: 0.22 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), pMat);
      lobe.scale.set(1, 0.48, 1);
      lobe.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12);
      g.add(lobe);
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.09, 8), flatMat(0xf7d16c));
    g.add(core);
  } else if (type === "herb") {
    // 藏地草药包（褐布束口袋 + 翠绿药叶 + 金绳）
    const bag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), flatMat(0x526b48, { emissive: 0x163318, emissiveIntensity: 0.3 }));
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, 6, 12), flatMat(0xdfbe76));
    tie.rotation.x = Math.PI / 2;
    tie.position.y = 0.14;
    for (let i = 0; i < 3; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 5), flatMat(0x5ad474, { emissive: 0x1a5e29, emissiveIntensity: 0.45 }));
      leaf.position.set((i - 1) * 0.06, 0.24, 0);
      leaf.rotation.z = (i - 1) * 0.42;
      g.add(leaf);
    }
    g.add(bag, tie);
  } else {
    // 桃花瓣疾风斩（闪亮粉色立瓣）
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      flatMat(0xffa4be, { emissive: 0xc9426b, emissiveIntensity: 0.55 })
    );
    petal.scale.set(1.3, 0.22, 0.85);
    g.add(petal);
  }
  return g;
}

// =========================================================================
// 6. IP 服务大厅 & 五大浮空景区 & 2分钟大乱斗总控器
// =========================================================================
export class IPHallController {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.root = new THREE.Group();
    this.root.visible = false;

    // 两大子场景容器：主服务大厅 vs 点进后的单个景区浮空小场景
    this.lobbyGroup = new THREE.Group();
    this.floatingGroup = new THREE.Group();
    this.floatingGroup.visible = false;
    this.actorsGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();

    this.root.add(this.lobbyGroup, this.floatingGroup, this.actorsGroup, this.fxGroup);

    // 交互状态
    this.activeTerritoryId = null; // null = 服务大厅总场景；否则为某景区浮空小场景 id
    this.playerIpId = "monkey";
    this.matchDuration = 120; // 2 分钟（120秒）
    this.timeLeft = 120;
    this.matchActive = false;
    this.matchEnded = false;
    this.playerKOs = 0;

    // 实体集合
    this.agents = [];
    this.projectiles = [];
    this.particles = [];
    this.portalHitMeshes = [];
    this.portalRings = [];
    this.lobbyFlags = [];
    this.lobbyClouds = [];
    this.airplanes = [];
    this.floatingSpinners = [];

    // 键盘与虚拟方向键输入
    this.inputVec = { x: 0, z: 0 };
    this.keysDown = new Set();

    this._buildGrandLobby();
    this._bindKeyboard();
  }

  _bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (!this.root.visible) return;
      const code = e.code;
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyJ"].includes(code)) {
        if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
        this.keysDown.add(code);
        if (code === "Space" || code === "KeyJ") {
          e.preventDefault();
          this.triggerPlayerAttack();
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keysDown.delete(e.code);
    });
  }

  setVirtualMove(dx, dz) {
    this.inputVec.x = dx;
    this.inputVec.z = dz;
  }

  // 开启真实摄像头时隐藏外围海洋与水盆底面，让整个 IP 服务大厅浮岛直接悬浮在真实桌面/实景上
  setCameraPassthrough(enabled) {
    if (this.waterMesh) {
      this.waterMesh.visible = !enabled;
    }
    if (this.oceanExpanse) {
      this.oceanExpanse.visible = !enabled;
    }
  }

  // -------------------- 构建大而精细的「林芝 IP 服务大厅」主岛 --------------------
  _buildGrandLobby() {
    // 0) 无边蔚蓝海洋延展底面（彻底填满全部空白画面，不露白边；开启实景摄像头时自动隐藏）
    const oceanExpanse = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      flatMat(PAL.turquoiseBright, { roughness: 0.25, metalness: 0.16, emissive: 0x0d505c, emissiveIntensity: 0.42 })
    );
    oceanExpanse.rotation.x = -Math.PI / 2;
    oceanExpanse.position.y = -0.24;
    this.root.add(oceanExpanse);
    this.oceanExpanse = oceanExpanse;

    // 1) 广袤动态碧水盆地（近景波浪起伏层）
    const waterGeo = new THREE.PlaneGeometry(42, 34, 44, 34);
    const waterMesh = new THREE.Mesh(
      waterGeo,
      flatMat(PAL.turquoiseBright, { roughness: 0.25, metalness: 0.16, emissive: 0x0d505c, emissiveIntensity: 0.42 })
    );
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = -0.18;
    this.lobbyGroup.add(waterMesh);
    this.waterMesh = waterMesh;
    this.waterGeo = waterGeo;
    const posAttr = waterGeo.attributes.position;
    this.waterOrigZ = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) this.waterOrigZ[i] = posAttr.getZ(i);

    // 2) 巨型多层藏韵浮岛基底（宽阔五瓣莲花岛 + 金沙亲水岸带 + 环岛金莲护栏桩）
    const cliffUnder = new THREE.Mesh(new THREE.CylinderGeometry(9.35, 7.6, 0.76, 24), flatMat(0x50402f));
    cliffUnder.scale.set(1.09, 1, 0.85);
    cliffUnder.position.y = -0.38;
    const shoreFoam = new THREE.Mesh(
      new THREE.RingGeometry(9.1, 9.65, 48),
      new THREE.MeshBasicMaterial({ color: 0xe6fbfb, side: THREE.DoubleSide, transparent: true, opacity: 0.46 })
    );
    shoreFoam.rotation.x = -Math.PI / 2;
    shoreFoam.scale.set(1.09, 0.85, 1);
    shoreFoam.position.y = -0.14;
    const sandShore = new THREE.Mesh(new THREE.CylinderGeometry(9.05, 9.25, 0.16, 28), flatMat(0xd9c79e, { roughness: 0.9 }));
    sandShore.scale.set(1.09, 1, 0.85);
    sandShore.position.y = -0.1;
    const landSlab = new THREE.Mesh(new THREE.CylinderGeometry(8.85, 9.05, 0.24, 28), flatMat(PAL.meadow));
    landSlab.scale.set(1.08, 1, 0.84);
    landSlab.position.y = -0.05;
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(9.02, 0.085, 8, 56), flatMat(PAL.gold, { metalness: 0.4 }));
    goldRim.rotation.x = Math.PI / 2;
    goldRim.scale.set(1.08, 0.84, 1);
    goldRim.position.y = 0.07;
    this.lobbyGroup.add(cliffUnder, shoreFoam, sandShore, landSlab, goldRim);

    // 环岛 24 根藏式金顶护栏短桩（丰富岛屿海岸线轮廓）
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const px = Math.cos(a) * 9.02 * 1.07;
      const pz = Math.sin(a) * 9.02 * 0.83;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.28, 6), flatMat(PAL.paper));
      post.position.set(px, 0.19, pz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), flatMat(PAL.goldBright, { metalness: 0.5 }));
      cap.position.set(px, 0.35, pz);
      this.lobbyGroup.add(post, cap);
    }

    // 柔和起伏的浅绿草甸坡面片（打破纯平面绿地单调感）
    [
      [-7.6, -4.2, 1.5], [7.5, -4.1, 1.55], [-7.5, 2.2, 1.35],
      [7.4, 2.1, 1.35], [0, 5.4, 2.1], [-2.8, -5.6, 1.2], [2.8, -5.6, 1.2]
    ].forEach(([mx, mz, mr]) => {
      const mound = new THREE.Mesh(
        new THREE.CylinderGeometry(mr * 0.72, mr, 0.09, 14),
        flatMat(PAL.meadowLight, { roughness: 0.92 })
      );
      mound.position.set(mx, 0.07, mz);
      this.lobbyGroup.add(mound);
    });

    // 3) 环绕中央广场的尼洋河碧玉内河环（加宽清晰水环 + 荷叶莲花 + 2 艘巡游藏式小木舟）
    const moatOuterRim = new THREE.Mesh(
      new THREE.RingGeometry(2.92, 3.06, 40),
      flatMat(PAL.stone, { side: THREE.DoubleSide })
    );
    moatOuterRim.rotation.x = -Math.PI / 2;
    moatOuterRim.position.y = 0.072;
    const moat = new THREE.Mesh(
      new THREE.RingGeometry(2.18, 2.94, 40),
      flatMat(PAL.turquoiseBright, { side: THREE.DoubleSide, emissive: 0x0e5c68, emissiveIntensity: 0.45 })
    );
    moat.rotation.x = -Math.PI / 2;
    moat.position.y = 0.065;
    this.lobbyGroup.add(moatOuterRim, moat);

    // 内河荷叶莲花点缀（避开 5 座木桥通道）
    [0.52, 1.56, 2.48, -0.58, -1.12, -2.18].forEach((ang, idx) => {
      const lotus = makeLotusPad(idx % 2 === 0);
      lotus.position.set(Math.cos(ang) * 2.58, 0.08, Math.sin(ang) * 2.58);
      this.lobbyGroup.add(lotus);
    });

    this.moatBoats = [];
    for (let i = 0; i < 2; i++) {
      const boat = makeCoracleBoat();
      this.lobbyGroup.add(boat);
      this.moatBoats.push({ mesh: boat, offset: i * Math.PI });
    }

    // 4) 中央「林芝 IP 服务大厅」八吉祥藏式金纹大广场
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.28, 0.14, 24),
      new THREE.MeshStandardMaterial({ map: createTibetanPlazaTexture(), roughness: 0.78 })
    );
    plaza.position.y = 0.05;
    this.lobbyGroup.add(plaza);

    // 中央藏式三间迎宾牌坊门楼（端正跨立在北侧通道口，宽门洞直通柏树王木桥）
    const gate = makeServiceHallGate();
    gate.position.set(0, 0.11, -1.96);
    this.lobbyGroup.add(gate);

    // 5 盏广场红灯笼柱：精准布置在 5 座木桥夹角中线处，绝不遮挡桥口！
    const lanternAngles = [
      -Math.PI / 2 - 0.65,
      -Math.PI / 2 + 0.65,
      0.24,
      Math.PI / 2,
      Math.PI - 0.24
    ];
    const lanternPosts = lanternAngles.map((a) => {
      const lx = Math.cos(a) * 1.98;
      const lz = Math.sin(a) * 1.98;
      this.lobbyGroup.add(makeTibetanLantern(lx, lz, 0.11));
      return new THREE.Vector3(lx, 1.12, lz);
    });

    // ★ 核心升级：5 座藏式拱形木桥按精确矢量坐标一一无缝对接五大景区地盘！
    const PLAZA_RIM_R = 2.14;
    TERRITORIES.forEach((ter, idx) => {
      const dist = Math.hypot(ter.pos.x, ter.pos.z);
      const ux = ter.pos.x / dist;
      const uz = ter.pos.z / dist;
      const rStart = PLAZA_RIM_R;
      const rEnd = dist - ter.radius + 0.12;
      const span = Math.max(0.82, rEnd - rStart);
      const midR = (rStart + rEnd) * 0.5;

      const br = makeBridge(span, ter.hex);
      br.position.set(ux * midR, 0.06, uz * midR);
      br.rotation.y = -Math.atan2(ter.pos.z, ter.pos.x);
      this.lobbyGroup.add(br);

      // 对应通往每个景区的五彩祈福经幡串（从中央灯笼柱自然飞架到景区领地边缘）
      const p1 = lanternPosts[idx % lanternPosts.length];
      const p2 = new THREE.Vector3(ux * (rEnd + 0.35), 1.38, uz * (rEnd + 0.35));
      const { group, flags } = makePrayerFlags(p1, p2, 9);
      this.lobbyGroup.add(group);
      this.lobbyFlags.push(...flags);
    });

    // 5) 五大景区地盘（每个都有领地光环 + 标志建筑 + 点击传送碰撞体 + 悬浮地盘名牌）
    TERRITORIES.forEach((ter) => {
      const tGroup = new THREE.Group();
      tGroup.position.set(ter.pos.x, 0.06, ter.pos.z);

      // 领地石台基底
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(ter.radius, ter.radius * 1.05, 0.1, 24),
        flatMat(0x2a4f3f, { roughness: 0.8 })
      );
      pad.position.y = 0.04;
      tGroup.add(pad);

      // 发光领地边界脉冲光环（提示可点击进入浮空小场景）
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(ter.radius - 0.16, ter.radius + 0.06, 32),
        new THREE.MeshBasicMaterial({ color: ter.hex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.11;
      ring.userData = { baseColor: ter.hex };
      tGroup.add(ring);
      this.portalRings.push(ring);

      // 景区标志性微缩建筑/地貌（偏后侧放置，前方留足战斗跑动空间）
      const lm = buildTerritoryLandmark(ter.id, 0.92);
      lm.position.set(0, 0.09, -0.55);
      tGroup.add(lm);

      // 悬浮景区地盘名牌（标明「点击进浮空场景」）
      const lbl = makeTibetanLabelSprite(ter.name, "点击进入浮空小场景 ↗", ter.color);
      lbl.scale.set(2.05, 0.58, 1);
      lbl.position.set(0, 2.55, -0.45);
      tGroup.add(lbl);

      // 射线点击感应圆柱（点击任意景区即可进入对应浮空小场景！）
      const hitCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(ter.radius, ter.radius, 2.2, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitCyl.position.set(ter.pos.x, 1.1, ter.pos.z);
      hitCyl.userData = { territoryId: ter.id };
      this.lobbyGroup.add(hitCyl);
      this.portalHitMeshes.push(hitCyl);

      this.lobbyGroup.add(tGroup);
    });

    // 6) 丰富岛上藏地人文与自然生态细节：转经筒长廊、煨桑香炉、五彩胜幢、工布藏房、白塔、凉亭、玛尼堆
    // 6a) 南岸中央亲水观景长廊（藏式观景凉亭 + 煨桑香炉 + 两侧旋转鎏金转经筒长廊）
    const southPavilion = makeTibetanPavilion(0.95);
    southPavilion.position.set(0, 0.08, 5.55);
    this.lobbyGroup.add(southPavilion);

    // 藏式煨桑香炉（位于南岸步径迎宾口，袅袅升起吉祥桑烟）
    const sang = makeTibetanSangBurner();
    sang.group.position.set(0, 0.08, 3.85);
    this.lobbyGroup.add(sang.group);
    this.sangSmokePuffs = sang.puffs;

    // 左右对称旋转鎏金转经筒长廊（各 5 枚金筒持续旋转）
    this.prayerWheels = [];
    [
      [-1.32, 4.18, Math.PI * 0.46],
      [1.32, 4.18, -Math.PI * 0.46]
    ].forEach(([px, pz, rot]) => {
      const pw = makePrayerWheelGallery(5);
      pw.group.position.set(px, 0.08, pz);
      pw.group.rotation.y = rot;
      this.lobbyGroup.add(pw.group);
      this.prayerWheels.push(...pw.wheels);
    });

    // 4 根高耸五彩藏式胜利幢 / 经幢（护卫中央牌坊与南岸凉亭）
    [
      [-1.92, -2.02, 0.92],
      [1.92, -2.02, 0.92],
      [-2.35, 5.1, 0.86],
      [2.35, 5.1, 0.86]
    ].forEach(([bx, bz, sc]) => {
      const banner = makeTibetanVictoryBanner(sc);
      banner.position.set(bx, 0.08, bz);
      this.lobbyGroup.add(banner);
    });

    // 2 座经典林芝工布藏式碉房民居（掩映于东西两翼桃林草甸）
    [
      [-7.45, -3.55, 0.55, 0.95],
      [7.45, -3.55, -0.55, 0.95]
    ].forEach(([hx, hz, rot, sc]) => {
      const house = makeGongbuTibetanHouse(sc);
      house.position.set(hx, 0.08, hz);
      house.rotation.y = rot;
      this.lobbyGroup.add(house);
    });

    [
      [0, 3.35], [0, 4.45], [0, 4.88]
    ].forEach(([sx, sz]) => {
      const stepStone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.06, 8), flatMat(PAL.stone));
      stepStone.position.set(sx, 0.09, sz);
      this.lobbyGroup.add(stepStone);
    });

    // 3 座藏式祈福白塔（南岸左右护法 + 西北/东北崖畔观景台）
    [
      [-1.55, 5.25, 0.82],
      [1.55, 5.25, 0.82],
      [-3.35, -4.65, 0.9],
      [3.35, -4.65, 0.9]
    ].forEach(([cx, cz, sc]) => {
      const chorten = makeTibetanChorten(sc);
      chorten.position.set(cx, 0.08, cz);
      this.lobbyGroup.add(chorten);
    });

    // 5 处藏式玛尼石堆 + 经幡旗杆（错落分布于各景区夹角草甸）
    [
      [-7.6, 1.2, 0.95], [7.6, 1.2, 0.95], [-6.9, -4.3, 0.88], [6.9, -4.3, 0.88], [0, 6.5, 0.82]
    ].forEach(([mx, mz, sc]) => {
      const mani = makeManiPile(sc);
      mani.position.set(mx, 0.08, mz);
      this.lobbyGroup.add(mani);
    });

    // 茂密林芝野桃林与高原云杉松林群落（避开 5 座木桥与景区圆盘）
    [
      [-8.2, -0.4, "peach", 1.1], [-8.0, 2.2, "pine", 1.08], [-7.5, -3.5, "pine", 1.15],
      [-5.9, -4.8, "peach", 0.95], [-2.55, -5.65, "pine", 1.05], [2.55, -5.65, "pine", 1.05],
      [5.9, -4.8, "peach", 0.95], [7.5, -3.5, "pine", 1.15], [8.2, -0.4, "peach", 1.1],
      [8.0, 2.2, "pine", 1.08], [-6.6, 4.4, "peach", 1.02], [6.6, 4.4, "peach", 1.02],
      [-2.05, 5.85, "peach", 0.92], [2.05, 5.85, "peach", 0.92], [-3.2, 0.9, "peach", 0.78], [3.2, 0.9, "pine", 0.82]
    ].forEach(([tx, tz, kind, sc]) => {
      const tree = kind === "peach" ? makePeachTree(sc) : makePine(sc);
      tree.position.set(tx, 0.08, tz);
      this.lobbyGroup.add(tree);
    });

    // 10 簇高原杜鹃与格桑花灌木丛
    [
      [-3.5, -3.3], [3.5, -3.3], [-6.3, 1.3], [6.3, 1.3], [-1.35, 3.85], [1.35, 3.85],
      [-2.1, 4.75], [2.1, 4.75], [-8.2, -2.1], [8.2, -2.1]
    ].forEach(([fx, fz], i) => {
      const fl = makeFlowerCluster(0.85 + (i % 3) * 0.14);
      fl.position.set(fx, 0.08, fz);
      this.lobbyGroup.add(fl);
    });

    // 碧蓝外海点缀 4 座迷你高原礁石小岛（提升海面纵深与层次感）
    [
      [-12.6, -5.2, 1.15], [12.8, -4.8, 1.25], [-11.8, 6.2, 0.95], [12.1, 5.8, 1.05]
    ].forEach(([ix, iz, sc]) => {
      const islet = new THREE.Group();
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 0.55, 8), flatMat(0x5b4c3a));
      rock.position.y = -0.15;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.98, 0.12, 8), flatMat(PAL.meadow));
      cap.position.y = 0.15;
      const foam = new THREE.Mesh(
        new THREE.RingGeometry(1.22, 1.52, 16),
        new THREE.MeshBasicMaterial({ color: 0xeafcfc, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
      );
      foam.rotation.x = -Math.PI / 2;
      foam.position.y = -0.16;
      const miniTree = makePine(0.72);
      miniTree.position.set(0.1, 0.2, -0.05);
      islet.add(rock, cap, foam, miniTree);
      islet.position.set(ix, 0, iz);
      islet.scale.setScalar(sc);
      this.lobbyGroup.add(islet);
    });

    [[-6.8, 3.6, -4.5, 1.25], [6.5, 4.1, -3.5, 1.3], [0.5, 4.4, -6.2, 1.15], [-5.2, 3.5, 5.2, 1.0]].forEach(([x, y, z, s]) => {
      const cl = makeCloud(s);
      cl.position.set(x, y, z);
      this.lobbyGroup.add(cl);
      this.lobbyClouds.push({ mesh: cl, bx: x, by: y });
    });

    for (let i = 0; i < 2; i++) {
      const plane = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.46, 8), flatMat(0xf8f6f0));
      body.rotation.x = Math.PI / 2;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.13), flatMat(PAL.goldBright));
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), flatMat(PAL.cinnabar));
      nose.rotation.x = Math.PI / 2;
      nose.position.z = 0.28;
      plane.add(body, wing, nose);
      this.lobbyGroup.add(plane);
      this.airplanes.push(plane);
    }
  }

  // -------------------- 构建点进后的「景区专属浮空小场景」 --------------------
  _buildFloatingArena(territory) {
    while (this.floatingGroup.children.length > 0) {
      this.floatingGroup.remove(this.floatingGroup.children[0]);
    }
    this.floatingSpinners = [];

    // 浮空仙山基座（圆锥岩底 + 藏金双环 + 宽敞战斗台面 radius=5.6）
    const rockCone = new THREE.Mesh(new THREE.ConeGeometry(5.8, 3.6, 12), flatMat(0x4b3d30));
    rockCone.rotation.x = Math.PI;
    rockCone.position.y = -1.82;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.75, 5.95, 0.26, 28), flatMat(0x2c5743));
    deck.position.y = -0.1;
    const innerArena = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.2, 0.08, 28),
      new THREE.MeshStandardMaterial({ map: createTibetanPlazaTexture(), roughness: 0.82 })
    );
    innerArena.position.y = 0.04;
    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.88, 0.1, 8, 48),
      flatMat(territory.hex, { emissive: territory.hex, emissiveIntensity: 0.35 })
    );
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.05;

    // 岛外旋转藏金星环
    const skyHalo = new THREE.Mesh(
      new THREE.TorusGeometry(6.75, 0.055, 8, 60),
      flatMat(PAL.goldBright, { emissive: 0x855e18, emissiveIntensity: 0.55 })
    );
    skyHalo.rotation.x = Math.PI / 2;
    skyHalo.position.y = -0.35;
    this.floatingSpinners.push(skyHalo);

    this.floatingGroup.add(rockCone, deck, innerArena, accentRing, skyHalo);

    // 景区的放大版标志性地标置于北侧高台，留出开阔浮空对战广场
    const heroLandmark = buildTerritoryLandmark(territory.id, 1.48);
    heroLandmark.position.set(0, 0.08, -2.9);
    this.floatingGroup.add(heroLandmark);

    // 浮空小场景顶部主名牌
    const titleSprite = makeTibetanLabelSprite(`${territory.name} · 浮空小场景`, territory.subtitle, territory.color);
    titleSprite.scale.set(2.95, 0.82, 1);
    titleSprite.position.set(0, 3.6, -2.8);
    this.floatingGroup.add(titleSprite);

    // 四周灯笼、桃树与漂浮祥云
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const deco = i % 2 === 0 ? makePeachTree(0.95) : makeTibetanLantern(0, 0, 0);
      deco.position.set(Math.cos(a) * 4.85, 0.06, Math.sin(a) * 4.85);
      this.floatingGroup.add(deco);

      const cl = makeCloud(1.1);
      cl.position.set(Math.cos(a) * 7.2, -0.8 + (i % 2) * 1.4, Math.sin(a) * 7.2);
      this.floatingGroup.add(cl);
    }
  }

  // -------------------- 切换景区浮空小场景 / 返回服务大厅 --------------------
  enterTerritory(territoryId) {
    const ter = TERRITORIES.find((t) => t.id === territoryId);
    if (!ter) return;
    this.activeTerritoryId = ter.id;
    this._buildFloatingArena(ter);
    this.lobbyGroup.visible = false;
    this.floatingGroup.visible = true;
    this._clearProjectiles();

    // 将玩家与部分小人重新排布于当前浮空小场景内展开激战
    const aliveList = this.agents.filter((a) => a.alive);
    aliveList.forEach((ag, idx) => {
      const inArena = ag.isPlayer || ag.homeTerritory === ter.id || idx % 2 === 0;
      ag.inFloatingView = inArena;
      ag.mesh.root.visible = inArena;
      if (inArena) {
        const ang = (idx / Math.max(1, aliveList.length)) * Math.PI * 2;
        const rad = ag.isPlayer ? 1.5 : 2.3 + (idx % 3) * 0.85;
        ag.floatPos.set(Math.cos(ang) * rad, 0.08, Math.sin(ang) * rad + 0.7);
      }
    });

    if (this.callbacks.onTerritoryChange) this.callbacks.onTerritoryChange(ter);
  }

  returnToLobby() {
    this.activeTerritoryId = null;
    this.lobbyGroup.visible = true;
    this.floatingGroup.visible = false;
    this._clearProjectiles();
    this.agents.forEach((ag) => {
      ag.inFloatingView = false;
      ag.mesh.root.visible = ag.alive;
    });
    if (this.callbacks.onTerritoryChange) this.callbacks.onTerritoryChange(null);
  }

  // -------------------- 启动 / 重开 2 分钟五阵营生存争霸赛 --------------------
  startMatch(selectedIpId = this.playerIpId) {
    this.playerIpId = selectedIpId;
    this.timeLeft = this.matchDuration;
    this.matchActive = true;
    this.matchEnded = false;
    this.playerKOs = 0;

    // 清理旧角色与抛射物
    while (this.actorsGroup.children.length > 0) this.actorsGroup.remove(this.actorsGroup.children[0]);
    this._clearProjectiles();
    this.agents = [];

    // 5 个 IP 角色，每个阵营 5 只小人（共 25 只！），初始分布在五大景区地盘与中央服务大厅
    const perFaction = 5;
    IP_ROSTER.forEach((ipCfg, fIdx) => {
      const homeTer = TERRITORIES[fIdx % TERRITORIES.length];
      for (let k = 0; k < perFaction; k++) {
        const isPlayer = ipCfg.id === this.playerIpId && k === 0;
        const mesh = buildIPCharacterMesh(ipCfg.id);
        this.actorsGroup.add(mesh.root);

        const ang = (k / perFaction) * Math.PI * 2 + fIdx * 0.6;
        const spawnX = isPlayer ? 0 : homeTer.pos.x + Math.cos(ang) * 1.45;
        const spawnZ = isPlayer ? 0.9 : homeTer.pos.z + Math.sin(ang) * 1.45;

        const agent = {
          uid: `${ipCfg.id}_${k}`,
          ipId: ipCfg.id,
          cfg: ipCfg,
          isPlayer,
          alive: true,
          hp: 240,
          maxHp: 240,
          homeTerritory: homeTer.id,
          pos: new THREE.Vector3(spawnX, 0.12, spawnZ),
          floatPos: new THREE.Vector3(Math.cos(ang) * 2.6, 0.08, Math.sin(ang) * 2.6 + 0.6),
          vel: new THREE.Vector3(),
          yaw: Math.random() * Math.PI * 2,
          walkPhase: Math.random() * 6,
          attackTimer: 0,
          attackAnimT: 0,
          chargeT: 0,
          chargeDir: new THREE.Vector3(0, 0, 1),
          chargeHitSet: new Set(),
          hitFlashT: 0,
          aiThinkT: 0.3 + Math.random() * 1.2,
          aiGoal: new THREE.Vector3(spawnX, 0.12, spawnZ),
          inFloatingView: false,
          mesh
        };

        mesh.playerRing.visible = isPlayer;
        mesh.playerArrow.visible = isPlayer;
        mesh.root.position.copy(agent.pos);
        this.agents.push(agent);
      }
    });

    if (this.activeTerritoryId) {
      this.enterTerritory(this.activeTerritoryId);
    }
    this._emitHudUpdate();
  }

  // 切换玩家操控的 IP 小人（若当前阵营有存活小人则立即接管！）
  selectPlayerIP(ipId) {
    this.playerIpId = ipId;
    const prev = this.agents.find((a) => a.isPlayer);
    if (prev) {
      prev.isPlayer = false;
      prev.mesh.playerRing.visible = false;
      prev.mesh.playerArrow.visible = false;
    }

    const candidate = this.agents.find((a) => a.alive && a.ipId === ipId);
    if (candidate) {
      candidate.isPlayer = true;
      candidate.mesh.playerRing.visible = true;
      candidate.mesh.playerArrow.visible = true;
      if (this.activeTerritoryId && !candidate.inFloatingView) {
        candidate.inFloatingView = true;
        candidate.mesh.root.visible = true;
        candidate.floatPos.set(0, 0.08, 1.4);
      }
    } else if (!this.matchActive || this.matchEnded) {
      this.startMatch(ipId);
      return;
    }
    this._emitHudUpdate();
  }

  getPlayerAgent() {
    return this.agents.find((a) => a.isPlayer && a.alive) || null;
  }

  getActivePos(agent) {
    return this.activeTerritoryId ? agent.floatPos : agent.pos;
  }

  // -------------------- 触发玩家或 AI 的五大专属攻击动画与技能 --------------------
  triggerPlayerAttack() {
    const p = this.getPlayerAgent();
    if (!p || !this.matchActive || this.matchEnded) return false;
    return this._performAttack(p, null);
  }

  _performAttack(attacker, targetAgent) {
    if (!attacker.alive || attacker.attackTimer > 0) return false;

    const pos = this.getActivePos(attacker);
    const dir = new THREE.Vector3(Math.sin(attacker.yaw), 0, Math.cos(attacker.yaw));

    // 自动微瞄准前方最近敌方 IP 小人（提升爽快手感！）
    let aimTarget = targetAgent;
    if (!aimTarget && attacker.isPlayer) {
      let bestDist = attacker.cfg.range + 2.2;
      for (const other of this.agents) {
        if (!other.alive || other.ipId === attacker.ipId) continue;
        if (this.activeTerritoryId && !other.inFloatingView) continue;
        const d = pos.distanceTo(this.getActivePos(other));
        if (d < bestDist) {
          bestDist = d;
          aimTarget = other;
        }
      }
    }
    if (aimTarget) {
      const tp = this.getActivePos(aimTarget);
      dir.set(tp.x - pos.x, 0, tp.z - pos.z);
      if (dir.lengthSq() > 0.001) {
        dir.normalize();
        attacker.yaw = Math.atan2(dir.x, dir.z);
      }
    }

    attacker.attackTimer = attacker.isPlayer ? attacker.cfg.cooldown : attacker.cfg.cooldown * 2.1;
    attacker.attackAnimT = 0.42;
    const dmg = attacker.isPlayer ? Math.round(attacker.cfg.damage * 1.45) : Math.round(attacker.cfg.damage * 0.72);

    // 1) 牦牛：蛮牛顶人（低头冲锋 + 金色冲击波）
    if (attacker.ipId === "yak") {
      attacker.chargeT = 0.34;
      attacker.chargeDmg = dmg;
      attacker.chargeDir.copy(dir);
      attacker.chargeHitSet.clear();
      this._spawnBurst(pos.clone().add(new THREE.Vector3(0, 0.35, 0)), 0xf5d682, 8);
      return true;
    }

    // 2) 白鹿：扔桃花瓣（三连扇形花瓣疾风）
    if (attacker.ipId === "deer") {
      [-0.24, 0, 0.24].forEach((spread) => {
        const d = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
        this._spawnProjectile(attacker, "petal", pos, d, 9.2, 0.55, dmg);
      });
      return true;
    }

    // 3) 猴子：扔酒坛 / 4) 雪豹：桃花酥砸人 / 5) 灰林麝：草药包砸人
    const projType =
      attacker.ipId === "monkey" ? "wine" : attacker.ipId === "leopard" ? "pastry" : "herb";
    this._spawnProjectile(attacker, projType, pos, dir, 7.6, 3.6, dmg);
    return true;
  }

  _spawnProjectile(owner, type, startPos, dir, speed, arcVy, damage) {
    const mesh = buildProjectileMesh(type);
    const p = startPos.clone().add(new THREE.Vector3(dir.x * 0.4, 0.62, dir.z * 0.4));
    mesh.position.copy(p);
    this.fxGroup.add(mesh);
    this.projectiles.push({
      owner,
      type,
      pos: p,
      vel: new THREE.Vector3(dir.x * speed, arcVy, dir.z * speed),
      gravity: type === "petal" ? 0.6 : 11.5,
      damage,
      life: 1.35,
      inFloating: Boolean(this.activeTerritoryId),
      mesh
    });
  }

  _spawnBurst(pos, colorHex, count = 10, ring = false) {
    const geo = new THREE.OctahedronGeometry(0.08, 0);
    const mat = flatMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.45 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      this.fxGroup.add(m);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.8;
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(a) * spd, 1.8 + Math.random() * 2.4, Math.sin(a) * spd),
        life: 0.42 + Math.random() * 0.28,
        maxLife: 0.7,
        isRing: false
      });
    }
    if (ring) {
      const rm = new THREE.Mesh(
        new THREE.RingGeometry(0.15, 0.34, 20),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      rm.rotation.x = -Math.PI / 2;
      rm.position.set(pos.x, Math.max(0.12, pos.y - 0.25), pos.z);
      this.fxGroup.add(rm);
      this.particles.push({
        mesh: rm,
        vel: new THREE.Vector3(),
        life: 0.45,
        maxLife: 0.45,
        isRing: true
      });
    }
  }

  _applyHit(attacker, victim, damage, knockDir, burstColor) {
    if (!victim.alive) return;
    victim.hp = Math.max(0, victim.hp - damage);
    victim.hitFlashT = 0.22;
    victim.vel.x += knockDir.x * 4.2;
    victim.vel.z += knockDir.z * 4.2;

    const vp = this.getActivePos(victim);
    this._spawnBurst(vp.clone().add(new THREE.Vector3(0, 0.55, 0)), burstColor, 10, true);

    // 更新头顶血条比例
    const ratio = Math.max(0.001, victim.hp / victim.maxHp);
    victim.mesh.hpFill.scale.x = ratio;
    victim.mesh.hpFill.position.x = -0.31 * (1 - ratio);

    if (victim.hp <= 0) {
      victim.alive = false;
      victim.mesh.root.visible = false;
      this._spawnBurst(vp.clone().add(new THREE.Vector3(0, 0.65, 0)), 0xf7df9c, 16, true);
      if (attacker && attacker.isPlayer) this.playerKOs++;

      // 若玩家控制的小人阵亡，自动切换控制本阵营下一名存活队友
      if (victim.isPlayer) {
        victim.isPlayer = false;
        const nextMate = this.agents.find((a) => a.alive && a.ipId === victim.ipId);
        if (nextMate) {
          nextMate.isPlayer = true;
          nextMate.mesh.playerRing.visible = true;
          nextMate.mesh.playerArrow.visible = true;
          if (this.activeTerritoryId && !nextMate.inFloatingView) {
            nextMate.inFloatingView = true;
            nextMate.mesh.root.visible = true;
            nextMate.floatPos.set(0, 0.08, 1.4);
          }
        }
      }
      this._emitHudUpdate();
      this._checkEarlyWinner();
    }
  }

  _clearProjectiles() {
    this.projectiles.forEach((pr) => this.fxGroup.remove(pr.mesh));
    this.projectiles = [];
    this.particles.forEach((pt) => this.fxGroup.remove(pt.mesh));
    this.particles = [];
  }

  getSurvivorCounts() {
    const counts = {};
    IP_ROSTER.forEach((ip) => (counts[ip.id] = 0));
    this.agents.forEach((a) => {
      if (a.alive) counts[a.ipId]++;
    });
    return counts;
  }

  _checkEarlyWinner() {
    if (!this.matchActive || this.matchEnded) return;
    const counts = this.getSurvivorCounts();
    const aliveFactions = IP_ROSTER.filter((ip) => counts[ip.id] > 0);
    if (aliveFactions.length <= 1) {
      this._finishMatch();
    }
  }

  _finishMatch() {
    if (this.matchEnded) return;
    this.matchActive = false;
    this.matchEnded = true;
    const counts = this.getSurvivorCounts();
    const ranking = [...IP_ROSTER]
      .map((ip) => ({ ...ip, aliveCount: counts[ip.id] || 0 }))
      .sort((a, b) => b.aliveCount - a.aliveCount);
    if (this.callbacks.onMatchEnd) {
      this.callbacks.onMatchEnd({
        winner: ranking[0],
        ranking,
        playerKOs: this.playerKOs,
        playerIpId: this.playerIpId
      });
    }
  }

  _emitHudUpdate() {
    if (this.callbacks.onHudUpdate) {
      this.callbacks.onHudUpdate({
        timeLeft: Math.max(0, Math.ceil(this.timeLeft)),
        counts: this.getSurvivorCounts(),
        playerIpId: this.playerIpId,
        playerKOs: this.playerKOs,
        activeTerritoryId: this.activeTerritoryId,
        matchActive: this.matchActive
      });
    }
  }

  // -------------------- 每帧主更新循环 --------------------
  update(elapsed, dt, camera) {
    if (!this.root.visible) return;

    // 1) 场景环境动效（水波、经幡、云朵、飞机、传送门脉冲）
    if (!this.activeTerritoryId) {
      const posAttr = this.waterGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        posAttr.setZ(i, this.waterOrigZ[i] + Math.sin(vx * 0.9 + elapsed * 2.1) * 0.05 + Math.cos(vy * 0.95 - elapsed * 1.7) * 0.04);
      }
      posAttr.needsUpdate = true;

      this.lobbyFlags.forEach((f) => {
        f.rotation.x = Math.sin(elapsed * 4.5 + f.userData.phase) * 0.28;
      });
      if (this.moatBoats) {
        this.moatBoats.forEach((b) => {
          const ang = elapsed * 0.32 + b.offset;
          const r = 2.56;
          b.mesh.position.set(Math.cos(ang) * r, 0.09 + Math.sin(elapsed * 2.6 + b.offset) * 0.015, Math.sin(ang) * r);
          b.mesh.rotation.y = -ang + Math.PI / 2;
        });
      }
      if (this.prayerWheels) {
        this.prayerWheels.forEach((w, idx) => {
          w.rotation.y = elapsed * 1.9 + idx * 0.45;
        });
      }
      if (this.sangSmokePuffs) {
        this.sangSmokePuffs.forEach((p) => {
          const t = (elapsed * 0.38 + p.userData.offset) % 1;
          p.position.set(
            Math.sin(elapsed * 1.4 + p.userData.phase) * (0.04 + t * 0.14),
            0.62 + t * 0.92,
            Math.cos(elapsed * 1.1 + p.userData.phase) * (0.03 + t * 0.1)
          );
          const sc = 0.55 + t * 1.15;
          p.scale.setScalar(sc);
          p.material.opacity = Math.sin(t * Math.PI) * 0.58;
        });
      }
      this.lobbyClouds.forEach((c, idx) => {
        c.mesh.position.x = c.bx + Math.sin(elapsed * 0.35 + idx * 1.8) * 0.65;
        c.mesh.position.y = c.by + Math.cos(elapsed * 0.7 + idx) * 0.1;
      });
      this.portalRings.forEach((r, idx) => {
        const s = 0.97 + Math.sin(elapsed * 3.0 + idx) * 0.045;
        r.scale.setScalar(s);
      });
      this.airplanes.forEach((pl, i) => {
        const a = (i === 0 ? 1 : -0.82) * elapsed * 0.45 + i * 2.4;
        const rx = i === 0 ? 7.8 : 6.4;
        const rz = i === 0 ? 5.6 : 4.6;
        pl.position.set(Math.cos(a) * rx, 4.3 + Math.sin(elapsed * 1.8 + i) * 0.18, Math.sin(a) * rz);
        pl.rotation.y = -a + (i === 1 ? Math.PI : 0);
        pl.rotation.z = i === 0 ? 0.2 : -0.2;
      });
    } else {
      this.floatingSpinners.forEach((sp) => (sp.rotation.z = elapsed * 0.32));
    }

    // 2) 2 分钟倒计时推进
    if (this.matchActive && !this.matchEnded) {
      const prevSec = Math.ceil(this.timeLeft);
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (Math.ceil(this.timeLeft) !== prevSec) {
        this._emitHudUpdate();
      }
      if (this.timeLeft <= 0) {
        this._finishMatch();
      }
    }

    // 3) 更新全部存活 IP 小人（玩家操控 + AI 自主漫游/对攻）
    const boundX = this.activeTerritoryId ? 4.85 : 8.45;
    const boundZ = this.activeTerritoryId ? 4.85 : 6.55;

    for (const ag of this.agents) {
      if (!ag.alive) continue;
      if (this.activeTerritoryId && !ag.inFloatingView) continue;

      const pos = this.getActivePos(ag);
      ag.attackTimer = Math.max(0, ag.attackTimer - dt);
      ag.attackAnimT = Math.max(0, ag.attackAnimT - dt);
      ag.hitFlashT = Math.max(0, ag.hitFlashT - dt);

      let moveX = 0;
      let moveZ = 0;

      // 牦牛冲锋状态（蛮牛顶人！）
      if (ag.chargeT > 0) {
        ag.chargeT = Math.max(0, ag.chargeT - dt);
        pos.x += ag.chargeDir.x * 11.2 * dt;
        pos.z += ag.chargeDir.z * 11.2 * dt;
        // 冲锋碰撞检测
        for (const other of this.agents) {
          if (!other.alive || other.ipId === ag.ipId || ag.chargeHitSet.has(other.uid)) continue;
          if (this.activeTerritoryId && !other.inFloatingView) continue;
          if (pos.distanceTo(this.getActivePos(other)) < 0.92) {
            ag.chargeHitSet.add(other.uid);
            this._applyHit(ag, other, ag.chargeDmg || ag.cfg.damage, ag.chargeDir, 0xf7df9c);
          }
        }
      } else if (ag.isPlayer) {
        // 玩家输入（键盘 + 屏内摇杆，按当前镜头朝向自动对齐移动方向！）
        let ix = this.inputVec.x;
        let iz = this.inputVec.z;
        if (this.keysDown.has("KeyW") || this.keysDown.has("ArrowUp")) iz -= 1;
        if (this.keysDown.has("KeyS") || this.keysDown.has("ArrowDown")) iz += 1;
        if (this.keysDown.has("KeyA") || this.keysDown.has("ArrowLeft")) ix -= 1;
        if (this.keysDown.has("KeyD") || this.keysDown.has("ArrowRight")) ix += 1;

        if (Math.hypot(ix, iz) > 0.05) {
          const camDir = new THREE.Vector3();
          camera.getWorldDirection(camDir);
          camDir.y = 0;
          if (camDir.lengthSq() < 0.001) camDir.set(0, 0, -1);
          camDir.normalize();
          const camRight = new THREE.Vector3(-camDir.z, 0, camDir.x);
          const worldMove = new THREE.Vector3()
            .addScaledVector(camRight, ix)
            .addScaledVector(camDir, -iz)
            .normalize();
          moveX = worldMove.x;
          moveZ = worldMove.z;
        }
      } else if (this.matchActive) {
        // AI 寻敌与漫游战斗逻辑
        ag.aiThinkT -= dt;
        let nearestEnemy = null;
        let nearestDist = 7.5;
        for (const other of this.agents) {
          if (!other.alive || other.ipId === ag.ipId) continue;
          if (this.activeTerritoryId && !other.inFloatingView) continue;
          const d = pos.distanceTo(this.getActivePos(other));
          if (d < nearestDist) {
            nearestDist = d;
            nearestEnemy = other;
          }
        }

        if (nearestEnemy) {
          const ep = this.getActivePos(nearestEnemy);
          const dx = ep.x - pos.x;
          const dz = ep.z - pos.z;
          const idealDist = ag.ipId === "yak" ? 1.9 : 4.2;
          if (nearestDist > idealDist) {
            moveX = dx / Math.max(0.01, nearestDist);
            moveZ = dz / Math.max(0.01, nearestDist);
          } else if (nearestDist < idealDist * 0.55) {
            moveX = -dx / Math.max(0.01, nearestDist);
            moveZ = -dz / Math.max(0.01, nearestDist);
          }
          if (nearestDist <= ag.cfg.range && ag.attackTimer <= 0 && Math.random() < dt * 0.72) {
            this._performAttack(ag, nearestEnemy);
          }
        } else {
          if (ag.aiThinkT <= 0) {
            ag.aiThinkT = 1.6 + Math.random() * 2.2;
            const ter = TERRITORIES[Math.floor(Math.random() * TERRITORIES.length)];
            if (this.activeTerritoryId) {
              const a = Math.random() * Math.PI * 2;
              ag.aiGoal.set(Math.cos(a) * 3.4, 0.08, Math.sin(a) * 3.4 + 0.4);
            } else {
              ag.aiGoal.set(ter.pos.x + (Math.random() - 0.5) * 3.2, 0.12, ter.pos.z + (Math.random() - 0.5) * 3.2);
            }
          }
          const dx = ag.aiGoal.x - pos.x;
          const dz = ag.aiGoal.z - pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.45) {
            moveX = (dx / d) * 0.72;
            moveZ = (dz / d) * 0.72;
          }
        }
      }

      // 应用移动、击退速度与边界钳制
      const spd = ag.cfg.speed * (ag.isPlayer ? 1.15 : 0.78);
      pos.x += (moveX * spd + ag.vel.x) * dt;
      pos.z += (moveZ * spd + ag.vel.z) * dt;
      ag.vel.multiplyScalar(Math.exp(-dt * 8));

      // 保持小人在浮岛范围内
      if (this.activeTerritoryId) {
        const distC = Math.hypot(pos.x, pos.z);
        if (distC > boundX) {
          pos.x = (pos.x / distC) * boundX;
          pos.z = (pos.z / distC) * boundX;
        }
      } else {
        const ellip = (pos.x * pos.x) / (boundX * boundX) + (pos.z * pos.z) / (boundZ * boundZ);
        if (ellip > 1) {
          const s = 1 / Math.sqrt(ellip);
          pos.x *= s;
          pos.z *= s;
        }
      }

      // 朝向与软萌走跑弹跳动画
      const movingMag = Math.hypot(moveX, moveZ);
      if (movingMag > 0.05 && ag.chargeT <= 0) {
        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - ag.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ag.yaw += diff * Math.min(1, dt * 12);
        ag.walkPhase += dt * 12;
      }

      ag.mesh.root.position.copy(pos);
      ag.mesh.rig.rotation.y = ag.yaw;

      // 腿脚摆动 + 身体弹性跳动
      const swing = movingMag > 0.05 ? Math.sin(ag.walkPhase) * 0.55 : 0;
      ag.mesh.leftLeg.rotation.x = swing;
      ag.mesh.rightLeg.rotation.x = -swing;
      ag.mesh.rig.position.y = movingMag > 0.05 ? Math.abs(Math.sin(ag.walkPhase)) * 0.09 : Math.sin(elapsed * 2.8 + ag.walkPhase) * 0.025;
      ag.mesh.tailGroup.rotation.y = Math.sin(elapsed * 5.2 + ag.walkPhase) * 0.25;

      // 五大角色专属攻击肢体动作！
      if (ag.chargeT > 0) {
        // 牦牛低头弯角前倾冲撞
        ag.mesh.headGroup.rotation.x = 0.62;
        ag.mesh.rig.rotation.x = 0.22;
        ag.mesh.leftArm.rotation.x = 0.8;
        ag.mesh.rightArm.rotation.x = 0.8;
      } else if (ag.attackAnimT > 0) {
        const p = 1 - ag.attackAnimT / 0.42;
        ag.mesh.headGroup.rotation.x = 0;
        ag.mesh.rig.rotation.x = 0;
        if (ag.ipId === "muskdeer") {
          // 灰林麝张开藏袍洒草药包
          ag.mesh.leftArm.rotation.z = -1.1 * Math.sin(p * Math.PI);
          ag.mesh.rightArm.rotation.z = 1.1 * Math.sin(p * Math.PI);
        } else if (ag.ipId === "deer" || ag.ipId === "leopard") {
          // 白鹿/雪豹轻跃旋身抛掷
          ag.mesh.rig.position.y += Math.sin(p * Math.PI) * 0.28;
          ag.mesh.rightArm.rotation.x = -2.1 * Math.sin(p * Math.PI);
        } else {
          // 猴子大力甩臂扔酒坛
          ag.mesh.rightArm.rotation.x = -2.3 * Math.sin(p * Math.PI);
          ag.mesh.leftArm.rotation.x = 0.6 * Math.sin(p * Math.PI);
        }
      } else {
        ag.mesh.headGroup.rotation.x = 0;
        ag.mesh.rig.rotation.x = 0;
        ag.mesh.leftArm.rotation.z = 0;
        ag.mesh.rightArm.rotation.z = 0;
        ag.mesh.leftArm.rotation.x = -swing * 0.65;
        ag.mesh.rightArm.rotation.x = swing * 0.65;
      }

      // 受击闪白/红反馈
      const flash = ag.hitFlashT > 0 ? 0.55 : 0;
      ag.mesh.hitFlashMeshes.forEach((m) => {
        if (m.material && m.material.emissive) {
          m.material.emissive.setHex(flash > 0 ? 0xff4433 : 0x000000);
          m.material.emissiveIntensity = flash;
        }
      });

      // 血条与玩家金箭头始终面向镜头
      ag.mesh.hpGroup.lookAt(camera.position);
      if (ag.isPlayer) {
        ag.mesh.playerArrow.position.y = 1.72 + Math.sin(elapsed * 5.2) * 0.1;
        ag.mesh.playerArrow.rotation.y = elapsed * 2.4;
      }
    }

    // 4) 更新抛射物飞行与命中特效
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.vel.y -= pr.gravity * dt;
      pr.pos.addScaledVector(pr.vel, dt);
      pr.mesh.position.copy(pr.pos);
      pr.mesh.rotation.x += dt * 9;
      pr.mesh.rotation.y += dt * 7;

      const burstColor =
        pr.type === "wine"
          ? 0xf4c455
          : pr.type === "pastry"
            ? 0xf59bb4
            : pr.type === "herb"
              ? 0x4cd97b
              : 0xffb3c8;

      let hit = false;
      for (const ag of this.agents) {
        if (!ag.alive || ag.ipId === pr.owner.ipId) continue;
        if (this.activeTerritoryId && !ag.inFloatingView) continue;
        const ap = this.getActivePos(ag);
        const dist = Math.hypot(pr.pos.x - ap.x, pr.pos.z - ap.z);
        if (dist < 0.65 && Math.abs(pr.pos.y - (ap.y + 0.55)) < 0.85) {
          const kd = new THREE.Vector3(pr.vel.x, 0, pr.vel.z).normalize();
          this._applyHit(pr.owner, ag, pr.damage, kd, burstColor);
          hit = true;
          break;
        }
      }

      if (hit || pr.life <= 0 || pr.pos.y <= 0.12) {
        if (!hit && pr.pos.y <= 0.12) {
          this._spawnBurst(pr.pos.clone(), burstColor, 7, pr.type !== "petal");
        }
        this.fxGroup.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    // 5) 更新粒子爆炸与冲击波光环
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      const ratio = Math.max(0, pt.life / pt.maxLife);
      if (pt.isRing) {
        const sc = 1 + (1 - ratio) * 3.4;
        pt.mesh.scale.setScalar(sc);
        pt.mesh.material.opacity = ratio * 0.85;
      } else {
        pt.vel.y -= 9.2 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.mesh.scale.setScalar(Math.max(0.01, ratio));
      }
      if (pt.life <= 0) {
        this.fxGroup.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }
  }
}
