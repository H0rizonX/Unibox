import type { ModelKind } from "@/lib/lego/models";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const CREATOR = {
  name: "Horizon",
  tagline: "手办、外壳、零件都能打。有模型直接发我，没模型我先帮你建。",
  skills: ["定制建模", "代打印", "单件起接", "PLA / PETG / 树脂", "小批量"],
} as const;

export interface Availability {
  online: boolean;
  statusLabel: string;
  queue: number;
  queueLimit: number;
  responseTime: string;
  nextSlot: string;
  /** 数据来源：demo 表示演示数据，接入真实接口后改为 api */
  source: "demo" | "api";
}

export const AVAILABILITY: Availability = {
  online: true,
  statusLabel: "接单中 · 定制建模与代打印都接",
  queue: 2,
  queueLimit: 5,
  responseTime: "4 小时内",
  nextSlot: "下一个空档 · 两周后",
  source: "demo",
};

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export interface Service {
  id: string;
  title: string;
  model: ModelKind;
  summary: string;
  deliverables: string[];
  /** 卡片右上角的锚点标签：接单场景优先放起价 / 规格，交期写进 deliverables */
  timeline: string;
}

export const SERVICES: Service[] = [
  {
    id: "print",
    title: "按图代打印",
    model: "abstract",
    summary:
      "有模型直接发我：STL、STEP、3MF 都行。先看文件能不能打、要不要改，再报价，不合适我直说。",
    deliverables: [
      "PLA / PETG / ABS / TPU 多种材料",
      "层高、填充、支撑按需调整",
      "拆除支撑 + 基础打磨",
      "成品拍照确认后再寄出",
      "1 – 3 天出货",
    ],
    timeline: "¥30 起 / 件",
  },
  {
    id: "modeling",
    title: "定制建模",
    model: "architecture",
    summary: "没模型也没关系：一张照片、一张草图，或者一个断掉的零件，我把它变成能打印的文件。",
    deliverables: [
      "照片 / 三视图 / 草图还原",
      "卡扣、孔位、装配关系按实物匹配",
      "打印前出预览图确认",
      "交付 STL / STEP 源文件",
      "可先打样再批量",
    ],
    timeline: "¥200 起 / 件",
  },
  {
    id: "figure",
    title: "手办与摆件",
    model: "figure",
    summary: "细节件用光敏树脂打，层纹几乎看不见；需要上色、拼装、做成礼物的也能一起做。",
    deliverables: [
      "8K 树脂高精度打印",
      "分件打印 + 打磨",
      "原色 / 简单涂装可选",
      "底座与包装",
      "适合送礼与收藏",
    ],
    timeline: "树脂 · 高精度",
  },
  {
    id: "shell",
    title: "外壳与替换件",
    model: "interface",
    summary: "设备外壳、遥控器壳、断了的支架和旋钮——量好尺寸复刻一个，装上去和原来一样。",
    deliverables: [
      "实物测量与逆向建模",
      "卡扣 / 孔位 / 倒角按原件还原",
      "按受力选材（PETG / ABS / 碳纤）",
      "装机实测",
      "不合适免费调整一次",
    ],
    timeline: "3 – 5 天",
  },
  {
    id: "batch",
    title: "小批量打样",
    model: "consulting",
    summary: "新品打样、展会物料、团队小批量：先打样确认，再排产，每件都按同一套参数做。",
    deliverables: [
      "首件确认后再排产",
      "同批次尺寸与颜色一致",
      "按量报价，越多越便宜",
      "交期写进订单",
      "长期合作可留档复打",
    ],
    timeline: "10 – 200 件",
  },
];

/* ------------------------------------------------------------------ */
/* Current Orders（演示数据）                                           */
/* ------------------------------------------------------------------ */

export interface Order {
  id: string;
  client: string;
  initials: string;
  accent: string;
  project: string;
  type: string;
  queuePosition: number;
  startDate: string;
  endDate: string;
  model: ModelKind;
  summary: string;
  scope: string[];
  demo: boolean;
}

export const ORDERS: Order[] = [
  {
    id: "ORD-2612",
    client: "鲸落桌游工作室",
    initials: "鲸",
    accent: "#E3000B",
    project: "战棋地形与棋子",
    type: "按图代打印",
    queuePosition: 1,
    startDate: "12月16日",
    endDate: "12月19日",
    model: "abstract",
    summary: "32 件地形与棋子，PETG 打印，尺寸公差控制在 ±0.2mm，装盒前逐件检查。",
    scope: ["PETG", "32 件", "±0.2mm"],
    demo: true,
  },
  {
    id: "ORD-2613",
    client: "个人买家 · 阿哲",
    initials: "哲",
    accent: "#0055BF",
    project: "断掉的相机支架",
    type: "外壳与替换件",
    queuePosition: 2,
    startDate: "12月17日",
    endDate: "12月22日",
    model: "interface",
    summary: "按原件逆向建模，复刻一支相机支架；装机承重测试通过后再寄出。",
    scope: ["逆向建模", "碳纤 PETG", "装机实测"],
    demo: true,
  },
  {
    id: "ORD-2614",
    client: "山野无人机队",
    initials: "野",
    accent: "#00852B",
    project: "机臂护罩与电池仓",
    type: "定制建模",
    queuePosition: 3,
    startDate: "12月23日",
    endDate: "12月30日",
    model: "architecture",
    summary: "按机架实测数据建一套护罩与电池仓，先打样一件确认装配，再排产。",
    scope: ["结构建模", "首件打样", "TPU 缓冲"],
    demo: true,
  },
  {
    id: "ORD-2615",
    client: "拾光手作社",
    initials: "拾",
    accent: "#FFD500",
    project: "原创手办 · 树脂 8K",
    type: "手办与摆件",
    queuePosition: 4,
    startDate: "1月4日",
    endDate: "1月14日",
    model: "figure",
    summary: "6 个原创角色，8K 树脂分件打印加打磨，附底座与礼盒包装。",
    scope: ["8K 树脂", "分件打磨", "礼盒包装"],
    demo: true,
  },
  {
    id: "ORD-2616",
    client: "青禾文创",
    initials: "禾",
    accent: "#111111",
    project: "发布会桌面摆件",
    type: "小批量打样",
    queuePosition: 5,
    startDate: "1月18日",
    endDate: "2月2日",
    model: "consulting",
    summary: "新品发布用的桌面摆件 150 件：首件确认后同参数排产，分两批发货。",
    scope: ["150 件", "首件确认", "分批发货"],
    demo: true,
  },
];

/* ------------------------------------------------------------------ */
/* Selected Works                                                      */
/* ------------------------------------------------------------------ */

export interface Work {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  kind: ModelKind;
  world: string;
  summary: string;
  stack: string[];
  results: string[];
}

export const WORKS: Work[] = [
  {
    id: "figure-world",
    index: "01",
    title: "树脂手办 · 原创角色",
    client: "手办与摆件",
    year: "2026",
    kind: "figure",
    world: "展示台上的人偶，从分件打印到上底座，一步步摆成成品。",
    summary: "从一张设定图到 6 个可收藏的树脂手办：分件打印、手工打磨、底座与礼盒一次交付。",
    stack: ["8K 树脂", "分件打印", "手工打磨", "礼盒包装"],
    results: ["层纹 < 0.05mm", "6 款角色", "复购 3 次"],
  },
  {
    id: "shell-world",
    index: "02",
    title: "外壳与替换件",
    client: "外壳与替换件",
    year: "2026",
    kind: "interface",
    world: "面板与外壳一层层叠起来，像把一台设备重新装配了一遍。",
    summary: "为停产设备复刻外壳、支架与旋钮：逆向建模加装机实测，装上去和原件一样。",
    stack: ["逆向建模", "PETG / ABS", "装机实测", "公差 ±0.2mm"],
    results: ["复刻 40+ 零件", "装机一次通过", "平均 3 天交付"],
  },
  {
    id: "architecture-world",
    index: "03",
    title: "建筑沙盘与结构件",
    client: "定制建模",
    year: "2025",
    kind: "architecture",
    world: "白模与红屋顶构成的建筑世界，按层拆分、逐块编号。",
    summary: "把事务所的实体沙盘变成可打印的分件模型：按层拆分、逐块编号，装配像拼积木一样简单。",
    stack: ["结构拆分", "编号装配", "PLA 白模", "图纸输出"],
    results: ["12 栋建筑", "分件 180+", "装配时间 -50%"],
  },
  {
    id: "abstract-world",
    index: "04",
    title: "小批量与展会物料",
    client: "小批量打样",
    year: "2025",
    kind: "abstract",
    world: "彩色积木堆叠成的抽象装置，像一批刚下线的打印件。",
    summary: "新品发布的桌面摆件 150 件：首件确认后同参数排产，尺寸与颜色整批一致。",
    stack: ["首件确认", "批量排产", "同批一致", "分批发货"],
    results: ["150 件 / 10 天", "不良率 < 1%", "按期交付 100%"],
  },
];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export interface SkillPart {
  id: string;
  part: string;
  title: string;
  detail: string;
}

export const SKILL_PARTS: SkillPart[] = [
  {
    id: "head",
    part: "头部 · 报价",
    title: "先看文件，再报价",
    detail: "能打就说能打，不能打会直接告诉你原因，不绕弯子，也不先收钱再说不合适。",
  },
  {
    id: "torso",
    part: "躯干 · 工艺",
    title: "按用途选工艺",
    detail: "FDM 与光敏树脂两条线，材料、层高、填充按实际用途配，不做用不上的高精度。",
  },
  {
    id: "arms",
    part: "手臂 · 修模",
    title: "模型修到能打为止",
    detail: "补面、抽壳、加支撑、改壁厚——很多文件不是不能打，是需要先修一遍。",
  },
  {
    id: "legs",
    part: "腿部 · 质检",
    title: "逐件检查再寄出",
    detail: "尺寸、外观、装配逐件过一遍，拍照确认后打包寄出，有问题免费补打。",
  },
  {
    id: "pack",
    part: "背包 · 售后",
    title: "文件留档，随时复打",
    detail: "模型与参数都留档，之后加单、改尺寸、复打都不用从头再来一遍。",
  },
];

export const EXPERIENCE = [
  { period: "2026 — 现在", role: "两台 FDM + 一台 8K 树脂机", company: "日产能 20+ 件" },
  { period: "2025 — 2026", role: "累计交付 600+ 单", company: "闲鱼小店 + 私单" },
  { period: "2024 — 2025", role: "从代打印延伸到定制建模", company: "复刻与结构件" },
];

export const PRINCIPLES = [
  {
    title: "先看文件，再报价。",
    detail: "不合适的活我会直接说原因，不浪费你的时间。",
  },
  {
    title: "按用途选工艺。",
    detail: "不是所有件都要最高精度，够用就好，省下来的都是你的。",
  },
  {
    title: "做完才算完。",
    detail: "逐件检查、拍照确认、打包寄出，有问题免费补打。",
  },
];

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const PROJECT_TYPES = ["按图代打印", "定制建模", "手办与摆件", "外壳与替换件", "小批量打样"];

export const BUDGET_RANGES = ["< ¥100", "¥100 – ¥500", "¥500 – ¥2000", "¥2000+", "还不确定"];

/* ------------------------------------------------------------------ */
/* 闲鱼店铺（首屏「联系我」弹窗）                                       */
/* ------------------------------------------------------------------ */

export interface XianyuStore {
  /** 店铺名 */
  name: string;
  /** 闲鱼号：复制后在闲鱼里搜就能找到 */
  id: string;
  /** 店铺链接。留空则不显示「去闲鱼店铺」按钮 */
  url: string;
  /** 店铺二维码图片路径（放在 public/ 下）。留空则不展示二维码 */
  qr: string;
  /** 弹窗里的一句话说明 */
  note: string;
}

// TODO: 换成你的真实店铺信息
export const XIANYU_STORE: XianyuStore = {
  name: "Horizon 的 3D 打印小铺",
  id: "在这里填闲鱼号",
  url: "",
  qr: "",
  note: "闲鱼上搜店铺名就能找到我。发模型、聊价格都在那边，回得比这边快。",
};
