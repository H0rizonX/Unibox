export const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/print", label: "模型打印" },
  { href: "/custom", label: "定制建模" },
  { href: "/works", label: "作品" },
  { href: "/orders", label: "我的订单" },
] as const;

export const WORKS = [
  { icon: "♙", title: "艺术角色摆件", summary: "高细节树脂打印 · 后处理" },
  { icon: "⬡", title: "结构功能零件", summary: "参数化建模 · PLA 原型" },
  { icon: "❋", title: "桌面设计物件", summary: "外观设计 · 多色打印" },
  { icon: "⌂", title: "建筑微缩模型", summary: "细节表现 · 精细打印" },
  { icon: "◉", title: "创意机械结构", summary: "结构验证 · 装配测试" },
  { icon: "✳", title: "个性化礼品", summary: "专属定制 · 精致交付" },
] as const;

export const ORDERS = [
  {
    icon: "◈",
    title: "定制建模 + 打印 · 桌面摆件",
    meta: "订单号：P3D-2025-001　·　提交时间：05 月 21 日",
    status: "报价中",
    statusStyle: undefined,
  },
  {
    icon: "⬡",
    title: "模型代打印 · 结构零件",
    meta: "订单号：P3D-2025-002　·　提交时间：05 月 18 日",
    status: "生产中",
    statusStyle: { background: "#eef8f0", color: "#26834a" },
  },
  {
    icon: "✳",
    title: "模型代打印 · 个性摆件",
    meta: "订单号：P3D-2025-003　·　提交时间：05 月 10 日",
    status: "已完成",
    statusStyle: { background: "#f1f1f1", color: "#666" },
  },
] as const;
