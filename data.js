// 林芝巴宜十景 AR 互动演示数据（坐标精确对齐 林芝巴宜_版画相框坐标表.json 4500x3000）
export const CANVAS_REF = { width: 4500, height: 3000 };

export const SPOTS = [
  {
    id: 1,
    key: "kading",
    code: "01",
    name: "卡定沟",
    subtitle: "天佛瀑布 · 峡谷奇观",
    grade: "4A",
    elev: "3020 m",
    elevMeters: 3020,
    lat: 29.622,
    lon: 94.165,
    videoCueSec: 8,
    season: "全年皆宜 · 5–10月水量最盛",
    accent: "#1F6E8C",
    accentName: "石青蓝",
    diorama: "kading",
    photo: "./assets/photos/01_kading.webp",
    video: "/media/scenic/kading.mp4",
    rect: { x: 81, y: 1026, width: 702, height: 1248 },
    badgeTag: "G318 入城首站",
    tabs: [
      {
        label: "核心胜景",
        title: "落差近200米 · 天佛瀑布奇崖",
        body: "卡定沟系典型花岗岩峡谷，崖壁天然浮现大佛、观音、护法等藏地意象，飞瀑从绝壁凌空倾泻，水雾在日光下常现七彩虹霓。"
      },
      {
        label: "地理海拔",
        title: "海拔 3020m · 距八一镇 24km",
        body: "紧邻 G318 国道北侧，通达性最佳，适合初抵林芝的游客作为轻徒步适应站，栈道平缓易行。"
      },
      {
        label: "藏地人文",
        title: "卡定藏语意为「天上人间」",
        body: "山壁古松苍翠、经幡随风轻扬，岩刻与自然地貌交融，是藏东南山水信仰与峡谷生态的缩影。"
      },
      {
        label: "游览贴士",
        title: "建议游览 1.5 小时 · 上午顺光",
        body: "瀑布观景台水雾较细密，AR 实景拍照建议开启护镜模式；可顺路串联千年核桃王与尼洋阁。"
      }
    ]
  },
  {
    id: 2,
    key: "cuomu",
    code: "02",
    name: "措木及日",
    subtitle: "冰碛圣湖 · 观音眼泪",
    grade: "4A",
    elev: "4100 m",
    elevMeters: 4100,
    lat: 29.800,
    lon: 94.420,
    videoCueSec: 18,
    season: "5–6月杜鹃 · 10月彩林映雪",
    accent: "#B23A2E",
    accentName: "朱砂红",
    diorama: "cuomu",
    photo: "./assets/photos/02_cuomu.jpg",
    video: "/media/scenic/cuomu.mp4",
    rect: { x: 963, y: 72, width: 1197, height: 672 },
    badgeTag: "高山冰碛湖",
    tabs: [
      {
        label: "核心胜景",
        title: "海拔4100m 碧蓝冰碛圣湖",
        body: "湖水清澈如绿松石镶嵌群峰之间，四周原始云杉与冷杉林带环抱，倒映连绵雪岭与藏地流云。"
      },
      {
        label: "地理海拔",
        title: "垂直植被带谱浓缩样本",
        body: "从八一镇沿山谷盘升 1100 米，可一次性穿行河谷灌丛、针叶林海、高山杜鹃与冰川湖泊景观。"
      },
      {
        label: "藏地人文",
        title: "藏语意为「观音的眼睛」",
        body: "湖畔玛尼堆与五彩经幡寄托祈福祝愿，清晨湖面薄雾缭绕，最具静谧神圣的雪域秘境气质。"
      },
      {
        label: "游览贴士",
        title: "注意高原保暖 · 慢步环湖",
        body: "景区海拔较市区偏高，建议备防风外套；沿湖木栈道拍摄雪山倒影出片率极高。"
      }
    ]
  },
  {
    id: 3,
    key: "walnut",
    code: "03",
    name: "千年核桃王",
    subtitle: "古木长寿 · 吉尼斯桃林",
    grade: "3A",
    elev: "2990 m",
    elevMeters: 2990,
    lat: 29.660,
    lon: 94.345,
    videoCueSec: 26,
    season: "4月绿荫 · 9–10月丰收季",
    accent: "#B8472A",
    accentName: "朱砂赭",
    diorama: "walnut",
    photo: "./assets/photos/03_walnut.jpg",
    video: "/media/scenic/walnut.mp4",
    rect: { x: 855, y: 1509, width: 828, height: 465 },
    badgeTag: "两千年古树",
    tabs: [
      {
        label: "核心胜景",
        title: "树龄逾2000年 · 苍劲巨冠核桃王",
        body: "位于八一镇公众村，古核桃树群列入吉尼斯纪录，其中核桃王需数人合抱，枝繁叶茂至今仍年年挂果。"
      },
      {
        label: "地理海拔",
        title: "海拔 2990m · 尼洋河谷沃土",
        body: "温和湿润的尼洋河谷小气候孕育出高原罕见的古木群落，与林芝巨柏、野桃同属时间尺度母题。"
      },
      {
        label: "藏地人文",
        title: "工布农耕长寿祈愿象征",
        body: "核桃在林芝既是珍贵风物特产，亦象征生生不息与福寿绵长，周边保留古朴藏式农家庭院。"
      },
      {
        label: "游览贴士",
        title: "市区近郊 · 亲子研学优选",
        body: "距巴宜中心城仅十余分钟车程，适合与尼洋阁安排半日人文慢游。"
      }
    ]
  },
  {
    id: 4,
    key: "niyangge",
    code: "04",
    name: "尼洋阁",
    subtitle: "藏东南文化遗产博物馆",
    grade: "3A",
    elev: "2985 m",
    elevMeters: 2985,
    lat: 29.640,
    lon: 94.382,
    videoCueSec: 2,
    season: "四季皆宜 · 文博展陈核心",
    accent: "#AD362D",
    accentName: "藏宫红",
    diorama: "niyangge",
    photo: "./assets/photos/04_niyangge.jpg",
    video: "/media/scenic/niyangge.mp4",
    rect: { x: 972, y: 2079, width: 932, height: 525 },
    badgeTag: "★ AR 示范主地标",
    tabs: [
      {
        label: "核心胜景",
        title: "藏式高阁飞檐 · 俯瞰尼洋河湾",
        body: "主阁高 36.9 米，融合传统藏式碉楼与古典飞檐美学，登临顶层可将尼洋河湿地、雪山与八一城景尽收眼底。"
      },
      {
        label: "藏地人文",
        title: "西藏首座非遗与民俗大观",
        body: "馆内系统展陈工布藏族、门巴族、珞巴族与僜人服饰、唐卡、藏医药、古建筑构件与传统手工艺。"
      },
      {
        label: "地理海拔",
        title: "海拔 2985m · 巴宜文化中轴",
        body: "坐落巴吉村尼洋河畔，衔接世界柏树王与雅尼湿地，是林芝文旅文创首发与数字导览核心锚点。"
      },
      {
        label: "游览贴士",
        title: "推荐深度听讲 · 体验 AR 盖章",
        body: "馆内适合避雨与文化深度打卡，一层文创空间可体验林芝活字印章与藏式版画折页 AR 互动。"
      }
    ]
  },
  {
    id: 5,
    key: "cypress",
    code: "05",
    name: "世界柏树王",
    subtitle: "2500年巨柏 · 圣树灵境",
    grade: "4A",
    elev: "3000 m",
    elevMeters: 3000,
    lat: 29.622,
    lon: 94.405,
    videoCueSec: 34,
    season: "四季常青 · 晨雾光影极佳",
    accent: "#1F5E8A",
    accentName: "天青蓝",
    diorama: "cypress",
    photo: "./assets/photos/05_cypress.webp",
    video: "/media/scenic/cypress.mp4",
    rect: { x: 2214, y: 339, width: 650, height: 975 },
    badgeTag: "国家一级保护",
    tabs: [
      {
        label: "核心胜景",
        title: "高约57米 · 2500岁神树巨柏王",
        body: "园内散生数百株千年雅鲁藏布柏木，中央「世界柏树王」胸径近 6 米，十二人方能合抱，气势磅礴。"
      },
      {
        label: "藏地人文",
        title: "苯教祖师生命树 · 经幡绕林",
        body: "当地藏民尊其为神树，绕树祈福、悬挂五色风马旗，感受人与古树跨越两千年的共生敬畏。"
      },
      {
        label: "地理海拔",
        title: "海拔 3000m · 生态合规红线",
        body: "巨柏为西藏特有国家一级保护植物，游览须沿指定木栈道观瞻，严禁攀折或采拾种子。"
      },
      {
        label: "游览贴士",
        title: "距尼洋阁仅 5 分钟车程",
        body: "建议上午逆光拍摄透过巨柏枝叶的丁达尔光束，与嘎拉桃花村顺路连游。"
      }
    ]
  },
  {
    id: 6,
    key: "gala",
    code: "06",
    name: "嘎拉桃花村",
    subtitle: "西藏桃花第一村 · 主会场",
    grade: "4A",
    elev: "2970 m",
    elevMeters: 2970,
    lat: 29.604,
    lon: 94.442,
    videoCueSec: 44,
    season: "3月下旬–4月中旬 盛花期",
    accent: "#D96B88",
    accentName: "林芝桃粉",
    diorama: "gala",
    photo: "./assets/photos/06_gala.png",
    video: "/media/scenic/gala.mp4",
    rect: { x: 2133, y: 1413, width: 773, height: 435 },
    badgeTag: "★ 桃花节主会场",
    tabs: [
      {
        label: "核心胜景",
        title: "1253棵百年野桃 · 粉雪映青稞",
        body: "三面环山、尼洋河绕村流过，千余株野生光核桃古树与翠绿麦田、金色油菜、远方雪峰共绘「雪域江南」。"
      },
      {
        label: "地理海拔",
        title: "海拔 2970m · 气候温润宜人",
        body: "坐落巴宜区真巴村，距八一镇约 10 公里，是林芝国际桃花旅游文化节永久主会场。"
      },
      {
        label: "藏地人文",
        title: "工布响箭 · 锅庄舞与桃源村落",
        body: "春季花节期间可体验非遗工布响箭、身着藏装在古桃树下漫步，通过 AR 花卉技术更可实现「四季赏桃花」。"
      },
      {
        label: "游览贴士",
        title: "登高观景台俯瞰百亩花海",
        body: "村内高处木栈道可同框拍摄桃花、青稞田与雪山，清晨或傍晚柔光最具诗意。"
      }
    ]
  },
  {
    id: 7,
    key: "yani",
    code: "07",
    name: "雅尼湿地",
    subtitle: "两江汇流 · 苯日神山",
    grade: "3A",
    elev: "2930 m",
    elevMeters: 2930,
    lat: 29.520,
    lon: 94.535,
    videoCueSec: 54,
    season: "秋色金黄 · 春季碧水沙洲",
    accent: "#1F7A8C",
    accentName: "冰湖青",
    diorama: "yani",
    photo: "./assets/photos/07_yani.jpg",
    video: "/media/scenic/yani.mp4",
    rect: { x: 2529, y: 2256, width: 880, height: 660 },
    badgeTag: "两江交汇奇观",
    tabs: [
      {
        label: "核心胜景",
        title: "尼洋河 × 雅鲁藏布江 辫状水网",
        body: "清澈碧绿的尼洋河在此汇入雄浑的雅鲁藏布江，形成泾渭分明、蜿蜒交织的万亩高原河流湿地沙洲。"
      },
      {
        label: "藏地人文",
        title: "苯日神山脚下 · 藏地原生信仰",
        body: "苯日神山为西藏苯教发祥圣山之一，林木葱郁、江风浩荡，山水格局宏阔。"
      },
      {
        label: "地理海拔",
        title: "海拔 2930m · 水鸟栖息天堂",
        body: "宽阔江面与湿地草滩孕育黑颈鹤、斑头雁等高原候鸟，玻璃观景台可 270° 俯瞰水网脉络。"
      },
      {
        label: "游览贴士",
        title: "前往雅鲁藏布大峡谷必经门户",
        body: "适合作为巴宜南下派镇大峡谷的景观前奏，建议预留 1 小时漫步湿地栈道。"
      }
    ]
  },
  {
    id: 8,
    key: "sejila",
    code: "08",
    name: "色季拉·鲁朗林海",
    subtitle: "4728m垭口 · 万顷云杉林海",
    grade: "4A",
    elev: "4728 m",
    elevMeters: 4728,
    lat: 29.621,
    lon: 94.651,
    videoCueSec: 64,
    season: "5–6月高山杜鹃 · 10月金秋",
    accent: "#286B5E",
    accentName: "孔雀石绿",
    diorama: "sejila",
    photo: "./assets/photos/08_lulang_f.webp",
    video: "/media/scenic/sejila.mp4",
    rect: { x: 2943, y: 714, width: 614, height: 672 },
    badgeTag: "G318 经典垭口",
    tabs: [
      {
        label: "核心胜景",
        title: "色季拉山口遥望南迦巴瓦",
        body: "翻越海拔 4728 米的色季拉山口，漫山经幡猎猎作响；天气晴朗时，南迦巴瓦主峰如白玉神矛破云而出。"
      },
      {
        label: "地理海拔",
        title: "4728m → 3350m 立体森林长廊",
        body: "向东缓降进入鲁朗林海，绵延数十公里的原始云杉、冷杉与高山灌木交织出「东方瑞士」画卷。"
      },
      {
        label: "藏地人文",
        title: "G318 朝圣景观大道精华段",
        body: "山口经幡阵承载行者平安祈愿，林间云海瞬息万变，是林芝最具辨识度的自驾地标。"
      },
      {
        label: "游览贴士",
        title: "早起守候云散见峰",
        body: "色季拉山口风大温差明显，建议携带防风保暖衣物并减少剧烈跑跳。"
      }
    ]
  },
  {
    id: 9,
    key: "lulang",
    code: "09",
    name: "鲁朗小镇·扎西岗",
    subtitle: "龙王谷田园 · 藏式木屋牧场",
    grade: "4A",
    elev: "3350 m",
    elevMeters: 3350,
    lat: 29.748,
    lon: 94.738,
    videoCueSec: 74,
    season: "5–10月草甸花海 · 四季宜居",
    accent: "#B87A2B",
    accentName: "雄黄琥珀",
    diorama: "lulang",
    photo: "./assets/photos/09_lulang_t.webp",
    video: "/media/scenic/lulang.mp4",
    rect: { x: 3519, y: 66, width: 882, height: 588 },
    badgeTag: "国家级度假区",
    tabs: [
      {
        label: "核心胜景",
        title: "雪山牧场 · 藏式木屋田园诗画",
        body: "鲁朗藏语意为「龙王谷」「叫人不想家的地方」，扎西岗村木篱草甸、牦牛骏马与溪流雪峰相映成趣。"
      },
      {
        label: "藏地人文",
        title: "墨脱石锅鸡 · 工布藏家风情",
        body: "品尝以手掌参、松茸慢炖的正宗鲁朗石锅鸡，入住藏式木屋民宿，体验松弛治愈的高原度假生活。"
      },
      {
        label: "地理海拔",
        title: "海拔 3350m · 富氧森林谷地",
        body: "植被覆盖率极高、负氧离子充沛，是林芝东线承接过夜停留的核心旅游度假节点。"
      },
      {
        label: "游览贴士",
        title: "建议留宿一晚 · 赏晨雾炊烟",
        body: "清晨牧场薄雾与夕阳余晖最为迷人，可骑马漫游草甸并打卡鲁朗圣洁湖畔。"
      }
    ]
  },
  {
    id: 10,
    key: "namcha",
    code: "10",
    name: "雅鲁藏布大峡谷·南迦巴瓦",
    subtitle: "7782m 羞女峰 · 世界第一大峡谷",
    grade: "5A",
    elev: "7782 m",
    elevMeters: 7782,
    lat: 29.639,
    lon: 95.065,
    videoCueSec: 84,
    season: "10–4月日照金山高发季",
    accent: "#A83228",
    accentName: "日照朱砂",
    diorama: "namcha",
    photo: "./assets/photos/10_namcha.webp",
    video: "/media/scenic/namcha.mp4",
    rect: { x: 3555, y: 1722, width: 855, height: 570 },
    badgeTag: "★ 5A 终极奇观",
    tabs: [
      {
        label: "核心胜景",
        title: "7782米南迦巴瓦 · 日照金山奇迹",
        body: "喜马拉雅山脉东端最高峰，锋锐如矛直刺苍穹；脚下雅鲁藏布大峡谷全长 504.6 公里、最深 6009 米，堪称地球奇迹。"
      },
      {
        label: "地理海拔",
        title: "完整垂直气候带谱自然博物馆",
        body: "从江谷亚热带林木到高寒冰雪带，数公里高差浓缩地球数千公里生态演变。"
      },
      {
        label: "藏地人文",
        title: "「直刺天空的长矛」· 索松村桃花",
        body: "春季峡谷北岸索松村百年野桃怒放，与南迦巴瓦圣洁雪峰同框，成就中国顶级山水明信片。"
      },
      {
        label: "游览贴士",
        title: "黄昏静候金山奇观",
        body: "派镇大峡谷观景台与索松村悬崖民宿均为绝佳机位，秋冬季晴空率最高。"
      }
    ]
  }
];

export const OUTDOOR_SCENES = [
  {
    id: "namcha_live",
    name: "南迦巴瓦 · 日照金山打卡",
    tag: "海拔 7782m · 圣峰实景 AR",
    photo: "./assets/photos/10_namcha.webp",
    video: "/media/scenic/namcha.mp4",
    emblemTitle: "NYINGCHI",
    emblemSub: "南迦巴瓦 · 7782m",
    calloutLeft: "扎西德勒！\n今日晴空见日照金山",
    calloutRight: "AR 瑞气升腾\n点击触发桃花祈福雨"
  },
  {
    id: "gala_live",
    name: "嘎拉桃花村 · 花海打卡",
    tag: "海拔 2970m · 百年野桃林",
    photo: "./assets/photos/06_gala.png",
    video: "/media/scenic/gala.mp4",
    emblemTitle: "PEACH BLOSSOM",
    emblemSub: "林芝桃花第一村",
    calloutLeft: "1253 株古桃树\n全年 AR 盛放不落幕",
    calloutRight: "雪域江南春色\n轻触拍照生成藏韵明信片"
  },
  {
    id: "niyang_live",
    name: "尼洋阁 · 藏阁风物打卡",
    tag: "海拔 2985m · 藏东南非遗馆",
    photo: "./assets/photos/04_niyangge.jpg",
    video: "/media/scenic/niyangge.mp4",
    emblemTitle: "NIYANG PAVILION",
    emblemSub: "藏韵巴宜 · 文化中轴",
    calloutLeft: "登阁望尼洋河湾\n聆听工布千年回响",
    calloutRight: "五彩风马祈福\n解锁巴宜十景数字印章"
  }
];
