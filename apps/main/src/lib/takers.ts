export type QueueStatus = "排队中" | "准备中" | "打印中" | "待发货" | "已发货";

export interface QueueItem {
  id: string;
  modelName: string;
  material: string;
  status: QueueStatus;
  eta: string;
}

export interface Taker {
  id: string;
  name: string;
  initial: string;
  city: string;
  distanceKm: number;
  printers: string[];
  materials: string[];
  rating: number;
  completed: number;
  pricePerGram: string;
  status: "接单中" | "暂停接单";
  avgWaitHours: number;
  tagline: string;
  accent: string;
  queue: QueueItem[];
}

export const takers: Taker[] = [
  {
    id: "lin",
    name: "林间打印",
    initial: "林",
    city: "杭州 · 西湖区",
    distanceKm: 1.2,
    printers: ["Bambu Lab A1", "Ender 3 V2"],
    materials: ["PLA", "PETG"],
    rating: 4.9,
    completed: 238,
    pricePerGram: "¥0.12 / g",
    status: "接单中",
    avgWaitHours: 6,
    tagline: "结构与功能件专家 · 交付稳",
    accent: "#C7F25A",
    queue: [
      { id: "l-1", modelName: "齿轮箱外壳", material: "PETG", status: "打印中", eta: "今天 16:30" },
      { id: "l-2", modelName: "机械臂支架", material: "PLA", status: "准备中", eta: "今天 19:00" },
      { id: "l-3", modelName: "小夜灯底座", material: "PLA", status: "排队中", eta: "明天 10:00" },
    ],
  },
  {
    id: "mo",
    name: "墨鱼 3D",
    initial: "墨",
    city: "杭州 · 拱墅区",
    distanceKm: 2.8,
    printers: ["Anycubic Photon M3", "Bambu Lab P1S"],
    materials: ["树脂", "PLA"],
    rating: 4.8,
    completed: 176,
    pricePerGram: "¥0.18 / g",
    status: "接单中",
    avgWaitHours: 10,
    tagline: "树脂细节控 · 手办与沙盘",
    accent: "#8B7CFF",
    queue: [
      { id: "m-1", modelName: "手办头像", material: "树脂", status: "打印中", eta: "今天 21:00" },
      { id: "m-2", modelName: "建筑沙盘", material: "PLA", status: "排队中", eta: "明天 14:00" },
      { id: "m-3", modelName: "桌面收纳盒", material: "PLA", status: "排队中", eta: "明天 20:00" },
      { id: "m-4", modelName: "机器人关节", material: "树脂", status: "排队中", eta: "后天 11:00" },
    ],
  },
  {
    id: "zhou",
    name: "周长打印局",
    initial: "周",
    city: "杭州 · 滨江区",
    distanceKm: 4.5,
    printers: ["Ender 3 S1", "Prusa MK4"],
    materials: ["PLA", "PETG", "TPU"],
    rating: 4.7,
    completed: 121,
    pricePerGram: "¥0.10 / g",
    status: "接单中",
    avgWaitHours: 4,
    tagline: "排队最短 · 原型件快打",
    accent: "#4FD1C5",
    queue: [
      { id: "z-1", modelName: "无人机支架", material: "PETG", status: "准备中", eta: "今天 18:00" },
      { id: "z-2", modelName: "教学几何体", material: "PLA", status: "排队中", eta: "今天 22:00" },
    ],
  },
  {
    id: "small",
    name: "小雨打印室",
    initial: "雨",
    city: "杭州 · 余杭区",
    distanceKm: 7.1,
    printers: ["Bambu Lab A1 mini"],
    materials: ["PLA"],
    rating: 4.9,
    completed: 89,
    pricePerGram: "¥0.11 / g",
    status: "接单中",
    avgWaitHours: 8,
    tagline: "小件精打 · 摆件与挂件",
    accent: "#FF9F68",
    queue: [
      { id: "s-1", modelName: "卡通摆件", material: "PLA", status: "打印中", eta: "今天 17:00" },
      { id: "s-2", modelName: "钥匙扣 8 个", material: "PLA", status: "排队中", eta: "明天 09:00" },
      { id: "s-3", modelName: "花瓶模型", material: "PLA", status: "排队中", eta: "明天 15:00" },
    ],
  },
  {
    id: "key",
    name: "钥匙工坊",
    initial: "钥",
    city: "杭州 · 江干区",
    distanceKm: 5.6,
    printers: ["Creality K1", "Ender 3"],
    materials: ["PLA", "PETG"],
    rating: 4.6,
    completed: 64,
    pricePerGram: "¥0.09 / g",
    status: "暂停接单",
    avgWaitHours: 24,
    tagline: "夹具与工装 · 当前休整中",
    accent: "#F4C95D",
    queue: [
      { id: "k-1", modelName: "夹具套件", material: "PETG", status: "打印中", eta: "明天 12:00" },
      { id: "k-2", modelName: "模型底座", material: "PLA", status: "排队中", eta: "后天 10:00" },
    ],
  },
  {
    id: "star",
    name: "星尘造物",
    initial: "星",
    city: "杭州 · 萧山区",
    distanceKm: 9.3,
    printers: ["Formlabs Form 3", "Bambu Lab X1"],
    materials: ["树脂", "PLA", "PETG"],
    rating: 5.0,
    completed: 203,
    pricePerGram: "¥0.22 / g",
    status: "接单中",
    avgWaitHours: 12,
    tagline: "光固化高阶 · 精细展示件",
    accent: "#F472B6",
    queue: [
      { id: "t-1", modelName: "牙科模型", material: "树脂", status: "打印中", eta: "今天 23:00" },
      {
        id: "t-2",
        modelName: "机械键盘外壳",
        material: "PETG",
        status: "排队中",
        eta: "明天 18:00",
      },
      { id: "t-3", modelName: "展示人偶", material: "树脂", status: "排队中", eta: "后天 10:00" },
      { id: "t-4", modelName: "灯具原型", material: "PLA", status: "排队中", eta: "后天 16:00" },
      { id: "t-5", modelName: "零件测试件", material: "树脂", status: "排队中", eta: "后天 21:00" },
    ],
  },
];

export const queueStatusOrder: QueueStatus[] = ["打印中", "准备中", "排队中", "待发货", "已发货"];
