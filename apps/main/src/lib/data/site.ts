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
  statusLabel: "Online — accepting projects",
  queue: 2,
  queueLimit: 5,
  responseTime: "< 4 hours",
  nextSlot: "Next open slot · in 2 weeks",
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
  timeline: string;
}

export const SERVICES: Service[] = [
  {
    id: "web",
    title: "Web Development",
    model: "computer",
    summary: "从设计稿到上线的高性能前端与全栈实现，兼顾动效质感、可访问性与 Core Web Vitals。",
    deliverables: ["Next.js / React 应用", "WebGL 与 3D 交互", "API 与数据层", "性能与 SEO 优化"],
    timeline: "2 – 6 周",
  },
  {
    id: "ui",
    title: "UI / UX Design",
    model: "interface",
    summary: "以系统化设计语言构建界面：信息层级、交互细节与组件库一次到位。",
    deliverables: ["产品与交互设计", "设计系统与组件库", "原型与动效规范", "可用性走查"],
    timeline: "1 – 4 周",
  },
  {
    id: "3d",
    title: "3D Modeling",
    model: "architecture",
    summary: "产品、建筑与角色的 3D 建模与实时渲染，让方案在浏览器里就能被触摸。",
    deliverables: ["硬表面 / 建筑建模", "PBR 材质与布光", "glTF 优化与压缩", "实时渲染集成"],
    timeline: "1 – 5 周",
  },
  {
    id: "creative",
    title: "Creative Coding",
    model: "abstract",
    summary: "把品牌叙事写成代码：生成艺术、着色器与物理交互，打造只属于你的记忆点。",
    deliverables: ["交互装置与实验页面", "着色器与生成艺术", "物理与粒子系统", "品牌互动营销"],
    timeline: "1 – 3 周",
  },
  {
    id: "consulting",
    title: "Technical Consulting",
    model: "consulting",
    summary: "技术选型、架构评审与性能诊断，帮你把不确定的技术决策变成清晰的路线图。",
    deliverables: ["架构与选型评审", "性能审计与优化", "3D / WebGL 落地指导", "团队技术分享"],
    timeline: "按周顾问",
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
    id: "ORD-2041",
    client: "Northwind Studio",
    initials: "NW",
    accent: "#E3000B",
    project: "Product Configurator",
    type: "Web Development",
    queuePosition: 1,
    startDate: "Jan 12",
    endDate: "Feb 06",
    model: "computer",
    summary: "为家具品牌搭建可实时换装的 3D 产品配置器，支持多端与高并发。",
    scope: ["3D 配置器", "购物车与支付", "性能优化"],
    demo: true,
  },
  {
    id: "ORD-2042",
    client: "Lumen Labs",
    initials: "LL",
    accent: "#0055BF",
    project: "Design System 2.0",
    type: "UI / UX Design",
    queuePosition: 2,
    startDate: "Feb 09",
    endDate: "Mar 02",
    model: "interface",
    summary: "重构 SaaS 产品的设计系统，统一 60+ 组件与暗色模式规范。",
    scope: ["组件库", "设计 token", "文档站点"],
    demo: true,
  },
  {
    id: "ORD-2043",
    client: "Atelier Kōbō",
    initials: "AK",
    accent: "#00852B",
    project: "Architecture Showcase",
    type: "3D Modeling",
    queuePosition: 3,
    startDate: "Mar 05",
    endDate: "Mar 28",
    model: "architecture",
    summary: "把建筑事务所的实体模型搬上网页，做成可漫游的线上展厅。",
    scope: ["建筑建模", "PBR 材质", "漫游镜头"],
    demo: true,
  },
  {
    id: "ORD-2044",
    client: "Field Notes Co.",
    initials: "FN",
    accent: "#FFD500",
    project: "Launch Experience",
    type: "Creative Coding",
    queuePosition: 4,
    startDate: "Apr 01",
    endDate: "Apr 19",
    model: "abstract",
    summary: "新品发布的互动落地页：用物理与生成艺术讲一个可玩的故事。",
    scope: ["互动叙事", "着色器", "社媒物料"],
    demo: true,
  },
  {
    id: "ORD-2045",
    client: "Vektor Robotics",
    initials: "VR",
    accent: "#111111",
    project: "WebGL Performance Audit",
    type: "Technical Consulting",
    queuePosition: 5,
    startDate: "Apr 22",
    endDate: "May 06",
    model: "consulting",
    summary: "诊断现有 3D 管线的性能瓶颈，给出可执行的优化清单与落地辅导。",
    scope: ["性能审计", "加载策略", "团队培训"],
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
    id: "computer-world",
    index: "01",
    title: "LEGO Computer World",
    client: "Web Development",
    year: "2026",
    kind: "computer",
    world: "一台由积木搭成的电脑，屏幕上的代码行随滚动逐行拼出。",
    summary: "为硬件品牌打造的产品站：实时 3D 拆解、配置器与流畅的滚动叙事，首屏 1.2 秒内可交互。",
    stack: ["Next.js", "React Three Fiber", "GSAP", "TypeScript"],
    results: ["LCP 1.2s", "转化率 +38%", "Awwwards 提名"],
  },
  {
    id: "interface-studio",
    index: "02",
    title: "LEGO Interface Studio",
    client: "UI Design",
    year: "2026",
    kind: "interface",
    world: "悬浮的界面卡片像积木一样层叠，按钮与光标都可以被拿起。",
    summary: "面向 B 端产品的设计系统与组件库：60+ 组件、设计 token 与文档站点一次性交付。",
    stack: ["Figma", "Design Tokens", "React", "Storybook"],
    results: ["交付周期 -40%", "60+ 组件", "设计一致性 98%"],
  },
  {
    id: "architecture-world",
    index: "03",
    title: "LEGO Architecture World",
    client: "3D Modeling",
    year: "2025",
    kind: "architecture",
    world: "白模与红屋顶构成的建筑世界，镜头沿着街道缓慢推进。",
    summary: "把事务所的实体沙盘搬进浏览器：可漫游的线上展厅，支持日照切换与材质对比。",
    stack: ["Blender", "glTF", "Three.js", "Draco"],
    results: ["模型体积 -72%", "平均停留 3.4 分钟", "12 个项目上线"],
  },
  {
    id: "abstract-world",
    index: "04",
    title: "LEGO Abstract World",
    client: "Creative Coding",
    year: "2025",
    kind: "abstract",
    world: "彩色积木堆叠成的抽象装置，像一段可以触摸的生成艺术。",
    summary: "新品发布的互动体验：物理驱动的积木与生成艺术结合，把品牌故事变成可玩的内容。",
    stack: ["Rapier", "GLSL", "GSAP", "WebGL"],
    results: ["社媒分享 +210%", "平均互动 2.6 分钟", "FWA of the Day"],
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
    part: "Head",
    title: "Creative Direction",
    detail: "把模糊的想法收敛成一个可执行、可被记住的创意方向。",
  },
  {
    id: "torso",
    part: "Torso",
    title: "Web Development",
    detail: "8 年前端与全栈经验，React / Next.js / TypeScript 是主力工具。",
  },
  {
    id: "arms",
    part: "Arms",
    title: "UI / UX Design",
    detail: "从信息架构到像素级细节，设计与实现由同一个人完成。",
  },
  {
    id: "legs",
    part: "Legs",
    title: "3D Modeling",
    detail: "建模、材质、布光与实时渲染一条龙，模型为性能而生。",
  },
  {
    id: "pack",
    part: "Backpack",
    title: "Technical Consulting",
    detail: "帮团队少走弯路：选型、架构评审与性能诊断。",
  },
];

export const EXPERIENCE = [
  { period: "2023 — Now", role: "Independent Creative Developer", company: "Horizon Studio" },
  { period: "2020 — 2023", role: "Senior Frontend Engineer", company: "Nimbus Labs" },
  { period: "2018 — 2020", role: "Frontend Developer", company: "Studio North" },
];

export const PRINCIPLES = [
  {
    title: "White first.",
    detail: "留白不是空，是让内容被看见。先做减法，再谈表达。",
  },
  {
    title: "Motion with meaning.",
    detail: "每个动效都要回答一个问题：它让用户明白了什么。",
  },
  {
    title: "Built to ship.",
    detail: "再炫的交互，也要能上线、能维护、能被搜索到。",
  },
];

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const PROJECT_TYPES = [
  "Web Development",
  "UI / UX Design",
  "3D Modeling",
  "Creative Coding",
  "Technical Consulting",
];

export const BUDGET_RANGES = ["< $5k", "$5k – $10k", "$10k – $25k", "$25k+", "Not sure yet"];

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
